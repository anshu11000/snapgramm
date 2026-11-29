import mongoose from "mongoose";
const storySchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  imageUrl: { type: String, required: true },
  caption: { type: String, default: "", maxlength: 180 },
  visibility: { type: String, enum: ["followers", "closeFriends"], default: "followers" },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) }
}, { timestamps: true });
storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export default mongoose.model("Story", storySchema);
