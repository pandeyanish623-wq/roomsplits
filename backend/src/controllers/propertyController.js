const mongoose = require("mongoose");
const { Property, Room } = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const { LISTING_STATUS, VERIFICATION_STATUS } = require("../constants/status");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * GET /api/properties
 * Public browse & filter endpoint. Only returns Verified + Published properties.
 */
const getPublicProperties = async (req, res) => {
  try {
    const {
      search,
      city,
      locality,
      lat,
      lng,
      radiusKm = 15,
      category,
      occupancyCategory,
      minBudget,
      maxBudget,
      roomType,
      amenities,
      foodAvailable,
      availableOnly,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      listingStatus: LISTING_STATUS.PUBLISHED,
    };

    if (category && ["PG", "Hostel"].includes(category)) {
      query.category = category;
    }

    if (
      occupancyCategory &&
      ["Boys", "Girls", "Co-ed"].includes(occupancyCategory)
    ) {
      query.occupancyCategory = occupancyCategory;
    }

    if (city && city.trim()) {
      query["address.city"] = new RegExp(escapeRegex(city.trim()), "i");
    }

    if (locality && locality.trim()) {
      query["address.locality"] = new RegExp(escapeRegex(locality.trim()), "i");
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { name: rx },
        { "address.city": rx },
        { "address.locality": rx },
        { "address.pinCode": rx },
      ];
    }

    if (minBudget || maxBudget) {
      query.minRent = {};
      if (minBudget) query.minRent.$gte = Number(minBudget);
      if (maxBudget) query.minRent.$lte = Number(maxBudget);
    }

    if (foodAvailable === "true") {
      query["food.available"] = true;
    }

    if (availableOnly === "true") {
      query.totalAvailableBeds = { $gt: 0 };
    }

    if (amenities && amenities.trim()) {
      const list = amenities
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean);
      if (list.length > 0) {
        query.amenities = {
          $all: list.map((item) => new RegExp(`^${escapeRegex(item)}$`, "i")),
        };
      }
    }

    if (roomType && roomType.trim()) {
      const matchingRooms = await Room.find({
        isActive: true,
        roomType: new RegExp(escapeRegex(roomType.trim()), "i"),
      }).distinct("propertyId");
      query._id = { $in: matchingRooms };
    }

    // Geospatial nearby search using MongoDB 2dsphere index
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (
      lat !== undefined &&
      lng !== undefined &&
      !Number.isNaN(parsedLat) &&
      !Number.isNaN(parsedLng)
    ) {
      const maxDistanceMeters = Math.max(1, Number(radiusKm) || 15) * 1000;
      query.location = {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parsedLng, parsedLat],
          },
          $maxDistance: maxDistanceMeters,
        },
      };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const publicProjection =
      "name category occupancyCategory address.locality address.city address.state address.pinCode photos amenities food.available minRent maxRent totalAvailableBeds verificationStatus listingStatus publishedAt";

    const [properties, total] = await Promise.all([
      Property.find(query)
        .select(publicProjection)
        .sort(query.location ? undefined : { publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Property.countDocuments(
        // countDocuments does not support $nearSphere; convert to $geoWithin if location is present
        query.location
          ? {
              ...query,
              location: {
                $geoWithin: {
                  $centerSphere: [
                    [parsedLng, parsedLat],
                    (Math.max(1, Number(radiusKm) || 15) * 1000) / 6378137,
                  ],
                },
              },
            }
          : query
      ),
    ]);

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          properties,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum) || 1,
          },
        },
        "Public properties fetched."
      )
    );
  } catch (error) {
    console.error("Get public properties error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

/**
 * GET /api/properties/:id
 * Returns public details + active rooms for a Verified & Published property.
 */
const getPublicPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID.",
      });
    }

    const property = await Property.findOne({
      _id: id,
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      listingStatus: LISTING_STATUS.PUBLISHED,
    }).select(
      "name category description occupancyCategory address.locality address.city address.state address.pinCode location photos amenities food rules minRent maxRent totalAvailableBeds verificationStatus listingStatus publishedAt"
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found or not currently published.",
      });
    }

    const rooms = await Room.find({
      propertyId: property._id,
      isActive: true,
    }).select(
      "roomType label totalBeds availableBeds monthlyRent securityDeposit extraCharges hasAttachedBathroom isAc isFurnished availableFrom photos"
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        { property, rooms },
        "Property details fetched."
      )
    );
  } catch (error) {
    console.error("Get public property by ID error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  getPublicProperties,
  getPublicPropertyById,
};
