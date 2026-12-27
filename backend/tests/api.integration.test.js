process.env.NODE_ENV = "test";
require("dotenv").config();
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const connectDB = require("../src/config/db");

describe("RoomSplits API Integration Tests", () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  test("GET /api/health returns 200 and connected database", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe("connected");
  });

  test("GET /api/owner/terms returns 15 sections", async () => {
    const res = await request(app).get("/api/owner/terms");
    expect(res.statusCode).toBe(200);
    expect(res.body.data.version).toBe("2026-12-10");
    expect(res.body.data.sections).toHaveLength(15);
  });

  test("GET /api/properties returns 200 with pagination", async () => {
    const res = await request(app).get("/api/properties?category=PG");
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.properties)).toBe(true);
  });

  test("Protected routes reject unauthenticated requests with 401", async () => {
    const [adminRes, visitRes, bookRes, notifRes] = await Promise.all([
      request(app).get("/api/admin/stats"),
      request(app).get("/api/visits/my"),
      request(app).get("/api/bookings/my"),
      request(app).get("/api/notifications/my"),
    ]);

    expect(adminRes.statusCode).toBe(401);
    expect(visitRes.statusCode).toBe(401);
    expect(bookRes.statusCode).toBe(401);
    expect(notifRes.statusCode).toBe(401);
  });

  test("POST /api/payments/webhook rejects unsigned payload with 401", async () => {
    const res = await request(app)
      .post("/api/payments/webhook")
      .send({ type: "PAYMENT_SUCCESS_WEBHOOK" });

    expect(res.statusCode).toBe(401);
  });

  test("POST /api/auth/register rejects invalid payload with 400", async () => {
    const res = await request(app).post("/api/auth/register").send({
      fullName: "A",
      email: "not-an-email",
      password: "123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
