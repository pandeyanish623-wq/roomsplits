const mongoose = require("mongoose");
const { VISIT_STATUS } = require("../constants/status");

const visitSchema = new mongoose.Schema(
  {
    tenantId: {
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
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // Tenants request preferred date/time windows
    preferredDate: {
      type: Date,
      required: true,
    },
    preferredTimeWindow: {
      type: String,
      required: true,
      trim: true,
    },
    alternateDate: {
      type: Date,
      default: null,
    },
    alternateTimeWindow: {
      type: String,
      trim: true,
      default: null,
    },
    tenantNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    status: {
      type: String,
      enum: Object.values(VISIT_STATUS),
      default: VISIT_STATUS.AWAITING_PAYMENT,
      index: true,
    },
    approvedVisitDateTime: {
      type: Date,
      default: null,
    },
    ownerNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    ownerDecisionAt: {
      type: Date,
      default: null,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

visitSchema.index({ tenantId: 1, propertyId: 1, createdAt: -1 });

const Visit = mongoose.model("Visit", visitSchema);
module.exports = Visit;
