import { asyncHandler } from "../middleware/error.js";
import { query } from "../config/db.js";
import { randomBytes } from "node:crypto";
import {
  authenticateReviewer,
  clearedReviewerSessionCookie,
  createPasswordHash,
  createReviewerSession,
  currentReviewer,
  reviewerSessionCookie,
} from "../middleware/reviewerAuth.js";

function engineConfig() {
  const baseUrl = (process.env.AZLINGO_ENGINE_URL ?? "").trim().replace(/\/$/, "");
  const adminSecret = (process.env.ADMIN_API_SECRET ?? "").trim();
  if (!baseUrl || !adminSecret) throw Object.assign(new Error("Review service is not configured."), { status: 503 });
  return { baseUrl, adminSecret };
}

async function engineFetch(path, options = {}) {
  const { baseUrl, adminSecret } = engineConfig();
  return fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "x-admin-secret": adminSecret, ...(options.headers ?? {}) },
    signal: AbortSignal.timeout(90_000),
  });
}

async function writeAudit(actor, action, item, details = {}) {
  try {
    await query(
      "INSERT INTO audit_log (entity, entity_id, action, actor, details) VALUES ($1, $2, $3, $4, $5::jsonb)",
      ["transcript", `${item.video_id}:${item.path}`, action, actor, JSON.stringify(details)],
    );
  } catch (error) {
    console.error("[review] audit write failed:", error);
  }
}

export const loginReviewer = asyncHandler(async (req, res) => {
  const username = String(req.body?.username ?? "").trim();
  const password = String(req.body?.password ?? "");
  if (username.length > 120 || password.length > 500) {
    res.status(401).json({ error: "Username or password is incorrect." });
    return;
  }
  let reviewer;
  try { reviewer = await authenticateReviewer(username, password); }
  catch { res.status(503).json({ error: "Reviewer accounts are not ready. Contact the administrator." }); return; }
  if (!reviewer) {
    res.status(401).json({ error: "Username or password is incorrect." });
    return;
  }
  try {
    res.setHeader("Set-Cookie", reviewerSessionCookie(createReviewerSession(reviewer.username, reviewer.role)));
  } catch {
    res.status(503).json({ error: "Reviewer sign-in is not configured yet." });
    return;
  }
  res.json({ authenticated: true, username: reviewer.username, role: reviewer.role });
});

export const reviewerSession = asyncHandler(async (req, res) => {
  const reviewer = currentReviewer(req);
  res.json({ authenticated: Boolean(reviewer), username: reviewer?.username ?? null, role: reviewer?.role ?? null });
});

export const logoutReviewer = asyncHandler(async (req, res) => {
  const reviewer = currentReviewer(req);
  if (reviewer?.username) {
    await query(
      `UPDATE review_tasks
       SET assigned_to = NULL, lock_expires_at = NULL, updated_at = now()
       WHERE assigned_to = $1 AND state = 'pending'`,
      [reviewer.username],
    );
  }
  res.setHeader("Set-Cookie", clearedReviewerSessionCookie());
  res.json({ authenticated: false });
});

export const pendingReview = asyncHandler(async (req, res) => {
  let upstream;
  try {
    upstream = await engineFetch("/youtube/transcripts/pending?limit=300");
  } catch {
    res.status(502).json({ error: "Speech engine is unavailable." });
    return;
  }
  if (!upstream.ok) {
    res.status(502).json({ error: "Could not load the review queue." });
    return;
  }
  const result = await upstream.json();
  const items = Array.isArray(result.items) ? result.items : [];
  if (items.length > 0) {
    const taskIds = items.map((item) => `${item.video_id}:${item.path}`);
    const videoIds = items.map((item) => item.video_id);
    const clipPaths = items.map((item) => item.path);
    const titles = items.map((item) => item.title ?? null);
    await query(
      `INSERT INTO review_tasks (task_id, video_id, clip_path, title)
       SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[], $4::text[])
       ON CONFLICT (task_id) DO UPDATE SET title = EXCLUDED.title, updated_at = now()
       WHERE review_tasks.state = 'pending'`,
      [taskIds, videoIds, clipPaths, titles],
    );
  }
  const taskIds = items.map((item) => `${item.video_id}:${item.path}`);
  const taskResult = taskIds.length
   ? await query("SELECT task_id, assigned_to, state, lock_expires_at FROM review_tasks WHERE task_id = ANY($1::text[])", [taskIds])
    : { rows: [] };
  const taskMap = new Map(taskResult.rows.map((task) => [task.task_id, task]));
  const visible = items.flatMap((item) => {
    const taskId = `${item.video_id}:${item.path}`;
    const task = taskMap.get(taskId);
if (!task || (task.state !== "pending" && task.state !== "flagged")) return [];
const activeLock = task.assigned_to && task.lock_expires_at && new Date(task.lock_expires_at) > new Date();
return [{
  ...item,
  task_id: taskId,
  assigned_to: task.assigned_to,
  review_state: task.state,
  locked_by: activeLock ? task.assigned_to : null,
  is_locked_by_other: Boolean(activeLock && task.assigned_to !== req.reviewerUsername),
}];
  });
  res.setHeader("Cache-Control", "private, no-store");
  const totalPending = Math.max(Number(result.total ?? 0), visible.length);
  res.json({ status: result.status ?? "ok", total: totalPending, items: visible });
});

export const historyReview = asyncHandler(async (req, res) => {
  let upstream;
  try {
    upstream = await engineFetch("/youtube/transcripts/reviewed?limit=1000");
  } catch {
    res.status(502).json({ error: "Speech engine is unavailable." });
    return;
  }
  if (!upstream.ok) {
    res.status(502).json({ error: "Could not load review history." });
    return;
  }
  const result = await upstream.json();
  const items = Array.isArray(result.items) ? result.items : [];
  const taskIds = items.map((item) => `${item.video_id}:${item.path}`);
  const taskResult = taskIds.length
    ? await query("SELECT task_id, assigned_to, state, flag_reason, completed_at FROM review_tasks WHERE task_id = ANY($1::text[])", [taskIds])
    : { rows: [] };
  const taskMap = new Map(taskResult.rows.map((task) => [task.task_id, task]));

  const visible = items.flatMap((item) => {
    const taskId = `${item.video_id}:${item.path}`;
    const task = taskMap.get(taskId);
    if (req.reviewerRole !== "admin" && task?.assigned_to && task.assigned_to !== req.reviewerUsername) {
      return [];
    }
    return [{
      ...item,
      task_id: taskId,
      assigned_to: task?.assigned_to ?? null,
      review_state: task?.state ?? (item.transcript_status === "flagged_qc" ? "flagged" : "approved"),
      flag_reason: item.flag_reason ?? task?.flag_reason ?? null,
      completed_at: task?.completed_at ?? item.verified_at ?? null,
    }];
  });
  res.setHeader("Cache-Control", "private, no-store");
  res.json({
    status: "ok",
    flagged: visible.filter((i) => i.transcript_status === "flagged_qc" || i.review_state === "flagged"),
    trashed: visible.filter((i) => i.transcript_status === "trashed" || i.review_state === "trashed"),
    completed: visible.filter((i) => !["flagged_qc", "trashed"].includes(i.transcript_status ?? "") && !["flagged", "trashed"].includes(i.review_state ?? "")),
  });
});

export const claimReviewTask = asyncHandler(async (req, res) => {
  const { video_id: videoId, path } = req.body ?? {};
  if (typeof videoId !== "string" || !videoId || videoId.length > 128 || typeof path !== "string" || !path || path.length > 1024) {
    res.status(400).json({ error: "Invalid transcript item." });
    return;
  }
  const taskId = `${videoId}:${path}`;
  await query(
    `UPDATE review_tasks
     SET assigned_to = NULL, lock_expires_at = NULL, updated_at = now()
     WHERE assigned_to = $1 AND task_id <> $2 AND state = 'pending'`,
    [req.reviewerUsername, taskId],
  );
  const { rows } = await query(
    `UPDATE review_tasks
SET assigned_to = $2,
    assigned_at = COALESCE(assigned_at, now()),
    lock_expires_at = now() + interval '5 minutes',
    updated_at = now()
WHERE task_id = $1
  AND state = 'pending'
  AND (assigned_to IS NULL OR assigned_to = $2 OR lock_expires_at IS NULL OR lock_expires_at < now())
RETURNING task_id`,
    [taskId, req.reviewerUsername],
  );
  if (!rows.length) {
    res.status(409).json({ error: "Another reviewer has already claimed this clip." });
    return;
  }
  res.json({ claimed: true, task_id: taskId });
});

export const releaseReviewTask = asyncHandler(async (req, res) => {
  await query(
    `UPDATE review_tasks
     SET assigned_to = NULL, lock_expires_at = NULL, updated_at = now()
     WHERE assigned_to = $1 AND state = 'pending'`,
    [req.reviewerUsername],
  );
  res.json({ released: true });
});

export const getReviewProfile = asyncHandler(async (req, res) => {
  const requested = typeof req.query.username === "string" ? req.query.username.trim().toLowerCase() : "";
  const targetUser = req.reviewerRole === "admin" && requested ? requested : req.reviewerUsername;

  const { rows: actRows } = await query(
    `SELECT a.id, a.reviewer_username, a.task_id, a.event_type, a.created_at, a.details,
            t.video_id, t.clip_path, t.title, t.state AS task_state, t.flag_reason
     FROM review_activity a
     LEFT JOIN review_tasks t ON t.task_id = a.task_id
     WHERE a.reviewer_username = $1
     ORDER BY a.created_at DESC
     LIMIT 500`,
    [targetUser],
  );

  const clipMeta = new Map();
  try {
    const revRes = await engineFetch("/youtube/transcripts/reviewed?limit=1000");
    if (revRes.ok) {
      const revJson = await revRes.json();
      for (const it of Array.isArray(revJson.items) ? revJson.items : []) {
        clipMeta.set(`${it.video_id}:${it.path}`, it);
      }
    }
  } catch {
    // Non-fatal: profile still renders DB audit history if engine is temporarily busy
  }

  const counts = {
    approved: 0,
    edited: 0,
    flagged: 0,
    rejected: 0,
    restored: 0,
    listened: 0,
    opened: 0,
  };

  const items = actRows.map((r) => {
    if (r.event_type === "verified") counts.approved += 1;
    else if (r.event_type === "edited") counts.edited += 1;
    else if (r.event_type === "flagged") counts.flagged += 1;
    else if (r.event_type === "rejected") counts.rejected += 1;
    else if (r.event_type === "restored") counts.restored += 1;
    else if (r.event_type === "listened") counts.listened += 1;
    else if (r.event_type === "opened") counts.opened += 1;

    const idx = r.task_id.indexOf(":");
    const videoId = r.video_id || (idx > 0 ? r.task_id.slice(0, idx) : r.task_id);
    const clipPath = r.clip_path || (idx > 0 ? r.task_id.slice(idx + 1) : "");
    const meta = clipMeta.get(r.task_id);

    return {
      id: r.id,
      task_id: r.task_id,
      video_id: videoId,
      path: clipPath,
      title: r.title || meta?.title || videoId,
      event_type: r.event_type,
      created_at: r.created_at,
      details: r.details ?? {},
      transcript: meta?.transcript ?? r.details?.text ?? null,
      transcript_status: meta?.transcript_status ?? r.task_state ?? null,
      flag_reason: r.flag_reason ?? r.details?.reason ?? meta?.flag_reason ?? null,
      duration_s: meta?.duration_s ?? null,
    };
  });

  res.setHeader("Cache-Control", "private, no-store");
  res.json({
    status: "ok",
    viewer_role: req.reviewerRole,
    username: targetUser,
    counts,
    items,
  });
});

export const logReviewActivity = asyncHandler(async (req, res) => {
  const { video_id: videoId, path, event_type: eventType } = req.body ?? {};
  if (typeof videoId !== "string" || !videoId || typeof path !== "string" || !path || !["opened", "listened"].includes(eventType)) {
    res.status(400).json({ error: "Invalid review activity." });
    return;
  }
  const taskId = `${videoId}:${path}`;
  await query(
    `UPDATE review_tasks
     SET assigned_to = NULL, lock_expires_at = NULL, updated_at = now()
     WHERE assigned_to = $1 AND task_id <> $2 AND state = 'pending'`,
    [req.reviewerUsername, taskId],
  );
  const { rows } = await query("SELECT assigned_to FROM review_tasks WHERE task_id = $1 AND state = 'pending'", [taskId]);
  if (!rows.length || rows[0].assigned_to !== req.reviewerUsername) {
    res.status(409).json({ error: "Claim this clip before recording review activity." });
    return;
  }
  await query(
    "INSERT INTO review_activity (reviewer_username, task_id, event_type) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
    [req.reviewerUsername, taskId, eventType],
  );
  res.json({ recorded: true });
});

export const reviewAudio = asyncHandler(async (req, res) => {
  const videoId = String(req.query.video_id ?? "");
  const path = String(req.query.path ?? "");
  if (!videoId || videoId.length > 128 || !path || path.length > 1024) {
    res.status(400).json({ error: "Invalid audio item." });
    return;
  }
  const queryString = new URLSearchParams({ video_id: videoId, path }).toString();
  let upstream;
  try {
    upstream = await engineFetch(`/youtube/transcripts/audio?${queryString}`);
  } catch {
    res.status(502).json({ error: "Could not load the audio clip." });
    return;
  }
  if (!upstream.ok) {
    res.status(upstream.status === 404 ? 404 : 502).json({ error: "Audio clip is unavailable." });
    return;
  }
  res.setHeader("Content-Type", upstream.headers.get("content-type") ?? "audio/wav");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.send(Buffer.from(await upstream.arrayBuffer()));
});

async function postReviewAction(req, res, action, text) {
  if (typeof req.body?.video_id !== "string" || !req.body.video_id || req.body.video_id.length > 128 ||
      typeof req.body?.path !== "string" || !req.body.path || req.body.path.length > 1024) {
    res.status(400).json({ error: "Invalid transcript item." });
    return;
  }
  const body = { video_id: req.body.video_id, path: req.body.path };
  const taskId = `${body.video_id}:${body.path}`;
  const ownership = await query("SELECT assigned_to, state FROM review_tasks WHERE task_id = $1", [taskId]);
  const owner = ownership.rows[0]?.assigned_to;
  if (ownership.rows.length && owner && owner !== req.reviewerUsername && req.reviewerRole !== "admin") {
    res.status(409).json({ error: "Another reviewer owns this clip." });
    return;
  }
  if (!ownership.rows.length) {
    await query(
      "INSERT INTO review_tasks (task_id, video_id, clip_path, assigned_to, state) VALUES ($1, $2, $3, $4, 'pending') ON CONFLICT (task_id) DO NOTHING",
      [taskId, body.video_id, body.path, req.reviewerUsername],
    );
  } else if (!owner) {
    await query("UPDATE review_tasks SET assigned_to = $2, assigned_at = COALESCE(assigned_at, now()) WHERE task_id = $1", [taskId, req.reviewerUsername]);
  }

  let endpoint = "verify";
  if (action === "edit") {
    body.text = text;
    endpoint = "edit";
  } else if (action === "flag") {
    body.reason = text || "Suspicious audio or unclear pronunciation";
    body.actor = req.reviewerUsername;
    endpoint = "flag";
  } else if (action === "restore" || action === "purge") {
    endpoint = action;
  } else {
    body.action = action;
  }
  let upstream;
  try {
    upstream = await engineFetch(`/youtube/transcripts/${endpoint}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    res.status(502).json({ error: "Could not save the review decision." });
    return;
  }
  const result = await upstream.json().catch(() => ({}));
  if (!upstream.ok || result.status !== "ok") {
    res.status(502).json({ error: "The speech engine rejected the review decision." });
    return;
  }
  const state =
    action === "reject" ? "trashed"
    : action === "purge" ? "rejected"
    : action === "restore" ? "pending"
    : action === "flag" ? "flagged"
    : "approved";

  await query(
    `UPDATE review_tasks
     SET state = $2,
         assigned_to = $4,
         flag_reason = CASE WHEN $2 = 'flagged' THEN $3 ELSE NULL END,
         trashed_at = CASE WHEN $2 = 'trashed' THEN now() ELSE NULL END,
         trash_expires_at = CASE WHEN $2 = 'trashed' THEN now() + interval '7 days' ELSE NULL END,
         completed_at = CASE WHEN $2 IN ('approved', 'rejected', 'flagged', 'trashed') THEN now() ELSE NULL END,
         updated_at = now()
     WHERE task_id = $1`,
    [taskId, state, action === "flag" ? (text || "Suspicious audio") : null, req.reviewerUsername],
  );
  const actionDetails =
    action === "edit" ? { text: text.slice(0, 2000) }
    : action === "flag" ? { reason: text || "Suspicious audio" }
    : {};
  if (action === "edit") {
    await query(
      `INSERT INTO review_activity (reviewer_username, task_id, event_type, details)
       VALUES ($1, $2, 'edited', $3::jsonb)
       ON CONFLICT (reviewer_username, task_id, event_type)
       DO UPDATE SET details = EXCLUDED.details, created_at = now()`,
      [req.reviewerUsername, taskId, JSON.stringify(actionDetails)],
    );
  }
  const activityEvent =
    action === "reject" || action === "purge" ? "rejected"
    : action === "flag" ? "flagged"
    : action === "restore" ? "opened"
    : "verified";
  await query(
    `INSERT INTO review_activity (reviewer_username, task_id, event_type, details)
     VALUES ($1, $2, $3, $4::jsonb)
     ON CONFLICT (reviewer_username, task_id, event_type)
     DO UPDATE SET details = EXCLUDED.details, created_at = now()`,
    [req.reviewerUsername, taskId, activityEvent, JSON.stringify(actionDetails)],
  );
  await writeAudit(
    req.reviewerUsername,
    action,
    body,
    action === "edit"
      ? { edited: true, text: text.slice(0, 1000) }
      : action === "flag"
      ? { reason: text }
      : {},
  );
  res.json(result);
}

export const approveTranscript = asyncHandler((req, res) => postReviewAction(req, res, "approve"));
export const rejectTranscript = asyncHandler((req, res) => postReviewAction(req, res, "reject"));
export const restoreTranscript = asyncHandler((req, res) => postReviewAction(req, res, "restore"));
export const purgeTranscript = asyncHandler((req, res) => postReviewAction(req, res, "purge"));
export const flagTranscript = asyncHandler((req, res) => {
  const reason = String(req.body?.reason ?? "").trim().slice(0, 500);
  return postReviewAction(req, res, "flag", reason);
});
export const editTranscript = asyncHandler((req, res) => {
  const text = String(req.body?.text ?? "").trim();
  if (!text || text.length > 10_000) {
    res.status(400).json({ error: "Corrected transcript must be between 1 and 10,000 characters." });
    return;
  }
  return postReviewAction(req, res, "edit", text);
});
