require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { User } = require("../models");
const { ROLES } = require("../constants/roles");

/**
 * Controlled Admin provisioning script (PRD 3.3).
 * Usage: node src/scripts/seedAdmin.js
 */
const seedAdmin = async () => {
  try {
    await connectDB();

    const email = (process.env.ADMIN_EMAIL || "admin@roomsplits.in").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "Admin@12345";
    const fullName = process.env.ADMIN_NAME || "RoomSplits Admin";

    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Admin account already exists: ${email}`);
      await mongoose.disconnect();
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      fullName,
      email,
      passwordHash,
      role: ROLES.ADMIN,
      isEmailVerified: true,
    });

    console.log(`Admin account provisioned: ${email}`);
    await mongoose.disconnect();
  } catch (error) {
    console.error("Failed to seed admin:", error);
    process.exit(1);
  }
};

seedAdmin();
