const Joi = require("joi");
const { OCCUPANCY_CATEGORY, PROPERTY_CATEGORY } = require("../constants/status");

const ownerKycSchema = Joi.object({
  legalName: Joi.string().trim().min(2).max(120).required().messages({
    "string.empty": "Full legal name is required.",
    "string.min": "Full legal name must be at least 2 characters.",
    "string.max": "Full legal name cannot exceed 120 characters.",
    "any.required": "Full legal name is required.",
  }),
  contactPhone: Joi.string().trim().min(10).max(15).required().messages({
    "string.empty": "Contact phone number is required.",
    "string.min": "Contact phone number must be at least 10 digits.",
    "string.max": "Contact phone number cannot exceed 15 digits.",
    "any.required": "Contact phone number is required.",
  }),
  line1: Joi.string().trim().min(3).max(200).required().messages({
    "string.empty": "Address line 1 is required.",
    "string.min": "Address line 1 must be at least 3 characters.",
    "any.required": "Address line 1 is required.",
  }),
  city: Joi.string().trim().min(2).max(80).required().messages({
    "string.empty": "City is required.",
    "string.min": "City name must be at least 2 characters.",
    "any.required": "City is required.",
  }),
  state: Joi.string().trim().min(2).max(80).required().messages({
    "string.empty": "State is required.",
    "string.min": "State name must be at least 2 characters.",
    "any.required": "State is required.",
  }),
  pinCode: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    "string.empty": "PIN code is required.",
    "string.pattern.base": "PIN code must be a valid 6-digit Indian postal code.",
    "any.required": "PIN code is required.",
  }),
  panNumber: Joi.string()
    .trim()
    .uppercase()
    .pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .required()
    .messages({
      "string.empty": "PAN number is required.",
      "string.pattern.base":
        "PAN number must be 10 characters in the format ABCDE1234F (5 letters, 4 digits, 1 letter).",
      "any.required": "PAN number is required.",
    }),
  aadhaarLast4: Joi.string().trim().pattern(/^\d{4}$/).required().messages({
    "string.empty": "Aadhaar last 4 digits are required.",
    "string.pattern.base": "Aadhaar last 4 digits must be exactly 4 numbers.",
    "any.required": "Aadhaar last 4 digits are required.",
  }),
  accountHolderName: Joi.string().trim().min(2).max(120).optional().allow("", null).messages({
    "string.min": "Account holder name must be at least 2 characters.",
  }),
  accountNumber: Joi.string().trim().min(6).max(24).optional().allow("", null).messages({
    "string.min": "Bank account number must be at least 6 digits.",
    "string.max": "Bank account number cannot exceed 24 characters.",
  }),
  ifscCode: Joi.string().trim().uppercase().optional().allow("", null),
});

const createPropertySchema = Joi.object({
  name: Joi.string().trim().min(3).max(160).required().messages({
    "string.empty": "Property name is required.",
    "string.min": "Property name must be at least 3 characters.",
    "any.required": "Property name is required.",
  }),
  category: Joi.string()
    .valid(...Object.values(PROPERTY_CATEGORY))
    .required()
    .messages({
      "any.only": "Property category must be either PG or Hostel.",
      "any.required": "Property category is required.",
    }),
  description: Joi.string().trim().min(10).max(3000).required().messages({
    "string.empty": "Property description is required.",
    "string.min": "Property description must be at least 10 characters.",
    "any.required": "Property description is required.",
  }),
  occupancyCategory: Joi.string()
    .valid(...Object.values(OCCUPANCY_CATEGORY))
    .required()
    .messages({
      "any.only": "Occupancy category must be Boys, Girls, or Co-ed.",
      "any.required": "Occupancy category is required.",
    }),
  line1: Joi.string().trim().min(3).max(200).required().messages({
    "string.empty": "Property address line 1 is required.",
    "string.min": "Property address line 1 must be at least 3 characters.",
    "any.required": "Property address line 1 is required.",
  }),
  line2: Joi.string().trim().max(200).optional().allow(""),
  landmark: Joi.string().trim().max(150).optional().allow(""),
  locality: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "Locality is required.",
    "string.min": "Locality must be at least 2 characters.",
    "any.required": "Locality is required.",
  }),
  city: Joi.string().trim().min(2).max(80).required().messages({
    "string.empty": "City is required.",
    "string.min": "City must be at least 2 characters.",
    "any.required": "City is required.",
  }),
  state: Joi.string().trim().min(2).max(80).required().messages({
    "string.empty": "State is required.",
    "string.min": "State must be at least 2 characters.",
    "any.required": "State is required.",
  }),
  pinCode: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    "string.empty": "PIN code is required.",
    "string.pattern.base": "PIN code must be a valid 6-digit Indian postal code.",
    "any.required": "PIN code is required.",
  }),
  longitude: Joi.number().min(-180).max(180).default(85.3096).messages({
    "number.base": "Longitude must be a valid number.",
  }),
  latitude: Joi.number().min(-90).max(90).default(23.3441).messages({
    "number.base": "Latitude must be a valid number.",
  }),
  amenities: Joi.alternatives()
    .try(Joi.array().items(Joi.string().trim()), Joi.string().trim())
    .optional(),
  foodAvailable: Joi.boolean().default(false),
  foodPlanType: Joi.string().trim().max(100).optional().allow(""),
  foodMonthlyCharge: Joi.number().min(0).default(0),
  visitorPolicy: Joi.string().trim().max(300).optional().allow(""),
  gateTiming: Joi.string().trim().max(100).optional().allow(""),
  roomType: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "Room type is required.",
    "string.min": "Room type must be at least 2 characters.",
    "any.required": "Room type is required.",
  }),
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
  documentType: Joi.string()
    .valid(
      "Ownership Deed",
      "Authorization Letter",
      "Electricity Bill",
      "Municipal Tax Receipt",
      "Other"
    )
    .default("Ownership Deed")
    .messages({
      "any.only": "Please select a valid ownership document type.",
    }),
  termsAccepted: Joi.boolean().valid(true).required().messages({
    "any.only": "You must actively accept the RoomSplits Owner Terms & Conditions.",
    "any.required": "You must actively accept the RoomSplits Owner Terms & Conditions.",
  }),
});

module.exports = { ownerKycSchema, createPropertySchema };
