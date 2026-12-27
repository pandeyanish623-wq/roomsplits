const mongoose = require("mongoose");
const { BED_STATUS } = require("../constants/status");

const bedSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true,
    },
    bedCode: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(BED_STATUS),
      default: BED_STATUS.AVAILABLE,
      index: true,
    },
    currentTenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

bedSchema.index({ roomId: 1, bedCode: 1 }, { unique: true });

const Bed = mongoose.model("Bed", bedSchema);
module.exports = Bed;
