import jwt from "jsonwebtoken";
import crypto from "crypto";

export function createAccessToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_TTL || "15m"
  });
}
export function createRefreshToken(user) {
  const days = Number(process.env.REFRESH_TOKEN_DAYS || 7);
  return jwt.sign({ id: user._id, type: "refresh" }, process.env.JWT_REFRESH_SECRET, { expiresIn: `${days}d` });
}
export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
export function setRefreshCookie(res, token) {
  const days = Number(process.env.REFRESH_TOKEN_DAYS || 7);
  res.cookie("snapgram_refresh", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", maxAge: days * 24 * 60 * 60 * 1000, path: "/api/auth"
  });
}
export function clearRefreshCookie(res) {
  res.clearCookie("snapgram_refresh", { httpOnly: true, sameSite: "lax", path: "/api/auth" });
}
