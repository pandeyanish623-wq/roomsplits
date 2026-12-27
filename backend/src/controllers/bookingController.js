const crypto = require("crypto");
const mongoose = require("mongoose");
const {
  AuditLog,
  BookingInvitation,
  BookingRequest,
  Notification,
  Payment,
  Property,
  Room,
} = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const { ROLES } = require("../constants/roles");
const {
  BOOKING_STATUS,
  INVITATION_STATUS,
  LISTING_STATUS,
  PAYMENT_PURPOSE,
  PAYMENT_STATUS,
  VERIFICATION_STATUS,
} = require("../constants/status");
const {
  createCashfreeOrder,
  fetchCashfreeOrder,
} = require("../config/cashfree");
const { sendEmail } = require("../utils/sendEmail");

const recalculatePropertyInventory = async (propertyId) => {
  const activeRooms = await Room.find({ propertyId, isActive: true });
  if (activeRooms.length === 0) return;

  const rents = activeRooms.map((r) => r.monthlyRent);
  const totalAvailableBeds = activeRooms.reduce(
    (sum, r) => sum + Math.max(0, r.availableBeds),
    0
  );

  await Property.findByIdAndUpdate(propertyId, {
    minRent: Math.min(...rents),
    maxRent: Math.max(...rents),
    totalAvailableBeds,
  });
};

const confirmBookingAfterPayment = async (payment, invitation) => {
  if (payment.status !== PAYMENT_STATUS.PAID) {
    payment.status = PAYMENT_STATUS.PAID;
    payment.verifiedAt = new Date();
    await payment.save();
  }

  if (invitation && invitation.status !== INVITATION_STATUS.ACCEPTED) {
    invitation.status = INVITATION_STATUS.ACCEPTED;
    invitation.tenantRespondedAt = new Date();
    invitation.paymentId = payment._id;
    await invitation.save();

    const bookingReq = await BookingRequest.findByIdAndUpdate(
      invitation.bookingRequestId,
      { status: BOOKING_STATUS.CONFIRMED },
      { new: true }
    );

    // Decrement available beds safely
    const room = await Room.findById(invitation.roomId);
    if (room && room.availableBeds > 0) {
      room.availableBeds -= 1;
      await room.save();
      await recalculatePropertyInventory(invitation.propertyId);
    }

    const property = await Property.findById(invitation.propertyId).populate(
      "ownerId",
      "fullName email"
    );

    await Notification.create({
      userId: invitation.tenantId,
      role: ROLES.TENANT,
      title: `Booking Confirmed — ${property?.name || "Property"}`,
      message: `Your payment of ₹${invitation.totalPayableAmount} (1st month rent + security deposit) is verified and your booking is confirmed.`,
      type: "BOOKING_CONFIRMED",
      relatedEntityType: "BookingRequest",
      relatedEntityId: bookingReq?._id,
      actionUrl: "/tenant/dashboard",
      eventKey: `booking_confirmed_tenant_${invitation._id}`,
    });

    if (property?.ownerId?._id) {
      await Notification.create({
        userId: property.ownerId._id,
        role: ROLES.OWNER,
        title: `Booking Confirmed — ${property.name}`,
        message: `Tenant accepted your invitation and paid ₹${invitation.totalPayableAmount}. Bed availability has been updated.`,
        type: "BOOKING_CONFIRMED",
        relatedEntityType: "BookingRequest",
        relatedEntityId: bookingReq?._id,
        actionUrl: "/owner/dashboard",
        eventKey: `booking_confirmed_owner_${invitation._id}`,
      });

      await sendEmail({
        to: property.ownerId.email,
        subject: `Booking Confirmed for ${property.name}`,
        text: `Hi ${property.ownerId.fullName},\n\nA tenant has accepted your booking invitation and completed payment of ₹${invitation.totalPayableAmount} (1st month rent + security deposit) for "${property.name}".`,
      });
    }
  }
};

const createBookingRequest = async (req, res) => {
  try {
    const {
      propertyId,
      roomId,
      visitId,
      moveInDate,
      stayDurationMonths,
      tenantNotes,
    } = req.body;

    const property = await Property.findOne({
      _id: propertyId,
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      listingStatus: LISTING_STATUS.PUBLISHED,
    }).populate("ownerId", "fullName email");

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Verified published property not found.",
      });
    }

    const room = await Room.findOne({
      _id: roomId,
      propertyId: property._id,
      isActive: true,
    });

    if (!room || room.availableBeds <= 0) {
      return res.status(400).json({
        success: false,
        message: "Selected room is unavailable or has no open beds.",
      });
    }

    const bookingRequest = await BookingRequest.create({
      tenantId: req.user._id,
      propertyId: property._id,
      ownerId: property.ownerId._id,
      roomId: room._id,
      visitId: visitId || null,
      moveInDate,
      stayDurationMonths,
      tenantNotes: tenantNotes || "",
      monthlyRentSnapshot: room.monthlyRent,
      securityDepositSnapshot: room.securityDeposit,
      status: BOOKING_STATUS.PENDING_OWNER_REVIEW,
    });

    await Notification.create({
      userId: property.ownerId._id,
      role: ROLES.OWNER,
      title: `New Booking Request — ${property.name}`,
      message: `${req.user.fullName} applied for ${room.roomType} (move-in ${new Date(
        moveInDate
      ).toLocaleDateString("en-IN")}).`,
      type: "BOOKING_REQUESTED",
      relatedEntityType: "BookingRequest",
      relatedEntityId: bookingRequest._id,
      actionUrl: "/owner/dashboard",
    });

    await sendEmail({
      to: property.ownerId.email,
      subject: `New Booking Request for ${property.name}`,
      text: `Hi ${property.ownerId.fullName},\n\n${req.user.fullName} has submitted a booking request for ${room.roomType} at "${property.name}". Please review and send an invitation from your Owner Dashboard.`,
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        { bookingRequest },
        "Booking request submitted to Owner for review."
      )
    );
  } catch (error) {
    console.error("Create booking request error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const [requests, invitations] = await Promise.all([
      BookingRequest.find({ tenantId: req.user._id })
        .populate("propertyId", "name category address.locality address.city")
        .populate("roomId", "roomType monthlyRent securityDeposit")
        .sort({ createdAt: -1 }),
      BookingInvitation.find({ tenantId: req.user._id })
        .populate("propertyId", "name address.city")
        .populate("roomId", "roomType")
        .sort({ createdAt: -1 }),
    ]);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { requests, invitations },
          "Tenant bookings fetched."
        )
      );
  } catch (error) {
    console.error("Get my bookings error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getOwnerBookings = async (req, res) => {
  try {
    const [requests, invitations] = await Promise.all([
      BookingRequest.find({ ownerId: req.user._id })
        .populate("tenantId", "fullName email phone")
        .populate("propertyId", "name")
        .populate("roomId", "roomType monthlyRent securityDeposit availableBeds")
        .sort({ createdAt: -1 }),
      BookingInvitation.find({ ownerId: req.user._id })
        .populate("tenantId", "fullName email")
        .populate("propertyId", "name")
        .sort({ createdAt: -1 }),
    ]);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { requests, invitations },
          "Owner bookings fetched."
        )
      );
  } catch (error) {
    console.error("Get owner bookings error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const respondToBookingRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, ownerRemarks, expiryHours } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid booking request ID." });
    }

    const bookingReq = await BookingRequest.findOne({
      _id: id,
      ownerId: req.user._id,
    })
      .populate("tenantId", "fullName email")
      .populate("propertyId", "name");

    if (!bookingReq) {
      return res
        .status(404)
        .json({ success: false, message: "Booking request not found." });
    }

    bookingReq.ownerRemarks = ownerRemarks || "";
    bookingReq.reviewedAt = new Date();

    if (decision === "Reject") {
      bookingReq.status = BOOKING_STATUS.REJECTED;
      await bookingReq.save();

      await Notification.create({
        userId: bookingReq.tenantId._id,
        role: ROLES.TENANT,
        title: `Booking Request Rejected — ${bookingReq.propertyId?.name}`,
        message: ownerRemarks
          ? `Your booking request was declined. Remarks: ${ownerRemarks}`
          : "Your booking request was declined by the owner.",
        type: "BOOKING_REJECTED",
        relatedEntityType: "BookingRequest",
        relatedEntityId: bookingReq._id,
        actionUrl: "/tenant/dashboard",
      });

      return res
        .status(200)
        .json(new ApiResponse(200, { bookingReq }, "Booking request rejected."));
    }

    // Issue Booking Invitation (1st month rent + security deposit)
    const firstMonthRent = bookingReq.monthlyRentSnapshot;
    const securityDeposit = bookingReq.securityDepositSnapshot;
    const totalPayableAmount = firstMonthRent + securityDeposit;
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

    const invitation = await BookingInvitation.findOneAndUpdate(
      { bookingRequestId: bookingReq._id },
      {
        bookingRequestId: bookingReq._id,
        propertyId: bookingReq.propertyId._id,
        ownerId: req.user._id,
        tenantId: bookingReq.tenantId._id,
        roomId: bookingReq.roomId,
        bedId: bookingReq.bedId,
        firstMonthRent,
        securityDeposit,
        totalPayableAmount,
        expiresAt,
        status: INVITATION_STATUS.PENDING,
      },
      { new: true, upsert: true }
    );

    bookingReq.status = BOOKING_STATUS.INVITATION_SENT;
    await bookingReq.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: "BOOKING_INVITATION_SENT",
      targetModel: "BookingInvitation",
      targetId: invitation._id,
      summary: `Owner sent booking invitation (₹${totalPayableAmount}) for "${bookingReq.propertyId?.name}".`,
      ipAddress: req.ip,
    });

    await Notification.create({
      userId: bookingReq.tenantId._id,
      role: ROLES.TENANT,
      title: `Booking Invitation Received — ${bookingReq.propertyId?.name}`,
      message: `Owner approved your booking request! Accept & pay ₹${totalPayableAmount} (1st month rent ₹${firstMonthRent} + security deposit ₹${securityDeposit}) before ${expiresAt.toLocaleDateString(
        "en-IN"
      )}.`,
      type: "BOOKING_INVITATION",
      relatedEntityType: "BookingInvitation",
      relatedEntityId: invitation._id,
      actionUrl: "/tenant/dashboard",
    });

    await sendEmail({
      to: bookingReq.tenantId.email,
      subject: `Booking Invitation from ${bookingReq.propertyId?.name}`,
      text: `Hi ${bookingReq.tenantId.fullName},\n\nGreat news! The owner has sent you a booking invitation for "${bookingReq.propertyId?.name}".\nTotal Payable: ₹${totalPayableAmount} (1st month rent ₹${firstMonthRent} + security deposit ₹${securityDeposit}).\nPlease log in to accept and complete payment before ${expiresAt.toLocaleString("en-IN")}.`,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        { bookingReq, invitation },
        "Booking invitation sent to Tenant."
      )
    );
  } catch (error) {
    console.error("Respond to booking request error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const acceptInvitationAndCreateOrder = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const invitation = await BookingInvitation.findOne({
      _id: invitationId,
      tenantId: req.user._id,
    });

    if (!invitation) {
      return res
        .status(404)
        .json({ success: false, message: "Booking invitation not found." });
    }

    if (invitation.status !== INVITATION_STATUS.PENDING) {
      return res.status(400).json({
        success: false,
        message: `Invitation is already ${invitation.status}.`,
      });
    }

    if (invitation.expiresAt < new Date()) {
      invitation.status = INVITATION_STATUS.EXPIRED;
      await invitation.save();
      await BookingRequest.findByIdAndUpdate(invitation.bookingRequestId, {
        status: BOOKING_STATUS.EXPIRED,
      });
      return res.status(400).json({
        success: false,
        message: "This booking invitation has expired.",
      });
    }

    const orderId = `RS_BOOK_${Date.now()}_${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const cfOrder = await createCashfreeOrder({
      orderId,
      amount: invitation.totalPayableAmount,
      customerId: req.user._id,
      customerName: req.user.fullName,
      customerEmail: req.user.email,
      customerPhone: req.user.phone,
      returnUrl: `${clientUrl}/tenant/dashboard?bookingOrder=${orderId}`,
    });

    const payment = await Payment.create({
      userId: req.user._id,
      propertyId: invitation.propertyId,
      purpose: PAYMENT_PURPOSE.BOOKING_INITIAL_PAYMENT,
      bookingInvitationId: invitation._id,
      cashfreeOrderId: orderId,
      cashfreePaymentId: cfOrder.cfOrderId || null,
      paymentSessionId: cfOrder.paymentSessionId,
      amount: invitation.totalPayableAmount,
      currency: "INR",
      status: PAYMENT_STATUS.CREATED,
    });

    invitation.paymentId = payment._id;
    await invitation.save();

    await BookingRequest.findByIdAndUpdate(invitation.bookingRequestId, {
      status: BOOKING_STATUS.PAYMENT_PENDING,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          invitationId: invitation._id,
          orderId,
          paymentSessionId: cfOrder.paymentSessionId,
          amount: invitation.totalPayableAmount,
          mode: cfOrder.mode,
        },
        "Booking payment order created."
      )
    );
  } catch (error) {
    console.error("Accept invitation error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || MESSAGES.INTERNAL_ERROR,
    });
  }
};

const verifyBookingPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const payment = await Payment.findOne({
      cashfreeOrderId: orderId,
      userId: req.user._id,
      purpose: PAYMENT_PURPOSE.BOOKING_INITIAL_PAYMENT,
    });

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Booking payment order not found." });
    }

    const invitation = await BookingInvitation.findById(
      payment.bookingInvitationId
    );
    const cfStatus = await fetchCashfreeOrder(orderId);

    if (cfStatus.order_status === "PAID") {
      await confirmBookingAfterPayment(payment, invitation);
      return res.status(200).json(
        new ApiResponse(
          200,
          { payment, invitation },
          "Booking payment verified and booking confirmed!"
        )
      );
    }

    return res.status(400).json({
      success: false,
      message: "Booking payment is not completed yet.",
    });
  } catch (error) {
    console.error("Verify booking payment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || MESSAGES.INTERNAL_ERROR,
    });
  }
};

const declineInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const invitation = await BookingInvitation.findOne({
      _id: invitationId,
      tenantId: req.user._id,
    });

    if (!invitation) {
      return res
        .status(404)
        .json({ success: false, message: "Invitation not found." });
    }

    invitation.status = INVITATION_STATUS.DECLINED;
    invitation.tenantRespondedAt = new Date();
    await invitation.save();

    await BookingRequest.findByIdAndUpdate(invitation.bookingRequestId, {
      status: BOOKING_STATUS.CANCELLED,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, { invitation }, "Invitation declined."));
  } catch (error) {
    console.error("Decline invitation error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  confirmBookingAfterPayment,
  createBookingRequest,
  getMyBookings,
  getOwnerBookings,
  respondToBookingRequest,
  acceptInvitationAndCreateOrder,
  verifyBookingPayment,
  declineInvitation,
};
