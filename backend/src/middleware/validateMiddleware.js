const { MESSAGES } = require("../constants/messages");

/**
 * Validates req[source] against a Joi schema.
 * @param {import("joi").ObjectSchema} schema
 * @param {"body" | "query" | "params"} source
 */
const validateRequest = (schema, source = "body") => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req[source], {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) {
        const details = error.details.map((d) => d.message);
        return res.status(400).json({
          success: false,
          message: details[0] || MESSAGES.VALIDATION_FAILED,
          errors: details,
        });
      }

      req[source] = value;
      return next();
    } catch (err) {
      console.error("Validation middleware error:", err.message);
      return res.status(500).json({
        success: false,
        message: MESSAGES.INTERNAL_ERROR,
      });
    }
  };
};

module.exports = { validateRequest };
