const Joi = require("joi");
const { VISIT_STATUS } = require("../constants/status");

const createVisitSchema = Joi.object({
  propertyId: Joi.string().hex().length(24).required().messages({
    "string.length": "Invalid property ID.",
    "string.hex": "Invalid property ID.",
    "any.required": "Property ID is required.",
  }),
  preferredDate: Joi.date().iso().required().messages({
    "date.base": "Please select a valid preferred visit date.",
    "date.format": "Please select a valid preferred visit date.",
    "any.required": "Preferred visit date is required.",
  }),
  preferredTimeWindow: Joi.string().trim().min(3).max(80).required().messages({
    "string.empty": "Preferred time window is required.",
    "any.required": "Preferred time window is required.",
  }),
  alternateDate: Joi.date().iso().optional().allow(null, "").messages({
    "date.base": "Please enter a valid alternate visit date.",
  }),
  alternateTimeWindow: Joi.string().trim().max(80).optional().allow(null, ""),
  tenantNotes: Joi.string().trim().max(500).optional().allow("", null).messages({
    "string.max": "Notes cannot exceed 500 characters.",
  }),
});

const verifyVisitPaymentSchema = Joi.object({
  orderId: Joi.string().trim().required().messages({
    "string.empty": "Payment order ID is required.",
    "any.required": "Payment order ID is required.",
  }),
});

const ownerVisitDecisionSchema = Joi.object({
  decision: Joi.string()
    .valid(
      VISIT_STATUS.APPROVED,
      VISIT_STATUS.REJECTED,
      VISIT_STATUS.RESCHEDULE_REQUESTED,
      VISIT_STATUS.COMPLETED,
      VISIT_STATUS.NO_SHOW
    )
    .required()
    .messages({
      "any.only": "Please select a valid visit decision.",
      "any.required": "Visit decision is required.",
    }),
  approvedVisitDateTime: Joi.date().iso().optional().allow(null, ""),
  ownerNotes: Joi.string().trim().max(500).optional().allow("", null).messages({
    "string.max": "Owner notes cannot exceed 500 characters.",
  }),
});

module.exports = {
  createVisitSchema,
  verifyVisitPaymentSchema,
  ownerVisitDecisionSchema,
};
