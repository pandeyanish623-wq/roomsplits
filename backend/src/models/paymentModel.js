const mongoose = require("mongoose");
const { PAYMENT_PURPOSE, PAYMENT_STATUS } = require("../constants/status");

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: Object.values(PAYMENT_PURPOSE),
      required: true,
      index: true,
    },
    visitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Visit",
      default: null,
    },
    bookingInvitationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookingInvitation",
      default: null,
    },
    cashfreeOrderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    cashfreePaymentId: {
      type: String,
      trim: true,
      default: null,
      index: true,
    },
    paymentSessionId: {
      type: String,
      trim: true,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.CREATED,
      index: true,
    },
    // Tracks processed webhook event IDs to guarantee idempotent handling
    webhookEventIds: {
      type: [String],
      default: [],
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    failureReason: {
      type: String,
      trim: true,
      default: null,
    },
    refundReference: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Payment = mongoose.model("Payment", paymentSchema);
module.exports = Payment;
