const { Property, Room } = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");

const syncPropertySummary = async (propertyId) => {
  const activeRooms = await Room.find({ propertyId, isActive: true });
  if (activeRooms.length === 0) {
    await Property.findByIdAndUpdate(propertyId, {
      minRent: 0,
      maxRent: 0,
      totalAvailableBeds: 0,
    });
    return;
  }

  const rents = activeRooms.map((r) => r.monthlyRent);
  const totalAvailableBeds = activeRooms.reduce(
    (sum, r) => sum + Math.max(0, r.availableBeds),
    0
  );

  await Property.findByIdAndUpdate(propertyId, {
    minRent: Math.min(...rents),
    maxRent: Math.max(...rents),
    totalAvailableBeds,
  });
};

const getOwnerPropertyRooms = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const rooms = await Room.find({
      propertyId,
      ownerId: req.user._id,
    }).sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, { rooms }, "Property rooms fetched."));
  } catch (error) {
    console.error("Get owner rooms error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const createRoom = async (req, res) => {
  try {
    const { propertyId, ...roomData } = req.body;

    const property = await Property.findOne({
      _id: propertyId,
      ownerId: req.user._id,
    });
    if (!property) {
      return res
        .status(404)
        .json({ success: false, message: "Property not found." });
    }

    const room = await Room.create({
      propertyId: property._id,
      ownerId: req.user._id,
      ...roomData,
    });

    await syncPropertySummary(property._id);

    return res
      .status(201)
      .json(new ApiResponse(201, { room }, "Room added to property."));
  } catch (error) {
    console.error("Create room error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await Room.findOneAndUpdate(
      { _id: id, ownerId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!room) {
      return res
        .status(404)
        .json({ success: false, message: "Room not found." });
    }

    await syncPropertySummary(room.propertyId);

    return res
      .status(200)
      .json(new ApiResponse(200, { room }, "Room updated."));
  } catch (error) {
    console.error("Update room error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  getOwnerPropertyRooms,
  createRoom,
  updateRoom,
};
