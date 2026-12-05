import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { httpError, wrap } from "./errorHandler.js";

let cachedSecret;
const EXAMPLE_SECRET = "change-me-to-a-long-random-string"; // value in .env.example, never accept it

// Read lazily so server/.env is already loaded. Call it once at startup to fail fast.
export function getJwtSecret() {
  if (cachedSecret) return cachedSecret;
  const fromEnv = process.env.JWT_SECRET;
  if (fromEnv && fromEnv.length >= 16 && fromEnv !== EXAMPLE_SECRET) {
    cachedSecret = fromEnv;
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set (16+ characters) when NODE_ENV=production");
  } else {
    console.warn(
      "JWT_SECRET is not set in server/.env. Using a temporary secret, so everyone is logged out whenever the server restarts."
    );
    cachedSecret = crypto.randomBytes(32).toString("hex");
  }
  return cachedSecret;
}

export const signToken = (user) =>
  jwt.sign({ sub: String(user._id) }, getJwtSecret(), { algorithm: "HS256", expiresIn: "7d" });

// Guards every route registered after it. Expects `Authorization: Bearer <token>`.
export const requireAuth = wrap(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw httpError(401, "Please log in to continue");

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
  } catch {
    throw httpError(401, "Your session has expired. Please log in again.");
  }

  const user = await User.findById(payload.sub);
  if (!user) throw httpError(401, "That account no longer exists");
  req.user = user;
  next();
});
