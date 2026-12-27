import { query } from "../config/db.js";
import { asyncHandler } from "../middleware/error.js";
import {
  validate,
  contactSchema,
  demoSchema,
  newsletterSchema,
  speechTtsSchema,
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

/** POST /api/speech/tts — server-side proxy to the private speech engine. */
export const synthesizeDemo = asyncHandler(async (req, res) => {
  const data = validate(speechTtsSchema, req.body);
  const baseUrl = (process.env.AZLINGO_ENGINE_URL ?? "").trim().replace(/\/$/, "");
  const apiKey = (process.env.AZLINGO_ENGINE_API_KEY ?? "").trim();
  if (!baseUrl || !apiKey) {
    res.status(503).json({ error: "Speech demo is not configured yet." });
    return;
  }

  let upstream;
  try {
    upstream = await fetch(`${baseUrl}/tts`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify({ text: data.text, profile_key: data.profile_key }),
      signal: AbortSignal.timeout(90_000),
    });
  } catch {
    res.status(502).json({ error: "Speech engine is currently unavailable." });
    return;
  }

  if (!upstream.ok) {
    res.status(upstream.status === 429 ? 429 : 502).json({
      error: upstream.status === 429 ? "Speech demo limit reached." : "Speech engine could not process this request.",
    });
    return;
  }
  const result = await upstream.json();
  if (!result.audio_base64) {
    res.status(502).json({ error: "Speech engine returned no audio." });
    return;
  }
  res.json({ audio_base64: result.audio_base64, mime: result.mime ?? "audio/wav", engine: result.engine });
});
