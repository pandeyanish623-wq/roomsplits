const MESSAGES = Object.freeze({
  SERVER_HEALTHY: "RoomSplits API is running.",
  UNAUTHORIZED: "Authentication required.",
  FORBIDDEN: "You do not have permission to perform this action.",
  NOT_FOUND: "Requested resource was not found.",
  VALIDATION_FAILED: "Request validation failed.",
  INTERNAL_ERROR: "Something went wrong. Please try again later.",
});

module.exports = { MESSAGES };
