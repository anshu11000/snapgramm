import User from "../models/User.js";
import Post from "../models/Post.js";
import Follow from "../models/Follow.js";

export async function searchUsers(req, res) {
  const q = String(req.query.q || "").trim();
  const users = await User.find(q ? { $or: [{ username: new RegExp(q, "i") }, { name: new RegExp(q, "i") }] } : {})
    .select("name username avatar bio").limit(20);
  res.json(users.filter(u => String(u._id) !== String(req.user._id)));
}

export async function getProfile(req, res) {
  const user = await User.findOne({ username: req.params.username }).select("name username avatar bio role createdAt");
  if (!user) return res.status(404).json({ message: "User not found" });
  const [posts, followers, following, isFollowing] = await Promise.all([
    Post.find({ author: user._id }).sort({ createdAt: -1 }).populate("author", "username avatar"),
    Follow.countDocuments({ following: user._id }),
    Follow.countDocuments({ follower: user._id }),
    Follow.exists({ follower: req.user._id, following: user._id })
  ]);
  res.json({ user, posts, stats: { posts: posts.length, followers, following }, isFollowing: Boolean(isFollowing), isMe: String(user._id) === String(req.user._id) });
}

export async function updateProfile(req, res) {
  const { name, bio, avatar } = req.body;
  req.user.name = String(name ?? req.user.name).slice(0, 60);
  req.user.bio = String(bio ?? req.user.bio).slice(0, 160);
  if (avatar) req.user.avatar = String(avatar).slice(0, 500);
  await req.user.save();
  res.json({ user: { _id: req.user._id, name: req.user.name, username: req.user.username, email: req.user.email, bio: req.user.bio, avatar: req.user.avatar, role: req.user.role } });
}

export async function toggleFollow(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "User not found" });
  if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: "You cannot follow yourself" });
  const existing = await Follow.findOne({ follower: req.user._id, following: target._id });
  if (existing) { await existing.deleteOne(); return res.json({ following: false }); }
  await Follow.create({ follower: req.user._id, following: target._id });
  res.json({ following: true });
}

export async function getSavedPosts(req, res) {
  const posts = await Post.find({ savedBy: req.user._id }).sort({ createdAt: -1 }).populate("author", "name username avatar");
  res.json(posts);
}

export async function toggleCloseFriend(req, res) {
  const target = await User.findById(req.params.id);
  if (!target || String(target._id) === String(req.user._id)) return res.status(404).json({ message: "User not found" });
  const follows = await Follow.exists({ follower: req.user._id, following: target._id });
  if (!follows) return res.status(400).json({ message: "Follow this person before adding them to Close Friends" });
  const exists = req.user.closeFriends.some(id => String(id) === String(target._id));
  if (exists) req.user.closeFriends.pull(target._id); else req.user.closeFriends.addToSet(target._id);
  await req.user.save();
  res.json({ closeFriend: !exists });
}

export async function getCloseFriends(req, res) {
  await req.user.populate("closeFriends", "name username avatar");
  res.json(req.user.closeFriends);
}
