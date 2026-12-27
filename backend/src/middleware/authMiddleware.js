const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { MESSAGES } = require("../constants/messages");

/**
 * Verifies JWT from HTTP-only cookie or Authorization Bearer header.
 * Attaches sanitized user object to req.user.
 */
const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended. Please contact support.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res.status(401).json({
      success: false,
      message: MESSAGES.UNAUTHORIZED,
    });
  }
};

module.exports = { protect };
