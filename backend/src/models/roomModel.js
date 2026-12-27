const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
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
    // Configurable room type (e.g., Single, Double-sharing, Triple-sharing, 4-sharing)
    roomType: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    label: {
      type: String,
      trim: true,
      default: "",
    },
    totalBeds: {
      type: Number,
      required: true,
      min: 1,
    },
    availableBeds: {
      type: Number,
      required: true,
      min: 0,
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    securityDeposit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    extraCharges: [
      {
        name: { type: String, required: true, trim: true },
        amount: { type: Number, required: true, min: 0 },
        frequency: {
          type: String,
          enum: ["One-time", "Monthly", "Per-use"],
          default: "Monthly",
        },
      },
    ],
    hasAttachedBathroom: {
      type: Boolean,
      default: false,
    },
    isAc: {
      type: Boolean,
      default: false,
    },
    isFurnished: {
      type: Boolean,
      default: true,
    },
    availableFrom: {
      type: Date,
      default: Date.now,
    },
    photos: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.model("Room", roomSchema);
module.exports = Room;
