import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Follow from "../models/Follow.js";

const populatePost = (query) => query.populate("author", "name username avatar").populate({ path: "likes", select: "username" });

export async function feed(req, res) {
  const following = await Follow.find({ follower: req.user._id }).distinct("following");
  following.push(req.user._id);
  const posts = await populatePost(Post.find({ author: { $in: following } }).sort({ createdAt: -1 }).limit(60));
  res.json(posts);
}

export async function explore(req, res) {
  const posts = await populatePost(Post.aggregate ? Post.find().sort({ likes: -1, createdAt: -1 }).limit(60) : Post.find());
  res.json(posts);
}

export async function createPost(req, res) {
  const { imageUrl, caption } = req.body;
  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) return res.status(400).json({ message: "Enter a valid image URL beginning with http or https" });
  const post = await Post.create({ author: req.user._id, imageUrl, caption: String(caption || "").slice(0, 500) });
  await post.populate("author", "name username avatar");
  res.status(201).json(post);
}

export async function toggleLike(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const liked = post.likes.some(id => String(id) === String(req.user._id));
  if (liked) post.likes.pull(req.user._id); else post.likes.addToSet(req.user._id);
  await post.save();
  res.json({ liked: !liked, likesCount: post.likes.length });
}

export async function toggleSave(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const saved = post.savedBy.some(id => String(id) === String(req.user._id));
  if (saved) post.savedBy.pull(req.user._id); else post.savedBy.addToSet(req.user._id);
  await post.save();
  res.json({ saved: !saved });
}

export async function deletePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (String(post.author) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed" });
  await Promise.all([post.deleteOne(), Comment.deleteMany({ post: post._id })]);
  res.json({ message: "Post deleted" });
}

export async function addComment(req, res) {
  const text = String(req.body.text || "").trim();
  if (!text) return res.status(400).json({ message: "Comment cannot be empty" });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const comment = await Comment.create({ post: post._id, author: req.user._id, text });
  await comment.populate("author", "name username avatar");
  res.status(201).json(comment);
}

export async function getComments(req, res) {
  const comments = await Comment.find({ post: req.params.id }).sort({ createdAt: 1 }).populate("author", "name username avatar");
  res.json(comments);
}
