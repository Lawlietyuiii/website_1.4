import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { httpError, wrap } from "../middleware/errorHandler.js";

const ROUNDS = 11;
const EMAIL_RX = /^\S+@\S+\.\S+$/;
// Compared against when the email is unknown, so "no such account" takes as long as "wrong password".
const DUMMY_HASH = bcrypt.hashSync("stockroom-dummy-password", ROUNDS);

// Only plain strings get through, so objects like { "$gt": "" } can't reach the query (NoSQL injection).
const text = (v) => (typeof v === "string" ? v.trim() : "");

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email });
const session = (u) => ({ token: signToken(u), user: publicUser(u) });

// Anyone can sign up for a regular account.
export const register = wrap(async (req, res) => {
  const name = text(req.body.name);
  const email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!name) throw httpError(400, "Name is required");
  if (!EMAIL_RX.test(email)) throw httpError(400, "Enter a valid email address");
  if (password.length < 8) throw httpError(400, "Password must be at least 8 characters");
  // bcrypt only reads the first 72 bytes, so refuse anything longer instead of silently cutting it.
  if (Buffer.byteLength(password) > 72) throw httpError(400, "Password is too long (72 characters max)");

  const passwordHash = await bcrypt.hash(password, ROUNDS);
  try {
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json(session(user));
  } catch (err) {
    if (err.code === 11000) throw httpError(409, "An account with that email already exists");
    throw err;
  }
});

export const login = wrap(async (req, res) => {
  const email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  const user = email ? await User.findOne({ email }).select("+passwordHash") : null;
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) throw httpError(401, "Incorrect email or password");

  res.json(session(user));
});

// Used by the client on page load to confirm a saved token is still valid.
export const me = wrap(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
