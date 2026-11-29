import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/User.js";
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.startsWith("ChangeThis")) {
  console.error("Set ADMIN_EMAIL and a new ADMIN_PASSWORD in .env before running this script.");
  process.exit(1);
}
const username = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 24);
const existing = await User.findOne({ email });
if (existing) {
  existing.role = "admin";
  await existing.save();
  console.log(`Promoted ${email} to admin`);
} else {
  await User.create({ name: process.env.ADMIN_NAME || "Snapgram Admin", username, email, password: await bcrypt.hash(password, 12), role: "admin" });
  console.log(`Admin created: ${email}`);
}
await mongoose.disconnect();
