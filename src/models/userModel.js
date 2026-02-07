import pool from "../db.js";

export async function createUser(username, email, hash) {
  const res = await pool.query(
    "INSERT INTO users (username, email, password_hash) VALUES ($1,$2,$3) RETURNING id, username",
    [username, email, hash]
  );
  return res.rows[0];
}

export async function findByUsername(username) {
  const res = await pool.query(
    "SELECT * FROM users WHERE username=$1",
    [username]
  );
  return res.rows[0];
}

// ✅ REQUIRED FOR REFRESH ENDPOINT
export async function findById(id) {
  const res = await pool.query(
    "SELECT * FROM users WHERE id = $1",
    [id]
  );
  return res.rows[0];
}
