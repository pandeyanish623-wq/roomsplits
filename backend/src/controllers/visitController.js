const crypto = require("crypto");
const mongoose = require("mongoose");
const {
  AuditLog,
  Notification,
  Payment,
  Property,
  Visit,
} = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const { ROLES } = require("../constants/roles");
const {
  LISTING_STATUS,
  PAYMENT_PURPOSE,
  PAYMENT_STATUS,
  VERIFICATION_STATUS,
  VISIT_STATUS,
} = require("../constants/status");
const {
  createCashfreeOrder,
  fetchCashfreeOrder,
} = require("../config/cashfree");
const { sendEmail } = require("../utils/sendEmail");

const VISIT_FEE_INR = 9;

const markVisitPaidAndNotify = async (payment, visit) => {
  if (payment.status !== PAYMENT_STATUS.PAID) {
    payment.status = PAYMENT_STATUS.PAID;
    payment.verifiedAt = new Date();
    await payment.save();
  }

  if (visit && visit.status === VISIT_STATUS.AWAITING_PAYMENT) {
    visit.status = VISIT_STATUS.PENDING_OWNER_APPROVAL;
    await visit.save();

    const property = await Property.findById(visit.propertyId).populate(
      "ownerId",
      "fullName email"
    );

    if (property?.ownerId?._id) {
      await Notification.create({
        userId: property.ownerId._id,
        role: ROLES.OWNER,
        title: `New Paid Visit Request — ${property.name}`,
        message: `A tenant paid ₹${VISIT_FEE_INR} and requested a visit on ${new Date(
          visit.preferredDate
        ).toLocaleDateString("en-IN")} (${visit.preferredTimeWindow}).`,
        type: "VISIT_REQUESTED",
        relatedEntityType: "Visit",
        relatedEntityId: visit._id,
        actionUrl: "/owner/dashboard",
        eventKey: `visit_paid_owner_${visit._id}`,
      });

      await sendEmail({
        to: property.ownerId.email,
        subject: `New Visit Request for ${property.name}`,
        text: `Hi ${property.ownerId.fullName},\n\nA tenant has requested a visit for "${property.name}" on ${new Date(
          visit.preferredDate
        ).toLocaleDateString("en-IN")} (${visit.preferredTimeWindow}). Please approve or reject the request from your Owner Dashboard.`,
      });
    }

    await Notification.create({
      userId: visit.tenantId,
      role: ROLES.TENANT,
      title: "Visit Payment Verified (₹9)",
      message: `Your ₹${VISIT_FEE_INR} platform fee payment succeeded. Your visit request is now pending Owner approval.`,
      type: "VISIT_PAYMENT_SUCCESS",
      relatedEntityType: "Visit",
      relatedEntityId: visit._id,
      actionUrl: "/tenant/dashboard",
      eventKey: `visit_paid_tenant_${visit._id}`,
    });
  }
};

const createVisitAndOrder = async (req, res) => {
  try {
    const {
      propertyId,
      preferredDate,
      preferredTimeWindow,
      alternateDate,
      alternateTimeWindow,
      tenantNotes,
    } = req.body;

    const property = await Property.findOne({
      _id: propertyId,
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      listingStatus: LISTING_STATUS.PUBLISHED,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Verified published property not found.",
      });
    }

    const orderId = `RS_VISIT_${Date.now()}_${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const visit = await Visit.create({
      tenantId: req.user._id,
      propertyId: property._id,
      ownerId: property.ownerId,
      preferredDate,
      preferredTimeWindow,
      alternateDate: alternateDate || null,
      alternateTimeWindow: alternateTimeWindow || null,
      tenantNotes: tenantNotes || "",
      status: VISIT_STATUS.AWAITING_PAYMENT,
    });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const cfOrder = await createCashfreeOrder({
      orderId,
      amount: VISIT_FEE_INR,
      customerId: req.user._id,
      customerName: req.user.fullName,
      customerEmail: req.user.email,
      customerPhone: req.user.phone,
      returnUrl: `${clientUrl}/tenant/dashboard?visitOrder=${orderId}`,
    });

    const payment = await Payment.create({
      userId: req.user._id,
      propertyId: property._id,
      purpose: PAYMENT_PURPOSE.VISIT_FEE,
      visitId: visit._id,
      cashfreeOrderId: orderId,
      cashfreePaymentId: cfOrder.cfOrderId || null,
      paymentSessionId: cfOrder.paymentSessionId,
      amount: VISIT_FEE_INR,
      currency: "INR",
      status: PAYMENT_STATUS.CREATED,
    });

    visit.paymentId = payment._id;
    await visit.save();

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          visitId: visit._id,
          orderId,
          paymentSessionId: cfOrder.paymentSessionId,
          amount: VISIT_FEE_INR,
          mode: cfOrder.mode,
        },
        "Visit request created. Complete ₹9 payment to submit to Owner."
      )
    );
  } catch (error) {
    console.error("Create visit & order error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || MESSAGES.INTERNAL_ERROR,
    });
  }
};

const verifyVisitPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    const payment = await Payment.findOne({
      cashfreeOrderId: orderId,
      userId: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found.",
      });
    }

    const visit = await Visit.findById(payment.visitId);
    const cfStatus = await fetchCashfreeOrder(orderId);

    if (cfStatus.order_status === "PAID") {
      await markVisitPaidAndNotify(payment, visit);
      return res.status(200).json(
        new ApiResponse(
          200,
          { payment, visit },
          "Payment verified. Visit request sent to Owner for approval."
        )
      );
    }

    if (cfStatus.order_status === "EXPIRED" || cfStatus.order_status === "FAILED") {
      payment.status = PAYMENT_STATUS.FAILED;
      await payment.save();
      if (visit) {
        visit.status = VISIT_STATUS.PAYMENT_FAILED;
        await visit.save();
      }
      return res.status(400).json({
        success: false,
        message: "Payment was not completed.",
      });
    }

    payment.status = PAYMENT_STATUS.PENDING;
    await payment.save();
    return res.status(202).json(
      new ApiResponse(
        202,
        { payment, visit },
        "Payment is still pending verification."
      )
    );
  } catch (error) {
    console.error("Verify visit payment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getMyVisits = async (req, res) => {
  try {
    const visits = await Visit.find({ tenantId: req.user._id })
      .populate("propertyId", "name category address.locality address.city")
      .populate("paymentId", "cashfreeOrderId amount status")
      .sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { visits }, "Tenant visits fetched."));
  } catch (error) {
    console.error("Get my visits error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getOwnerVisits = async (req, res) => {
  try {
    const visits = await Visit.find({
      ownerId: req.user._id,
      status: { $ne: VISIT_STATUS.AWAITING_PAYMENT },
    })
      .populate("tenantId", "fullName email phone")
      .populate("propertyId", "name category address.locality address.city")
      .sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { visits }, "Owner visit requests fetched."));
  } catch (error) {
    console.error("Get owner visits error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const respondToVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, approvedVisitDateTime, ownerNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid visit ID." });
    }

    const visit = await Visit.findOne({ _id: id, ownerId: req.user._id })
      .populate("tenantId", "fullName email")
      .populate("propertyId", "name");

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found.",
      });
    }

    visit.status = decision;
    visit.ownerNotes = ownerNotes || "";
    visit.ownerDecisionAt = new Date();
    if (approvedVisitDateTime) {
      visit.approvedVisitDateTime = approvedVisitDateTime;
    }
    await visit.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: `VISIT_${decision.toUpperCase().replace(/\s+/g, "_")}`,
      targetModel: "Visit",
      targetId: visit._id,
      summary: `Owner marked visit for "${visit.propertyId?.name}" as ${decision}.`,
      ipAddress: req.ip,
    });

    if (visit.tenantId?._id) {
      await Notification.create({
        userId: visit.tenantId._id,
        role: ROLES.TENANT,
        title: `Visit ${decision}: ${visit.propertyId?.name}`,
        message: ownerNotes
          ? `Your visit request was marked ${decision}. Owner note: ${ownerNotes}`
          : `Your visit request for ${visit.propertyId?.name} was marked ${decision}.`,
        type: "VISIT_DECISION",
        relatedEntityType: "Visit",
        relatedEntityId: visit._id,
        actionUrl: "/tenant/dashboard",
      });

      await sendEmail({
        to: visit.tenantId.email,
        subject: `RoomSplits Visit Update — ${visit.propertyId?.name} (${decision})`,
        text: `Hi ${visit.tenantId.fullName},\n\nYour visit request for "${visit.propertyId?.name}" has been marked ${decision}.\n${ownerNotes ? `Owner note: ${ownerNotes}\n` : ""}`,
      });
    }

    return res
      .status(200)
      .json(new ApiResponse(200, { visit }, `Visit request marked ${decision}.`));
  } catch (error) {
    console.error("Respond to visit error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const cancelVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const visit = await Visit.findOne({ _id: id, tenantId: req.user._id });

    if (!visit) {
      return res
        .status(404)
        .json({ success: false, message: "Visit request not found." });
    }

    visit.status = VISIT_STATUS.CANCELLED;
    visit.cancelledBy = req.user._id;
    visit.cancellationReason = req.body?.reason || "Cancelled by tenant";
    await visit.save();

    return res
      .status(200)
      .json(new ApiResponse(200, { visit }, "Visit request cancelled."));
  } catch (error) {
    console.error("Cancel visit error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getAllVisitsAdmin = async (req, res) => {
  try {
    const visits = await Visit.find()
      .populate("tenantId", "fullName email")
      .populate("ownerId", "fullName email")
      .populate("propertyId", "name address.city")
      .sort({ createdAt: -1 })
      .limit(100);

    return res
      .status(200)
      .json(new ApiResponse(200, { visits }, "All visits fetched."));
  } catch (error) {
    console.error("Get all visits admin error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  markVisitPaidAndNotify,
  createVisitAndOrder,
  verifyVisitPayment,
  getMyVisits,
  getOwnerVisits,
  respondToVisit,
  cancelVisit,
  getAllVisitsAdmin,
};
