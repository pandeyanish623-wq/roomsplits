const mongoose = require("mongoose");
const { VERIFICATION_STATUS } = require("../constants/status");

const propertyDocumentSchema = new mongoose.Schema(
  {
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
    documentType: {
      type: String,
      enum: [
        "Ownership Deed",
        "Authorization Letter",
        "Electricity Bill",
        "Municipal Tax Receipt",
        "Other",
      ],
      required: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    // Private Cloudinary asset reference; never expose directly in public endpoints
    storagePublicId: {
      type: String,
      required: true,
      select: false,
    },
    resourceType: {
      type: String,
      default: "image",
    },
    isManagerAuthorized: {
      type: Boolean,
      default: false,
    },
    verificationStatus: {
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
    remarks: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const PropertyDocument = mongoose.model(
  "PropertyDocument",
  propertyDocumentSchema
);
module.exports = PropertyDocument;
