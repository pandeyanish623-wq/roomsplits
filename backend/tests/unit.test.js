const crypto = require("crypto");
const ApiResponse = require("../src/utils/ApiResponse");
const { generateOTP, hashOTP } = require("../src/utils/generateOTP");
const { verifyCashfreeWebhookSignature } = require("../src/config/cashfree");
const { registerSchema } = require("../src/validators/authValidator");
const { createPropertySchema } = require("../src/validators/propertyValidator");

describe("RoomSplits Unit Tests", () => {
  test("generateOTP returns a 6-digit numeric string", () => {
    const otp = generateOTP();
    expect(otp).toMatch(/^\d{6}$/);
  });

  test("hashOTP produces deterministic SHA-256 hex digest", () => {
    const h1 = hashOTP("123456");
    const h2 = hashOTP("123456");
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
    expect(h1).not.toBe("123456");
  });

  test("ApiResponse formats success flag based on statusCode", () => {
    const ok = new ApiResponse(200, { id: 1 }, "OK");
    const fail = new ApiResponse(400, null, "Bad");
    expect(ok.success).toBe(true);
    expect(fail.success).toBe(false);
  });

  test("verifyCashfreeWebhookSignature validates HMAC-SHA256 raw payload", () => {
    const prevSecret = process.env.CASHFREE_WEBHOOK_SECRET;
    process.env.CASHFREE_WEBHOOK_SECRET = "test_webhook_secret";

    const rawBody = Buffer.from(JSON.stringify({ type: "PAYMENT_SUCCESS_WEBHOOK" }));
    const timestamp = "1700000000";
    const validSig = crypto
      .createHmac("sha256", "test_webhook_secret")
      .update(`${timestamp}${rawBody.toString("utf8")}`)
      .digest("base64");

    expect(
      verifyCashfreeWebhookSignature({ rawBody, timestamp, signature: validSig })
    ).toBe(true);

    expect(
      verifyCashfreeWebhookSignature({
        rawBody,
        timestamp,
        signature: "invalid_signature",
      })
    ).toBe(false);

    process.env.CASHFREE_WEBHOOK_SECRET = prevSecret;
  });

  test("registerSchema rejects admin role in public registration", () => {
    const { error } = registerSchema.validate({
      fullName: "Test User",
      email: "test@example.com",
      password: "Password123",
      role: "admin",
    });
    expect(error).toBeDefined();
  });

  test("createPropertySchema requires active termsAccepted === true", () => {
    const { error } = createPropertySchema.validate({
      name: "Test PG",
      category: "PG",
      description: "A very nice PG accommodation",
      occupancyCategory: "Boys",
      line1: "123 Main St",
      locality: "Lalpur",
      city: "Ranchi",
      state: "Jharkhand",
      pinCode: "834001",
      roomType: "Single",
      totalBeds: 5,
      availableBeds: 5,
      monthlyRent: 6000,
      termsAccepted: false,
    });
    expect(error).toBeDefined();
  });
});
