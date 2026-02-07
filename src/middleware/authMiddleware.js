import { verifyAccessToken } from "../utils/jwtUtils.js";

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "no_token", message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "token_expired",
        message: "Access token has expired.",
      });
    }
    return res.status(401).json({ error: "invalid_token", message: "Invalid token" });
  }
}
