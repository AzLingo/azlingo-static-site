import { createHmac, createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { query } from "../config/db.js";

const COOKIE_NAME = "azlingo_review_session";
const SESSION_SECONDS = 8 * 60 * 60;
const scrypt = promisify(scryptCallback);

function signature(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function readCookie(req) {
  const raw = req.headers.cookie ?? "";
  const pair = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!pair) return "";
  try { return decodeURIComponent(pair.slice(COOKIE_NAME.length + 1)); } catch { return ""; }
}

export function createReviewerSession(username, role = "reviewer") {
  const secret = process.env.REVIEW_SESSION_SECRET ?? "";
  if (secret.length < 32) throw new Error("Reviewer session secret is not configured.");
  const payload = Buffer.from(JSON.stringify({ username, role, exp: Date.now() + SESSION_SECONDS * 1000 })).toString("base64url");
  return `${payload}.${signature(payload, secret)}`;
}

export function reviewerSessionCookie(token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/api/review; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Lax${secure}`;
}

export function clearedReviewerSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/api/review; Max-Age=0; HttpOnly; SameSite=Lax${secure}`;
}

export function currentReviewer(req) {
  const token = readCookie(req);
  const secret = process.env.REVIEW_SESSION_SECRET ?? "";
  if (!token || secret.length < 32) return null;
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra) return null;
  const expected = signature(payload, secret);
  const suppliedBytes = Buffer.from(supplied);
  const expectedBytes = Buffer.from(expected);
  if (suppliedBytes.length !== expectedBytes.length || !timingSafeEqual(suppliedBytes, expectedBytes)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return decoded.username && ["admin", "reviewer"].includes(decoded.role) && Number.isFinite(decoded.exp) && decoded.exp > Date.now()
      ? { username: decoded.username, role: decoded.role }
      : null;
  } catch {
    return null;
  }
}

export function credentialsMatch(username, password) {
  const wantedUser = process.env.REVIEWER_USERNAME ?? "";
  const wantedPassword = process.env.REVIEWER_PASSWORD ?? "";
  if (!wantedUser || !wantedPassword) return false;
  const digest = (value) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(username), digest(wantedUser)) && timingSafeEqual(digest(password), digest(wantedPassword));
}

export async function createPasswordHash(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${Buffer.from(derived).toString("hex")}`;
}

async function storedPasswordMatches(password, encoded) {
  const [salt, hash, extra] = String(encoded ?? "").split(":");
  if (!salt || !hash || extra || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) return false;
  const derived = Buffer.from(await scrypt(password, salt, 64));
  const expected = Buffer.from(hash, "hex");
  return timingSafeEqual(derived, expected);
}

export async function authenticateReviewer(username, password) {
  if (credentialsMatch(username, password)) return { username, role: "admin" };
  const { rows } = await query(
    "SELECT username, password_hash, is_active FROM reviewer_accounts WHERE username = lower($1) LIMIT 1",
    [username],
  );
  const account = rows[0];
  if (!account?.is_active || !(await storedPasswordMatches(password, account.password_hash))) return null;
  await query("UPDATE reviewer_accounts SET last_login_at = now() WHERE username = $1", [account.username]);
  return { username: account.username, role: "reviewer" };
}

export async function requireReviewer(req, res, next) {
  const session = currentReviewer(req);
  if (!session) return res.status(401).json({ error: "Sign in to access transcript review." });
  if (session.role === "reviewer") {
    try {
      const { rows } = await query(
        "SELECT is_active FROM reviewer_accounts WHERE username = $1 LIMIT 1",
        [session.username],
      );
      if (!rows[0]?.is_active) {
        res.setHeader("Set-Cookie", clearedReviewerSessionCookie());
        return res.status(401).json({ error: "Your reviewer account has been deactivated." });
      }
    } catch (err) {
      return next(err);
    }
  }
  req.reviewerUsername = session.username;
  req.reviewerRole = session.role;
  next();
}

export function requireReviewAdmin(req, res, next) {
  if (req.reviewerRole !== "admin") return res.status(403).json({ error: "Administrator access is required." });
  next();
}
