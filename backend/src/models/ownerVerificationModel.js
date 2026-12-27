const mongoose = require("mongoose");
const { VERIFICATION_STATUS } = require("../constants/status");

const ownerVerificationSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    legalName: {
      type: String,
      required: true,
      trim: true,
    },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      line1: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pinCode: { type: String, required: true, trim: true },
    },
    // Store only masked/reference identifiers; never store raw Aadhaar or unmasked sensitive secrets
    panMasked: {
      type: String,
      trim: true,
      default: null,
    },
    panVerificationRef: {
      type: String,
      trim: true,
      select: false,
      default: null,
    },
    aadhaarLast4: {
      type: String,
      trim: true,
      maxlength: 4,
      default: null,
    },
    aadhaarVerificationRef: {
      type: String,
      trim: true,
      select: false,
      default: null,
    },
    bankDetails: {
      accountHolderName: { type: String, trim: true, default: null },
      accountNumberMasked: { type: String, trim: true, default: null },
      ifscCode: { type: String, trim: true, uppercase: true, default: null },
      payoutRef: { type: String, trim: true, select: false, default: null },
    },
    profilePhoto: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    aadhaarPhoto: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    panPhoto: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },
    status: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewRemarks: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const OwnerVerification = mongoose.model(
  "OwnerVerification",
  ownerVerificationSchema
);
module.exports = OwnerVerification;
