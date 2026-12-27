const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { User } = require("../models");
const ApiResponse = require("../utils/ApiResponse");
const { MESSAGES } = require("../constants/messages");
const {
  generateOTP,
  generateSecureToken,
  hashOTP,
} = require("../utils/generateOTP");
const {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} = require("../utils/generateToken");
const { sendEmail, sendOtpEmail } = require("../utils/sendEmail");

const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 5;

const sanitizeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isEmailVerified: user.isEmailVerified,
});

const register = async (req, res) => {
  try {
    const { fullName, email, password, phone, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const otp = generateOTP();
    const emailOtpHash = hashOTP(otp);
    const emailOtpExpiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    );

    const user = await User.create({
      fullName,
      email,
      passwordHash,
      phone: phone || null,
      role,
      isEmailVerified: false,
      emailOtpHash,
      emailOtpExpiresAt,
      emailOtpAttempts: 0,
    });

    await sendOtpEmail({ to: user.email, fullName: user.fullName, otp });

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          user: sanitizeUser(user),
          otpExpiresInMinutes: OTP_EXPIRY_MINUTES,
        },
        "Registration successful. Please verify your email with the OTP sent."
      )
    );
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email }).select(
      "+emailOtpHash +emailOtpExpiresAt +emailOtpAttempts"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    if (user.isEmailVerified) {
      return res.status(200).json(
        new ApiResponse(200, { user: sanitizeUser(user) }, "Email already verified.")
      );
    }

    if (user.emailOtpAttempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Maximum OTP attempts exceeded. Please request a new OTP.",
      });
    }

    if (!user.emailOtpHash || !user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    const providedHash = hashOTP(otp);
    if (providedHash !== user.emailOtpHash) {
      user.emailOtpAttempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    user.isEmailVerified = true;
    user.emailOtpHash = null;
    user.emailOtpExpiresAt = null;
    user.emailOtpAttempts = 0;
    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken({ userId: user._id, role: user.role });
    setAuthCookie(res, token);

    return res.status(200).json(
      new ApiResponse(
        200,
        { user: sanitizeUser(user) },
        "Email verified successfully."
      )
    );
  } catch (error) {
    console.error("Verify OTP error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    const otp = generateOTP();
    user.emailOtpHash = hashOTP(otp);
    user.emailOtpExpiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    );
    user.emailOtpAttempts = 0;
    await user.save();

    await sendOtpEmail({ to: user.email, fullName: user.fullName, otp });

    return res.status(200).json(
      new ApiResponse(
        200,
        { otpExpiresInMinutes: OTP_EXPIRY_MINUTES },
        "A new OTP has been sent to your email."
      )
    );
  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended. Please contact support.",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address before logging in.",
        requiresEmailVerification: true,
        email: user.email,
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken({ userId: user._id, role: user.role });
    setAuthCookie(res, token);

    return res.status(200).json(
      new ApiResponse(200, { user: sanitizeUser(user) }, "Login successful.")
    );
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const logout = async (req, res) => {
  try {
    clearAuthCookie(res);
    return res
      .status(200)
      .json(new ApiResponse(200, null, "Logged out successfully."));
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const getMe = async (req, res) => {
  try {
    return res
      .status(200)
      .json(new ApiResponse(200, { user: sanitizeUser(req.user) }, "User profile fetched."));
  } catch (error) {
    console.error("GetMe error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Always return generic success message to prevent email enumeration
    if (!user) {
      return res.status(200).json(
        new ApiResponse(
          200,
          null,
          "If an account with that email exists, a reset link has been sent."
        )
      );
    }

    const { rawToken, tokenHash } = generateSecureToken();
    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetLink = `${clientUrl}/reset-password?token=${rawToken}`;

    await sendEmail({
      to: user.email,
      subject: "Reset your RoomSplits password",
      text: `Hi ${user.fullName},\n\nReset your RoomSplits password using this link (valid for 30 minutes):\n${resetLink}`,
      html: `<p>Hi <strong>${user.fullName}</strong>,</p><p>Click the link below to reset your RoomSplits password (valid for 30 minutes):</p><p><a href="${resetLink}">${resetLink}</a></p>`,
    });

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "If an account with that email exists, a reset link has been sent."
      )
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select("+resetPasswordTokenHash +resetPasswordExpiresAt");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Password reset token is invalid or has expired.",
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

    return res
      .status(200)
      .json(new ApiResponse(200, null, "Password has been reset successfully."));
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      success: false,
      message: MESSAGES.INTERNAL_ERROR,
    });
  }
};

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
};
