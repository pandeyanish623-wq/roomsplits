const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "RoomSplits API",
    version: "1.0.0",
    description:
      "REST API for RoomSplits PG & Hostel discovery, Owner KYC, ₹9 visit requests, and bookings.",
  },
  servers: [{ url: "http://localhost:5000", description: "Local Development" }],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "token",
      },
    },
  },
  paths: {
    "/api/health": {
      get: {
        summary: "Health check",
        responses: { 200: { description: "API and DB status" } },
      },
    },
    "/api/auth/register": {
      post: {
        summary: "Register Tenant or Owner and send 5-min Email OTP",
        responses: { 201: { description: "Registered, OTP sent" }, 400: { description: "Validation error" } },
      },
    },
    "/api/auth/verify-otp": {
      post: {
        summary: "Verify 6-digit Email OTP",
        responses: { 200: { description: "Email verified & JWT cookie set" } },
      },
    },
    "/api/auth/login": {
      post: {
        summary: "Login with email and password",
        responses: { 200: { description: "Login successful" }, 401: { description: "Invalid credentials" } },
      },
    },
    "/api/properties": {
      get: {
        summary: "Public browse & filter Verified + Published properties",
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "category", in: "query", schema: { type: "string", enum: ["PG", "Hostel"] } },
          { name: "lat", in: "query", schema: { type: "number" } },
          { name: "lng", in: "query", schema: { type: "number" } },
        ],
        responses: { 200: { description: "Paginated public properties" } },
      },
    },
    "/api/properties/{id}": {
      get: {
        summary: "Get public property details and active rooms",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Property details" }, 404: { description: "Not found" } },
      },
    },
    "/api/owner/terms": {
      get: {
        summary: "Get exact 15-section RoomSplits Owner Terms & Conditions",
        responses: { 200: { description: "Owner terms" } },
      },
    },
    "/api/owner/kyc": {
      post: {
        summary: "Submit Owner KYC (PAN masked, Aadhaar last 4, profile photo)",
        security: [{ cookieAuth: [] }],
        responses: { 201: { description: "KYC submitted" } },
      },
    },
    "/api/owner/properties": {
      post: {
        summary: "Submit property + ownership docs + active T&C acceptance (requires KYC)",
        security: [{ cookieAuth: [] }],
        responses: { 201: { description: "Property submitted for Admin review" } },
      },
    },
    "/api/admin/stats": {
      get: {
        summary: "Admin governance overview stats",
        security: [{ cookieAuth: [] }],
        responses: { 200: { description: "Dashboard counts" } },
      },
    },
    "/api/visits": {
      post: {
        summary: "Create visit request and ₹9 Cashfree order",
        security: [{ cookieAuth: [] }],
        responses: { 201: { description: "Order created" } },
      },
    },
    "/api/bookings": {
      post: {
        summary: "Submit booking request for a room",
        security: [{ cookieAuth: [] }],
        responses: { 201: { description: "Booking request submitted" } },
      },
    },
    "/api/payments/webhook": {
      post: {
        summary: "Cashfree signed webhook endpoint (raw body HMAC-SHA256)",
        responses: { 200: { description: "Processed" }, 401: { description: "Invalid signature" } },
      },
    },
    "/api/notifications/my": {
      get: {
        summary: "Get current user's in-app notifications",
        security: [{ cookieAuth: [] }],
        responses: { 200: { description: "Notifications & unreadCount" } },
      },
    },
  },
};

module.exports = swaggerSpec;
