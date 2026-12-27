const mongoose = require("mongoose");
const {
  LISTING_STATUS,
  OCCUPANCY_CATEGORY,
  PROPERTY_CATEGORY,
  VERIFICATION_STATUS,
} = require("../constants/status");

const propertySchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    category: {
      type: String,
      enum: Object.values(PROPERTY_CATEGORY),
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    occupancyCategory: {
      type: String,
      enum: Object.values(OCCUPANCY_CATEGORY),
      required: true,
      index: true,
    },
    address: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true, default: "" },
      landmark: { type: String, trim: true, default: "" },
      locality: { type: String, required: true, trim: true, index: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true },
      pinCode: { type: String, required: true, trim: true, index: true },
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true,
      },
      // [longitude, latitude]
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coords) =>
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90,
          message: "Coordinates must be [longitude, latitude].",
        },
      },
    },
    photos: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
        category: {
          type: String,
          enum: ["Exterior", "Room", "Washroom", "Common Area", "Other"],
          default: "Other",
        },
        caption: { type: String, trim: true, default: "" },
      },
    ],
    amenities: {
      type: [String],
      default: [],
      index: true,
    },
    food: {
      available: { type: Boolean, default: false, index: true },
      planType: { type: String, trim: true, default: "" },
      monthlyCharge: { type: Number, min: 0, default: 0 },
      notes: { type: String, trim: true, default: "" },
    },
    rules: {
      visitorPolicy: { type: String, trim: true, default: "" },
      gateTiming: { type: String, trim: true, default: "" },
      smokingAllowed: { type: Boolean, default: false },
      drinkingAllowed: { type: Boolean, default: false },
      customRules: { type: [String], default: [] },
    },
    minRent: {
      type: Number,
      min: 0,
      default: 0,
      index: true,
    },
    maxRent: {
      type: Number,
      min: 0,
      default: 0,
    },
    totalAvailableBeds: {
      type: Number,
      min: 0,
      default: 0,
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      index: true,
    },
    listingStatus: {
      type: String,
      enum: Object.values(LISTING_STATUS),
      default: LISTING_STATUS.PENDING_REVIEW,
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
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ location: "2dsphere" });
propertySchema.index({ listingStatus: 1, verificationStatus: 1, "address.city": 1 });

const Property = mongoose.model("Property", propertySchema);
module.exports = Property;
