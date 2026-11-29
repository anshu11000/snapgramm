import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 24 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  bio: { type: String, default: "", maxlength: 160 },
  avatar: { type: String, default: "https://i.pravatar.cc/300?img=12" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  closeFriends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  refreshTokenHash: { type: String, select: false }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
