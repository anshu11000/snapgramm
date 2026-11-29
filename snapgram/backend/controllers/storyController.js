import Story from "../models/Story.js";
import Follow from "../models/Follow.js";

export async function createStory(req, res) {
  const { imageUrl, caption, visibility } = req.body;
  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) return res.status(400).json({ message: "Enter a valid image URL" });
  if (visibility === "closeFriends" && !req.user.closeFriends.length) return res.status(400).json({ message: "Add people to Close Friends first" });
  const story = await Story.create({ author: req.user._id, imageUrl, caption: String(caption || "").slice(0, 180), visibility: visibility === "closeFriends" ? "closeFriends" : "followers" });
  await story.populate("author", "name username avatar");
  res.status(201).json(story);
}

export async function storyFeed(req, res) {
  const following = await Follow.find({ follower: req.user._id }).distinct("following");
  const authors = [...following, req.user._id];
  const stories = await Story.find({ author: { $in: authors }, expiresAt: { $gt: new Date() } })
    .populate("author", "name username avatar").sort({ createdAt: 1 });
  const visible = stories.filter(story => story.visibility !== "closeFriends" ||
    String(story.author._id) === String(req.user._id) ||
    story.author.closeFriends?.some(id => String(id) === String(req.user._id)));
  // Fetch owners' close-friends lists only for private-story authorization.
  const StoryOwner = (await import("../models/User.js")).default;
  const ownerIds = [...new Set(stories.filter(s => s.visibility === "closeFriends").map(s => String(s.author._id)))];
  const owners = await StoryOwner.find({ _id: { $in: ownerIds } }).select("closeFriends");
  const allowed = new Set(owners.filter(o => o.closeFriends.some(id => String(id) === String(req.user._id))).map(o => String(o._id)));
  res.json(visible.filter(s => s.visibility !== "closeFriends" || String(s.author._id) === String(req.user._id) || allowed.has(String(s.author._id))));
}

export async function deleteStory(req, res) {
  const story = await Story.findById(req.params.id);
  if (!story) return res.status(404).json({ message: "Story not found" });
  if (String(story.author) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });
  await story.deleteOne();
  res.json({ message: "Story deleted" });
}
