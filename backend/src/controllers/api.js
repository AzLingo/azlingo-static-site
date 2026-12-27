import { query } from "../config/db.js";
import { asyncHandler } from "../middleware/error.js";
import {
  validate,
  contactSchema,
  demoSchema,
  newsletterSchema,
} from "../middleware/validate.js";

/** POST /api/contact — store a contact form submission. */
export const createContact = asyncHandler(async (req, res) => {
  const data = validate(contactSchema, req.body);

  const { rows } = await query(
    `INSERT INTO contact_messages (name, email, company, subject, message, locale, ip, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7::inet, $8)
     RETURNING id, name, email, subject, locale, status, created_at`,
    [
      data.name,
      data.email,
      data.company ?? null,
      data.subject ?? null,
      data.message,
      data.locale,
      req.ip,
      req.get("user-agent") ?? null,
    ],
  );

  res.status(201).json({
    ok: true,
    message: "Your message has been received. We will get back to you soon.",
    data: rows[0],
  });
});

/** GET /api/contact — list submissions (newest first). Admin/debug use. */
export const listContacts = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 50), 200);
  const { rows } = await query(
    `SELECT id, name, email, company, subject, message, locale, status, created_at
     FROM contact_messages
     ORDER BY created_at DESC
     LIMIT $1`,
    [limit],
  );
  res.json({ ok: true, data: rows, count: rows.length });
});

/** POST /api/demo — store a demo / talk-to-sales lead. */
export const createDemoRequest = asyncHandler(async (req, res) => {
  const data = validate(demoSchema, req.body);

  const { rows } = await query(
    `INSERT INTO demo_requests (name, email, company, phone, plan, message, locale, ip)
     VALUES ($1, $2, $3, NULLIF($4, ''), $5, $6, $7, $8::inet)
     RETURNING id, name, email, company, plan, locale, status, created_at`,
    [
      data.name,
      data.email,
      data.company ?? null,
      data.phone ?? "",
      data.plan ?? null,
      data.message ?? null,
      data.locale,
      req.ip,
    ],
  );

  res.status(201).json({
    ok: true,
    message: "Demo request received. Our team will contact you shortly.",
    data: rows[0],
  });
});

/** GET /api/demo — list demo leads (newest first). */
export const listDemoRequests = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 50), 200);
  const { rows } = await query(
    `SELECT id, name, email, company, phone, plan, message, locale, status, created_at
     FROM demo_requests
     ORDER BY created_at DESC
     LIMIT $1`,
    [limit],
  );
  res.json({ ok: true, data: rows, count: rows.length });
});

/** POST /api/newsletter — subscribe. */
export const subscribe = asyncHandler(async (req, res) => {
  const data = validate(newsletterSchema, req.body);

  const { rows } = await query(
    `INSERT INTO newsletter_subs (email, locale)
     VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET locale = EXCLUDED.locale
     RETURNING id, email, locale, created_at`,
    [data.email, data.locale],
  );

  res.status(201).json({ ok: true, data: rows[0] });
});

/** GET /api/health — liveness + database reachability. */
export const health = asyncHandler(async (req, res) => {
  let db = "ok";
  try {
    await query("SELECT 1");
  } catch {
    db = "unavailable";
  }
  res.status(db === "ok" ? 200 : 503).json({
    ok: db === "ok",
    service: "azlingo-backend",
    db,
    uptime: Math.round(process.uptime()),
    time: new Date().toISOString(),
  });
});
