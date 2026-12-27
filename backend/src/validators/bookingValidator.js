const Joi = require("joi");

const createBookingRequestSchema = Joi.object({
  propertyId: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid property ID.",
    "string.hex": "Invalid property ID.",
    "any.required": "Property ID is required.",
  }),
  roomId: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid room ID.",
    "string.hex": "Invalid room ID.",
    "any.required": "Room selection is required.",
  }),
  visitId: Joi.string().hex().length(24).optional().allow(null, ""),
  moveInDate: Joi.date().iso().required().messages({
    "date.base": "Please select a valid move-in date.",
    "date.format": "Please select a valid move-in date.",
    "any.required": "Move-in date is required.",
  }),
  stayDurationMonths: Joi.number().integer().min(1).max(36).default(6).messages({
    "number.base": "Stay duration must be a number of months.",
    "number.min": "Stay duration must be at least 1 month.",
    "number.max": "Stay duration cannot exceed 36 months.",
  }),
  tenantNotes: Joi.string().trim().max(1000).optional().allow("", null).messages({
    "string.max": "Notes cannot exceed 1000 characters.",
  }),
});

const ownerBookingDecisionSchema = Joi.object({
  decision: Joi.string().valid("Invite", "Reject").required().messages({
    "any.only": "Decision must be either Invite or Reject.",
    "any.required": "Decision is required.",
  }),
  ownerRemarks: Joi.string().trim().max(500).optional().allow("", null).messages({
    "string.max": "Remarks cannot exceed 500 characters.",
  }),
  expiryHours: Joi.number().integer().min(12).max(168).default(72),
});

const verifyBookingPaymentSchema = Joi.object({
  orderId: Joi.string().trim().required().messages({
    "string.empty": "Booking payment order ID is required.",
    "any.required": "Booking payment order ID is required.",
  }),
});

const createRoomSchema = Joi.object({
  propertyId: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid property ID.",
    "string.hex": "Invalid property ID.",
    "any.required": "Property ID is required.",
  }),
  roomType: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "Room type is required.",
    "string.min": "Room type must be at least 2 characters.",
    "any.required": "Room type is required.",
  }),
  label: Joi.string().trim().max(60).optional().allow("", null),
  totalBeds: Joi.number().integer().min(1).required().messages({
    "number.base": "Total beds must be a number.",
    "number.min": "Total beds must be at least 1.",
    "any.required": "Total beds is required.",
  }),
  availableBeds: Joi.number().integer().min(0).required().messages({
    "number.base": "Available beds must be a number.",
    "number.min": "Available beds cannot be negative.",
    "any.required": "Available beds is required.",
  }),
  monthlyRent: Joi.number().min(500).required().messages({
    "number.base": "Monthly rent must be a valid amount.",
    "number.min": "Monthly rent must be at least ₹500.",
    "any.required": "Monthly rent is required.",
  }),
  securityDeposit: Joi.number().min(0).default(0).messages({
    "number.min": "Security deposit cannot be negative.",
  }),
  hasAttachedBathroom: Joi.boolean().default(false),
  isAc: Joi.boolean().default(false),
  isFurnished: Joi.boolean().default(true),
});

const updateRoomSchema = Joi.object({
  availableBeds: Joi.number().integer().min(0).optional().messages({
    "number.min": "Available beds cannot be negative.",
  }),
  totalBeds: Joi.number().integer().min(1).optional().messages({
    "number.min": "Total beds must be at least 1.",
  }),
  monthlyRent: Joi.number().min(500).optional().messages({
    "number.min": "Monthly rent must be at least ₹500.",
  }),
  securityDeposit: Joi.number().min(0).optional().messages({
    "number.min": "Security deposit cannot be negative.",
  }),
  isActive: Joi.boolean().optional(),
});

module.exports = {
  createBookingRequestSchema,
  ownerBookingDecisionSchema,
  verifyBookingPaymentSchema,
  createRoomSchema,
  updateRoomSchema,
};
