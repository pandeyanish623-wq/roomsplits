const { MESSAGES } = require("../constants/messages");

/**
 * Restricts route access to specified user roles.
 * @param  {...string} allowedRoles
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: MESSAGES.FORBIDDEN,
        });
      }
      return next();
    } catch (error) {
      console.error("Role middleware error:", error.message);
      return res.status(500).json({
        success: false,
        message: MESSAGES.INTERNAL_ERROR,
      });
    }
  };
};

module.exports = { authorizeRoles };
