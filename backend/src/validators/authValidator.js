const Joi = require("joi");
const { ROLES } = require("../constants/roles");

const registerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(120).required().messages({
    "string.empty": "Full name is required.",
    "string.min": "Full name must be at least 2 characters.",
    "string.max": "Full name cannot exceed 120 characters.",
    "any.required": "Full name is required.",
  }),
  email: Joi.string().trim().email().lowercase().required().messages({
    "string.empty": "Email address is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email address is required.",
  }),
  password: Joi.string().min(8).max(128).required().messages({
    "string.empty": "Password is required.",
    "string.min": "Password must be at least 8 characters long.",
    "string.max": "Password cannot exceed 128 characters.",
    "any.required": "Password is required.",
  }),
  phone: Joi.string().trim().min(10).max(15).optional().allow("", null).messages({
    "string.min": "Phone number must be at least 10 digits.",
    "string.max": "Phone number cannot exceed 15 digits.",
  }),
  // Public registration allows Tenant or Owner only; Admin must be provisioned separately
  role: Joi.string()
    .valid(ROLES.TENANT, ROLES.OWNER)
    .default(ROLES.TENANT)
    .messages({
      "any.only": "Account role must be either tenant or owner.",
    }),
});

const verifyOtpSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required().messages({
    "string.empty": "Email address is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email address is required.",
  }),
  otp: Joi.string().trim().length(6).pattern(/^\d{6}$/).required().messages({
    "string.empty": "6-digit OTP is required.",
    "string.length": "OTP must be exactly 6 digits.",
    "string.pattern.base": "OTP must be a 6-digit number.",
    "any.required": "6-digit OTP is required.",
  }),
});

const resendOtpSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required().messages({
    "string.empty": "Email address is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email address is required.",
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required().messages({
    "string.empty": "Email address is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email address is required.",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Password is required.",
    "any.required": "Password is required.",
  }),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required().messages({
    "string.empty": "Email address is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email address is required.",
  }),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().required().messages({
    "string.empty": "Reset token is missing or invalid.",
    "any.required": "Reset token is required.",
  }),
  newPassword: Joi.string().min(8).max(128).required().messages({
    "string.empty": "New password is required.",
    "string.min": "New password must be at least 8 characters long.",
    "string.max": "New password cannot exceed 128 characters.",
    "any.required": "New password is required.",
  }),
});

module.exports = {
  registerSchema,
  verifyOtpSchema,
  resendOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
