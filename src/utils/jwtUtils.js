import jwt from "jsonwebtoken";
import fs from "fs";

const privateKey = fs.readFileSync(process.env.JWT_PRIVATE_KEY_PATH);
const publicKey = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH);

export function generateAccessToken(username, roles = ["user"]) {
  const now = Math.floor(Date.now() / 1000);

  return jwt.sign(
    {
      iss: "jwt-auth-service",
      sub: username,
      iat: now,
      exp: now + 900,
      roles,
    },
    privateKey,
    { algorithm: "RS256" }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, publicKey, { algorithms: ["RS256"] });
}
