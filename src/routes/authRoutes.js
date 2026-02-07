import express from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { createUser, findByUsername, findById } from "../models/userModel.js";
import { saveRefreshToken, findRefreshToken, deleteRefreshToken } from "../models/refreshTokenModel.js";
import { generateAccessToken } from "../utils/jwtUtils.js";
import { loginLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

/* ================= REGISTER ================= */

router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: "invalid_input" });
  }

  if (!/(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}/.test(password)) {
    return res.status(400).json({ error: "weak_password" });
  }

  const existing = await findByUsername(username);
  if (existing) return res.status(409).json({ error: "user_exists" });

  const hash = await bcrypt.hash(password, 10);
  const user = await createUser(username, email, hash);

  res.status(201).json({
    id: user.id,
    username: user.username,
    message: "User registered successfully",
  });
});

/* ================= LOGIN ================= */

router.post("/login", loginLimiter, async (req, res) => {
  const { username, password } = req.body;
  const user = await findByUsername(username);

  if (!user) return res.status(401).json({ error: "invalid_credentials" });

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return res.status(401).json({ error: "invalid_credentials" });

  const accessToken = generateAccessToken(username);

  const refreshToken = crypto.randomBytes(64).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await saveRefreshToken(user.id, refreshToken, expiresAt);

  res.json({
    token_type: "Bearer",
    access_token: accessToken,
    expires_in: 900,
    refresh_token: refreshToken,
  });
});

/* ================= REFRESH (FIXED) ================= */

router.post("/refresh", async (req, res) => {
  const { refresh_token } = req.body;

  if (!refresh_token) {
    return res.status(401).json({ error: "invalid_request" });
  }

  // 1️⃣ Find refresh token in DB
  const record = await findRefreshToken(refresh_token);

  if (!record) {
    return res.status(401).json({ error: "invalid_refresh_token" });
  }

  // 2️⃣ Check expiry
  if (new Date(record.expires_at) < new Date()) {
    await deleteRefreshToken(refresh_token);
    return res.status(401).json({ error: "token_expired" });
  }

  // 3️⃣ CRITICAL FIX — fetch user by ID (NOT username)
  const user = await findById(record.user_id);

  if (!user) {
    return res.status(401).json({ error: "invalid_user" });
  }

  // 4️⃣ Generate new access token
  const newAccessToken = generateAccessToken(user.username);

  res.json({
    token_type: "Bearer",
    access_token: newAccessToken,
    expires_in: 900,
  });
});

/* ================= LOGOUT (REQUIRED BY TASK) ================= */

router.post("/logout", async (req, res) => {
  const { refresh_token } = req.body;

  if (!refresh_token) {
    return res.status(401).json({ error: "invalid_request" });
  }

  await deleteRefreshToken(refresh_token);

  return res.status(204).send();   // IMPORTANT: empty response
});

export default router;
