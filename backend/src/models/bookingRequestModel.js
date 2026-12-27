const mongoose = require("mongoose");
const { BOOKING_STATUS } = require("../constants/status");

const bookingRequestSchema = new mongoose.Schema(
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
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    bedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bed",
      default: null,
    },
    visitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Visit",
      default: null,
    },
    moveInDate: {
      type: Date,
      required: true,
    },
    stayDurationMonths: {
      type: Number,
      min: 1,
      default: 1,
    },
    tenantNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    // Snapshots of 1st month rent + security deposit at request time
    monthlyRentSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },
    securityDepositSnapshot: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.SUBMITTED,
      index: true,
    },
    ownerRemarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const BookingRequest = mongoose.model("BookingRequest", bookingRequestSchema);
module.exports = BookingRequest;
