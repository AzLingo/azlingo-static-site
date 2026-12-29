import { randomBytes } from "node:crypto";
import { Readable } from "node:stream";
import { asyncHandler } from "../middleware/error.js";
import { query, withTransaction } from "../config/db.js";
import { createPasswordHash } from "../middleware/reviewerAuth.js";

function generatedPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  return `Review-${Array.from(randomBytes(18), (byte) => alphabet[byte % alphabet.length]).join("")}`;
}

export const listReviewerAccounts = asyncHandler(async (_req, res) => {
  const { rows } = await query(
    `SELECT a.id, a.username, a.display_name, a.is_active, a.created_at, a.last_login_at,
      (SELECT count(*) FROM review_tasks t WHERE t.assigned_to = a.username) AS assigned_total,
      (SELECT count(*) FROM review_tasks t WHERE t.assigned_to = a.username AND t.state = 'pending') AS assigned_pending,
      (SELECT count(DISTINCT v.task_id) FROM review_activity v WHERE v.reviewer_username = a.username AND v.event_type = 'opened') AS opened_count,
      (SELECT count(*) FROM review_activity v WHERE v.reviewer_username = a.username AND v.event_type = 'listened') AS listened_count,
      (SELECT count(*) FROM review_activity v WHERE v.reviewer_username = a.username AND v.event_type = 'verified') AS verified_count,
      (SELECT count(*) FROM review_activity v WHERE v.reviewer_username = a.username AND v.event_type = 'edited') AS edited_count,
      (SELECT count(*) FROM review_activity v WHERE v.reviewer_username = a.username AND v.event_type = 'flagged') AS flagged_count,
      (SELECT count(*) FROM review_activity v WHERE v.reviewer_username = a.username AND v.event_type = 'rejected') AS rejected_count,
      (SELECT max(v.created_at) FROM review_activity v WHERE v.reviewer_username = a.username) AS last_activity_at
     FROM reviewer_accounts a ORDER BY a.created_at DESC`,
  );
  const { rows: totals } = await query(
    `SELECT count(*) FILTER (WHERE state = 'pending') AS pending_total,
      count(*) FILTER (WHERE state = 'pending' AND assigned_to IS NULL) AS available_total,
      count(*) FILTER (WHERE state = 'approved') AS approved_total,
      count(*) FILTER (WHERE state = 'flagged') AS flagged_total,
      count(*) FILTER (WHERE state = 'rejected') AS rejected_total
     FROM review_tasks`,
  );
  res.json({ accounts: rows, totals: totals[0] });
});

export const createReviewerAccount = asyncHandler(async (req, res) => {
  const username = String(req.body?.username ?? "").trim().toLowerCase();
  const displayName = String(req.body?.display_name ?? "").trim();
  if (!/^[a-z0-9._-]{3,40}$/.test(username) || !displayName || displayName.length > 100) {
    res.status(400).json({ error: "Enter a username (3–40 letters, numbers, dot, underscore or hyphen) and a display name." });
    return;
  }
  const temporaryPassword = generatedPassword();
  const passwordHash = await createPasswordHash(temporaryPassword);
  try {
    const { rows } = await query(
      `INSERT INTO reviewer_accounts (username, display_name, password_hash, created_by)
       VALUES ($1, $2, $3, $4) RETURNING id, username, display_name, is_active, created_at`,
      [username, displayName, passwordHash, req.reviewerUsername],
    );
    await query(
      "INSERT INTO audit_log (entity, entity_id, action, actor, details) VALUES ('reviewer_account', $1, 'created', $2, $3::jsonb)",
      [rows[0].id, req.reviewerUsername, JSON.stringify({ username, display_name: displayName })],
    );
    res.status(201).json({ account: rows[0], temporary_password: temporaryPassword });
  } catch (error) {
    if (error.code === "23505") {
      res.status(409).json({ error: "That username already exists." });
      return;
    }
    throw error;
  }
});

export const deactivateReviewerAccount = asyncHandler(async (req, res) => {
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) {
    res.status(400).json({ error: "Invalid reviewer account." });
    return;
  }
  const { rows } = await query("UPDATE reviewer_accounts SET is_active = false WHERE id = $1 RETURNING username", [req.params.id]);
  if (!rows.length) {
    res.status(404).json({ error: "Reviewer account not found." });
    return;
  }
  await query("UPDATE review_tasks SET assigned_to = NULL, assigned_at = NULL, updated_at = now() WHERE assigned_to = $1 AND state = 'pending'", [rows[0].username]);
  await query(
    "INSERT INTO audit_log (entity, entity_id, action, actor, details) VALUES ('reviewer_account', $1, 'deactivated', $2, $3::jsonb)",
    [req.params.id, req.reviewerUsername, JSON.stringify({ username: rows[0].username })],
  );
  res.json({ deactivated: true, username: rows[0].username });
});

export const deleteReviewerAccount = asyncHandler(async (req, res) => {
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) {
    res.status(400).json({ error: "Invalid reviewer account." });
    return;
  }
  const deleted = await withTransaction(async (client) => {
    const { rows } = await client.query(
      "SELECT username, display_name FROM reviewer_accounts WHERE id = $1 FOR UPDATE",
      [req.params.id],
    );
    if (!rows.length) return null;
    const account = rows[0];
    await client.query(
      "UPDATE review_tasks SET assigned_to = NULL, assigned_at = NULL, updated_at = now() WHERE assigned_to = $1 AND state = 'pending'",
      [account.username],
    );
    await client.query(
      "INSERT INTO audit_log (entity, entity_id, action, actor, details) VALUES ('reviewer_account', $1, 'deleted', $2, $3::jsonb)",
      [req.params.id, req.reviewerUsername, JSON.stringify({ username: account.username, display_name: account.display_name })],
    );
    await client.query("DELETE FROM reviewer_accounts WHERE id = $1", [req.params.id]);
    return account;
  });
  if (!deleted) {
    res.status(404).json({ error: "Reviewer account not found." });
    return;
  }
  res.json({ deleted: true, username: deleted.username });
});

export const getReviewerActivity = asyncHandler(async (req, res) => {
  const actor = String(req.query.actor ?? "").trim();
  const action = String(req.query.action ?? "").trim();
  const search = String(req.query.search ?? "").trim();
  const limit = Math.min(Math.max(Number(req.query.limit ?? 200) || 200, 1), 500);

  const where = ["entity = 'transcript'"];
  const params = [];
  if (actor) {
    params.push(actor);
    where.push(`actor = $${params.length}`);
  }
  if (action) {
    params.push(action);
    where.push(`action = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    where.push(`entity_id ILIKE $${params.length}`);
  }
  params.push(limit);

  const { rows: activity } = await query(
    `SELECT id, entity_id AS voice_id, action, actor, details, created_at
     FROM audit_log
     WHERE ${where.join(" AND ")}
     ORDER BY created_at DESC
     LIMIT $${params.length}`,
    params,
  );

  const { rows: stats } = await query(
    `SELECT actor,
       count(*) FILTER (WHERE action = 'approve') AS approved_count,
       count(*) FILTER (WHERE action = 'edit') AS edited_count,
       count(*) FILTER (WHERE action = 'flag') AS flagged_count,
       count(*) FILTER (WHERE action = 'reject') AS rejected_count,
       count(*) AS total_actions,
       max(created_at) AS last_active_at
     FROM audit_log
     WHERE entity = 'transcript'
     GROUP BY actor
     ORDER BY total_actions DESC`,
  );

  res.json({ activity, stats });
});


export const uploadReviewDataset = asyncHandler(async (req, res) => {
  const gender = ["female", "male", "unknown"].includes(req.query.gender)
    ? req.query.gender
    : "female";
  const overwrite = req.query.overwrite === "true" ? "true" : "false";
  const baseUrl = (process.env.AZLINGO_ENGINE_URL || process.env.ML_ENGINE_URL || "http://127.0.0.1:5001").trim().replace(/\/$/, "");
  const mlUrl = `${baseUrl}/youtube/transcripts/stage-zip?gender=${gender}&overwrite=${overwrite}`;

  let upstream;
  try {
    upstream = await fetch(mlUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/zip",
        "X-Admin-Secret": process.env.ADMIN_API_SECRET || "",
      },
      body: req,
      duplex: "half",
    });
  } catch {
    return res.status(502).json({ detail: "Speech engine is unavailable." });
  }

  const data = await upstream.json().catch(() => ({ detail: "Upstream error" }));
  return res.status(upstream.status).json(data);
});

export const exportVerifiedDataset = asyncHandler(async (_req, res) => {
  const baseUrl = (process.env.AZLINGO_ENGINE_URL || process.env.ML_ENGINE_URL || "http://127.0.0.1:5001").trim().replace(/\/$/, "");
  let upstream;
  try {
    upstream = await fetch(`${baseUrl}/youtube/transcripts/export-verified-zip`, {
      headers: { "X-Admin-Secret": process.env.ADMIN_API_SECRET || "" },
    });
  } catch {
    return res.status(502).json({ detail: "Speech engine is unavailable." });
  }
  if (!upstream.ok || !upstream.body) {
    const data = await upstream.json().catch(() => ({ detail: "No verified clips available" }));
    return res.status(upstream.status).json(data);
  }
  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", 'attachment; filename="az_verified_dataset.zip"');
  res.setHeader("Cache-Control", "private, no-store");
  Readable.fromWeb(upstream.body).pipe(res);
});