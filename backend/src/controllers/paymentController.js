const {
  BookingInvitation,
  Payment,
  Property,
  Visit,
} = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const {
  PAYMENT_PURPOSE,
  PAYMENT_STATUS,
  VISIT_STATUS,
} = require("../constants/status");
const { verifyCashfreeWebhookSignature } = require("../config/cashfree");
const { markVisitPaidAndNotify } = require("./visitController");
const { confirmBookingAfterPayment } = require("./bookingController");

/**
 * POST /api/payments/webhook
 * Receives Cashfree webhook events with raw body signature verification and idempotency.
 */
const handleCashfreeWebhook = async (req, res) => {
  try {
    const timestamp = req.headers["x-webhook-timestamp"];
    const signature = req.headers["x-webhook-signature"];
    const rawBody = req.rawBody;

    const isValid = verifyCashfreeWebhookSignature({
      rawBody,
      timestamp,
      signature,
    });

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid Cashfree webhook signature.",
      });
    }

    const event = typeof req.body === "object" ? req.body : JSON.parse(rawBody.toString("utf8"));
    const orderId = event?.data?.order?.order_id;
    const cfPaymentId = event?.data?.payment?.cf_payment_id;
    const eventType = event?.type;
    const eventId = `${eventType || "EVENT"}_${orderId}_${timestamp}`;

    if (!orderId) {
      return res.status(400).json({ success: false, message: "Missing order_id." });
    }

    const payment = await Payment.findOne({ cashfreeOrderId: orderId });
    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment record not found." });
    }

    // Idempotency guard for duplicate webhook deliveries
    if (payment.webhookEventIds.includes(eventId)) {
      return res.status(200).json({ success: true, message: "Duplicate event ignored." });
    }

    payment.webhookEventIds.push(eventId);
    if (cfPaymentId) {
      payment.cashfreePaymentId = String(cfPaymentId);
    }

    if (eventType === "PAYMENT_SUCCESS_WEBHOOK") {
      if (
        payment.purpose === PAYMENT_PURPOSE.BOOKING_INITIAL_PAYMENT &&
        payment.bookingInvitationId
      ) {
        const invitation = await BookingInvitation.findById(
          payment.bookingInvitationId
        );
        await confirmBookingAfterPayment(payment, invitation);
      } else {
        const visit = payment.visitId
          ? await Visit.findById(payment.visitId)
          : null;
        await markVisitPaidAndNotify(payment, visit);
      }
    } else if (eventType === "PAYMENT_FAILED_WEBHOOK") {
      payment.status = PAYMENT_STATUS.FAILED;
      payment.failureReason =
        event?.data?.payment?.payment_message || "Payment failed";
      await payment.save();

      if (payment.visitId) {
        await Visit.findByIdAndUpdate(payment.visitId, {
          status: VISIT_STATUS.PAYMENT_FAILED,
        });
      }
    } else {
      await payment.save();
    }

    return res.status(200).json({ success: true, message: "Webhook processed." });
  } catch (error) {
    console.error("Cashfree webhook error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate("propertyId", "name address.city")
      .sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { payments }, "Payment history fetched."));
  } catch (error) {
    console.error("Get my payments error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getOwnerPayments = async (req, res) => {
  try {
    const ownerPropertyIds = await Property.find({
      ownerId: req.user._id,
    }).distinct("_id");

    const payments = await Payment.find({
      propertyId: { $in: ownerPropertyIds },
    })
      .populate("propertyId", "name")
      .populate("userId", "fullName email")
      .sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { payments }, "Owner payment records fetched."));
  } catch (error) {
    console.error("Get owner payments error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getAllPaymentsAdmin = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("userId", "fullName email")
      .populate("propertyId", "name address.city")
      .sort({ createdAt: -1 })
      .limit(100);

    return res
      .status(200)
      .json(new ApiResponse(200, { payments }, "All payments fetched."));
  } catch (error) {
    console.error("Get all payments admin error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  handleCashfreeWebhook,
  getMyPayments,
  getOwnerPayments,
  getAllPaymentsAdmin,
};
