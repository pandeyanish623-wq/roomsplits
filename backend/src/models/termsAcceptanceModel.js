const mongoose = require("mongoose");

const termsAcceptanceSchema = new mongoose.Schema(
  {
    ownerId: {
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
    termsVersion: {
      type: String,
      required: true,
      default: "2026-12-10",
    },
    accepted: {
      type: Boolean,
      required: true,
      validate: {
        validator: (val) => val === true,
        message: "Terms and Conditions must be actively accepted.",
      },
    },
    acceptedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    submissionReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const TermsAcceptance = mongoose.model(
  "TermsAcceptance",
  termsAcceptanceSchema
);
module.exports = TermsAcceptance;
