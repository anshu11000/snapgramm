import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { createAccessToken, createRefreshToken, hashToken, setRefreshCookie, clearRefreshCookie } from "../utils/tokens.js";

const safeUser = (u) => ({ _id: u._id, name: u.name, username: u.username, email: u.email, bio: u.bio, avatar: u.avatar, role: u.role });

export async function register(req, res) {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password) return res.status(400).json({ message: "Please complete all required fields" });
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
  const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_.]/g, "");
  if (cleanUsername.length < 3) return res.status(400).json({ message: "Username must contain at least 3 valid characters" });
  if (await User.findOne({ $or: [{ email: email.toLowerCase() }, { username: cleanUsername }] })) {
    return res.status(409).json({ message: "Email or username is already registered" });
  }
  const user = await User.create({ name, username: cleanUsername, email: email.toLowerCase(), password: await bcrypt.hash(password, 12) });
  const refresh = createRefreshToken(user);
  user.refreshTokenHash = hashToken(refresh);
  await user.save();
  setRefreshCookie(res, refresh);
  res.status(201).json({ user: safeUser(user), accessToken: createAccessToken(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password +refreshTokenHash");
  if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Invalid email or password" });
  const refresh = createRefreshToken(user);
  user.refreshTokenHash = hashToken(refresh);
  await user.save();
  setRefreshCookie(res, refresh);
  res.json({ user: safeUser(user), accessToken: createAccessToken(user) });
}

export async function refresh(req, res) {
  try {
    const token = req.cookies.snapgram_refresh;
    if (!token) return res.status(401).json({ message: "Please sign in again" });
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id).select("+refreshTokenHash");
    if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) throw new Error("Invalid refresh token");
    const nextRefresh = createRefreshToken(user);
    user.refreshTokenHash = hashToken(nextRefresh);
    await user.save();
    setRefreshCookie(res, nextRefresh);
    res.json({ accessToken: createAccessToken(user), user: safeUser(user) });
  } catch {
    clearRefreshCookie(res);
    res.status(401).json({ message: "Session expired. Please sign in again" });
  }
}

export async function logout(req, res) {
  const token = req.cookies.snapgram_refresh;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      await User.findByIdAndUpdate(payload.id, { $unset: { refreshTokenHash: 1 } });
    } catch {}
  }
  clearRefreshCookie(res);
  res.json({ message: "Logged out successfully" });
}

export async function me(req, res) {
  res.json({ user: safeUser(req.user) });
}
