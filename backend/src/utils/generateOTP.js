const crypto = require("crypto");

/**
 * Generates a cryptographically secure 6-digit OTP.
 */
const generateOTP = () => {
  return String(crypto.randomInt(100000, 1000000));
};

/**
 * Returns a SHA-256 hex hash of the OTP so plaintext OTPs are never stored.
 */
const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
};

/**
 * Generates a cryptographically secure random token and its SHA-256 hash.
 */
const generateSecureToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  return { rawToken, tokenHash };
};

module.exports = { generateOTP, hashOTP, generateSecureToken };
