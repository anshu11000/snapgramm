import User from "../models/User.js";
import Post from "../models/Post.js";
import Story from "../models/Story.js";
import Comment from "../models/Comment.js";
import Follow from "../models/Follow.js";

export async function stats(req, res) {
  const [users, posts, stories, comments, follows] = await Promise.all([
    User.countDocuments(), Post.countDocuments(), Story.countDocuments(), Comment.countDocuments(), Follow.countDocuments()
  ]);
  res.json({ users, posts, stories, comments, follows });
}
export async function listUsers(req, res) {
  const users = await User.find().select("name username email role createdAt").sort({ createdAt: -1 }).limit(200);
  res.json(users);
}
export async function listPosts(req, res) {
  const posts = await Post.find().populate("author", "username name").sort({ createdAt: -1 }).limit(200);
  res.json(posts);
}
export async function removeUser(req, res) {
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: "You cannot delete your own admin account" });
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  await Promise.all([Post.deleteMany({ author: user._id }), Story.deleteMany({ author: user._id }), Comment.deleteMany({ author: user._id }), Follow.deleteMany({ $or: [{ follower: user._id }, { following: user._id }] })]);
  res.json({ message: "User and related content removed" });
}
