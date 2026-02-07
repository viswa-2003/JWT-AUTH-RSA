import express from "express";
import pool from "../db.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { verifyAccessToken } from "../utils/jwtUtils.js";

const router = express.Router();

// PROFILE
router.get("/profile", authenticate, async (req, res) => {
  const user = await pool.query(
    "SELECT id, username, email FROM users WHERE username=$1",
    [req.user.sub]
  );

  res.json({
    id: user.rows[0].id,
    username: user.rows[0].username,
    email: user.rows[0].email,
    roles: ["user"],
  });
});

// VERIFY TOKEN
router.get("/verify-token", (req, res) => {
  const token = req.query.token;

  try {
    const claims = verifyAccessToken(token);
    res.json({ valid: true, claims });
  } catch (err) {
    res.json({ valid: false, reason: err.message });
  }
});

export default router;
