const express = require("express");
const {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resendOtp,
  resetPassword,
  verifyOtp,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const { authLimiter, otpLimiter } = require("../middleware/rateLimitMiddleware");
const {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} = require("../validators/authValidator");

const router = express.Router();

router.post("/register", authLimiter, validateRequest(registerSchema), register);
router.post("/verify-otp", otpLimiter, validateRequest(verifyOtpSchema), verifyOtp);
router.post("/resend-otp", otpLimiter, validateRequest(resendOtpSchema), resendOtp);
router.post("/login", authLimiter, validateRequest(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.post(
  "/forgot-password",
  authLimiter,
  validateRequest(forgotPasswordSchema),
  forgotPassword
);
router.post(
  "/reset-password",
  authLimiter,
  validateRequest(resetPasswordSchema),
  resetPassword
);

module.exports = router;
