import pool from "../db.js";

export async function saveRefreshToken(userId, token, expiresAt) {
  await pool.query(
    "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)",
    [userId, token, expiresAt]
  );
}

export async function findRefreshToken(token) {
  const res = await pool.query(
    "SELECT * FROM refresh_tokens WHERE token=$1",
    [token]
  );
  return res.rows[0];
}

export async function deleteRefreshToken(token) {
  await pool.query("DELETE FROM refresh_tokens WHERE token=$1", [token]);
}
