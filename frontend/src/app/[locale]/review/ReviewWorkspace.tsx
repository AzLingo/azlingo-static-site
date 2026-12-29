"use client";

import Link from "next/link";
import { useSearchParams, useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import "./review.css";

type ReviewItem = {
  locked_by?: string | null;
is_locked_by_other?: boolean;
  video_id: string;
  title?: string | null;
  path: string;
  transcript: string;
  transcript_status?: string | null;
  duration_s?: number | null;
  speaker_gender?: string | null;
  flag_reason?: string | null;
  flagged_by?: string | null;
  review_state?: string | null;
  assigned_to?: string | null;
  completed_at?: string | null;
  verified_at?: string | null;
  trashed_at?: string | null;
  trash_expires_at?: string | null;
};

type ReviewerAccount = {
  id: string;
  username: string;
  display_name: string;
  is_active: boolean;
  assigned_total: number | string;
  assigned_pending: number | string;
  opened_count: number | string;
  listened_count: number | string;
  verified_count: number | string;
  edited_count: number | string;
  flagged_count?: number | string;
  rejected_count: number | string;
  last_activity_at?: string | null;
};

type ActivityRow = {
  id: number;
  voice_id: string;
  action: string;
  actor: string;
  details?: Record<string, unknown> | null;
  created_at: string;
};

type ActorStat = {
  actor: string;
  approved_count: number | string;
  edited_count: number | string;
  flagged_count: number | string;
  rejected_count: number | string;
  total_actions: number | string;
  last_active_at?: string | null;
};

function formatDateTime24(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}:${pad(d.getMonth() + 1)}:${String(d.getFullYear()).slice(-2)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

type TabKind = "pending" | "flagged" | "history" | "trash" | "team";

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");

function lsGet(key: string): string | null {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function lsSet(key: string, value: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  } catch {
    /* private browsing */
  }
}

function lsDel(key: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(key);
  } catch {
    /* private browsing */
  }
}

async function jsonRequest(path: string, init: RequestInit = {}) {
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      credentials: "include",
      headers: { "content-type": "application/json", ...(init.headers ?? {}) },
    });
  } catch {
    throw new Error(`Cannot reach the website API at ${apiBase}. Start the Express backend and try again.`);
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "Request failed.");
  return result;
}

export default function ReviewWorkspace() {
  const searchParams = useSearchParams();
  const params = useParams<{ locale?: string }>();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [role, setRole] = useState("");
  const [loginName, setLoginName] = useState("reviewer");
  const [password, setPassword] = useState("");

  const [tab, setTab] = useState<TabKind>("pending");
  const [pendingItems, setPendingItems] = useState<ReviewItem[]>([]);
  const [pendingTotal, setPendingTotal] = useState(0);
  const [flaggedItems, setFlaggedItems] = useState<ReviewItem[]>([]);
  const [completedItems, setCompletedItems] = useState<ReviewItem[]>([]);
  const [trashedItems, setTrashedItems] = useState<ReviewItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);


  const [uploadZip, setUploadZip] = useState<File | null>(null);
const [uploadGender, setUploadGender] = useState<"female" | "male">("female");
const [uploadingDataset, setUploadingDataset] = useState(false);
const [downloadingVerified, setDownloadingVerified] = useState(false);


  const [transcript, setTranscript] = useState("");
  const [showFlagInput, setShowFlagInput] = useState(false);
  const [flagReason, setFlagReason] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [toast, setToast] = useState<{ title: string; subtitle?: string; isError?: boolean } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  function showToast(title: string, subtitle?: string, isError = false) {
    setToast({ title, subtitle, isError });
  }

  const [accounts, setAccounts] = useState<ReviewerAccount[]>([]);
  const [teamTotals, setTeamTotals] = useState<Record<string, string | number>>({});
  const [activityRows, setActivityRows] = useState<ActivityRow[]>([]);
  const [actorStats, setActorStats] = useState<ActorStat[]>([]);
  const [filterActor, setFilterActor] = useState("");
  const [filterAction, setFilterAction] = useState("");
  const [filterVoice, setFilterVoice] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountUsername, setAccountUsername] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [newCredential, setNewCredential] = useState<{ username: string; password: string } | null>(null);

  const activeItems =
    tab === "flagged" ? flaggedItems
    : tab === "history" ? completedItems
    : tab === "trash" ? trashedItems
    : pendingItems;
  const current = tab === "team" ? null : (activeItems[selectedIndex] ?? null);
  const currentKey = useMemo(() => (current ? `${tab}\n${current.video_id}\n${current.path}` : ""), [tab, current]);

  useEffect(() => {
    const qTab = searchParams.get("tab");
    if (qTab === "flagged" || qTab === "history" || qTab === "pending" || qTab === "trash" || (qTab === "team" && role === "admin")) {
      setTab(qTab);
      lsSet("az-review-tab", qTab);
      setSelectedIndex(0);
      if (qTab === "team" && role === "admin") loadTeam().catch(() => {});
    } else if (!qTab) {
      const savedTab = lsGet("az-review-tab") as TabKind | null;
      if (savedTab && (savedTab === "pending" || savedTab === "flagged" || savedTab === "history" || savedTab === "trash" || (savedTab === "team" && role === "admin"))) {
        setTab(savedTab);
      }
    }
  }, [searchParams, role]);

  async function loadAllLists() {
    const [qRes, hRes] = await Promise.all([
      jsonRequest("/api/review/queue"),
      jsonRequest("/api/review/history"),
    ]);
    const pList: ReviewItem[] = Array.isArray(qRes.items) ? qRes.items : [];
    const fList: ReviewItem[] = Array.isArray(hRes.flagged) ? hRes.flagged : [];
    const cList: ReviewItem[] = Array.isArray(hRes.completed) ? hRes.completed : [];
    const tList: ReviewItem[] = Array.isArray(hRes.trashed) ? hRes.trashed : [];
    setPendingItems(pList);
    setPendingTotal(Number(qRes.total ?? pList.length));
    setFlaggedItems(fList);
    setCompletedItems(cList);
    setTrashedItems(tList);

    const savedClip = lsGet("az-review-clip");
    const savedTab = (searchParams.get("tab") || lsGet("az-review-tab") || "pending") as TabKind;
    const targetList =
      savedTab === "flagged" ? fList
      : savedTab === "history" ? cList
      : savedTab === "trash" ? tList
      : pList;
    if (savedClip && targetList.length > 0) {
      const idx = targetList.findIndex((it) => `${it.video_id}:${it.path}` === savedClip);
      if (idx >= 0 && !(savedTab === "pending" && targetList[idx]?.is_locked_by_other)) {
        setSelectedIndex(idx);
        return;
      }
    }
    if (savedTab === "pending" && pList.length > 0) {
      const firstFree = pList.findIndex((it) => !it.is_locked_by_other);
      if (firstFree >= 0) setSelectedIndex(firstFree);
    }
  }

  async function loadTeam(actorOverride = filterActor, actionOverride = filterAction, searchOverride = filterVoice) {
    const qs = new URLSearchParams();
    if (actorOverride) qs.set("actor", actorOverride);
    if (actionOverride) qs.set("action", actionOverride);
    if (searchOverride) qs.set("search", searchOverride);
    const [accRes, actRes] = await Promise.all([
      jsonRequest("/api/review/admin/accounts"),
      jsonRequest(`/api/review/admin/activity?${qs.toString()}`),
    ]);
    setAccounts(Array.isArray(accRes.accounts) ? accRes.accounts : []);
    setTeamTotals(accRes.totals ?? {});
    setActivityRows(Array.isArray(actRes.activity) ? actRes.activity : []);
    setActorStats(Array.isArray(actRes.stats) ? actRes.stats : []);
  }



  useEffect(() => {
    let active = true;
    const poll = setInterval(() => {
      loadAllLists().catch(() => {});
    }, 4000);
    const releaseOnHide = () => {
      navigator.sendBeacon?.(`${apiBase}/api/review/release`, new Blob(["{}"], { type: "application/json" }));
    };
    window.addEventListener("pagehide", releaseOnHide);
    const syncSession = () => {
      jsonRequest("/api/review/session")
        .then(async (result) => {
          if (!active) return;
          const isAuth = Boolean(result.authenticated);
          setAuthenticated(isAuth);
          setRole(result.role ?? "");
          if (isAuth) {
            await loadAllLists();
            if (result.role === "admin") await loadTeam();
          } else {
            setPendingItems([]);
            setFlaggedItems([]);
            setCompletedItems([]);
            setTrashedItems([]);
            setAccounts([]);
            setActivityRows([]);
            setAudioUrl("");
          }
        })
        .catch((err) => active && setError(err.message))
        .finally(() => active && setCheckingSession(false));
    };
    syncSession();
    window.addEventListener("az-review-session-changed", syncSession);
    return () => {
      active = false;
      clearInterval(poll);
      window.removeEventListener("pagehide", releaseOnHide);
      window.removeEventListener("az-review-session-changed", syncSession);
    };
    return () => {
  active = false;
  clearInterval(poll);
  window.removeEventListener("az-review-session-changed", syncSession);
};
  }, []);
  

  useEffect(() => {
    if (!current) {
      setTranscript("");
      setFlagReason("");
      setShowFlagInput(false);
      setAudioUrl("");
      return;
    }
    const clipId = `${current.video_id}:${current.path}`;
    lsSet("az-review-tab", tab);
    lsSet("az-review-clip", clipId);

    const savedDraft = lsGet(`az-review-draft:${clipId}`);
    const savedFlag = lsGet(`az-review-flag:${clipId}`);
    setTranscript(savedDraft !== null ? savedDraft : (current.transcript ?? ""));
    setFlagReason(savedFlag !== null ? savedFlag : (current.flag_reason ?? ""));
    setShowFlagInput(savedFlag !== null && savedFlag.length > 0);
    if (savedDraft !== null && savedDraft !== (current.transcript ?? "")) {
      showToast("Unsaved draft restored", `${current.video_id} · recovered from browser storage`);
    }
    setAudioUrl("");

    let active = true;
    const controller = new AbortController();
    setAudioLoading(true);
    const query = new URLSearchParams({ video_id: current.video_id, path: current.path });
    (async () => {
      if (tab === "pending") {
        await jsonRequest("/api/review/claim", {
          method: "POST",
          body: JSON.stringify({ video_id: current.video_id, path: current.path }),
        });
        await jsonRequest("/api/review/activity", {
          method: "POST",
          body: JSON.stringify({ video_id: current.video_id, path: current.path, event_type: "opened" }),
        });
      }
      const response = await fetch(`${apiBase}/api/review/audio?${query}`, { credentials: "include", signal: controller.signal });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error ?? "Could not load this audio clip.");
      }
      return response.blob();
    })()
      .then((blob) => {
        if (active) setAudioUrl(URL.createObjectURL(blob));
      })
      .catch((err) => {
        if (active && err.name !== "AbortError") {
          setError(err instanceof TypeError ? `Cannot reach the website API at ${apiBase}. Start the Express backend and try again.` : err.message);
        }
      })
      .finally(() => active && setAudioLoading(false));
    return () => {
      active = false;
      controller.abort();
    };
  }, [currentKey]);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  useEffect(() => {
    if (!authenticated || !current || tab === "team") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditable =
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "INPUT" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((e.code === "Space" && !inEditable) || (e.code === "Space" && e.ctrlKey)) {
        const audio = audioRef.current;
        if (audio) {
          e.preventDefault();
          if (audio.paused) audio.play().catch(() => {});
          else audio.pause();
        }
        return;
      }

      if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && tab !== "trash" && !busy && !audioLoading) {
        e.preventDefault();
        decide(isEdited ? "edit" : "approve");
        return;
      }

      if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft") && activeItems.length > 1 && !busy) {
        e.preventDefault();
        const delta = e.key === "ArrowRight" ? 1 : -1;
        setSelectedIndex((selectedIndex + delta + activeItems.length) % activeItems.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await jsonRequest("/api/review/login", {
        method: "POST",
        body: JSON.stringify({ username: loginName, password }),
      });
      setAuthenticated(true);
      setRole(result.role ?? "reviewer");
      setPassword("");
      window.dispatchEvent(new Event("az-review-session-changed"));
      await loadAllLists();
      if (result.role === "admin") await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
      setBusyAction(null);
    }
  }

  async function decide(action: "approve" | "reject" | "edit" | "flag" | "restore" | "purge") {
    if (!current || busy) return;
    if (action === "edit" && !transcript.trim()) {
      setError("Enter the corrected transcript first.");
      return;
    }
    setBusy(true);
    setBusyAction(action);
    setError("");
    setNotice("");
    try {
      await jsonRequest(`/api/review/${action}`, {
        method: "POST",
        body: JSON.stringify({
          video_id: current.video_id,
          path: current.path,
          ...(action === "edit" ? { text: transcript } : {}),
          ...(action === "flag" ? { reason: flagReason || "Suspicious audio / needs team leader check" } : {}),
        }),
      });
      const clipId = `${current.video_id}:${current.path}`;
      lsDel(`az-review-draft:${clipId}`);
      lsDel(`az-review-flag:${clipId}`);
      lsDel("az-review-clip");
      const nextLen = Math.max(activeItems.length - 1, 0);
      await loadAllLists();
      setSelectedIndex(nextLen > 0 ? Math.min(selectedIndex, nextLen - 1) : 0);
      setShowFlagInput(false);
      const msg =
        action === "reject"
          ? "Moved to Bin (7 days)"
          : action === "restore"
          ? "Restored to Pending Queue"
          : action === "purge"
          ? "Permanently Deleted"
          : action === "flag"
          ? "Flagged for Team Leader"
          : action === "edit"
          ? "Correction Saved & Approved"
          : "Transcript Approved";
      setNotice(msg);
      showToast(msg, `${current.video_id} · moved to next clip`);
      if (role === "admin") await loadTeam();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save this decision.";
      setError(msg);
      showToast("Action failed", msg, true);
    } finally {
      setBusy(false);
      setBusyAction(null);
    }
  }

  const isEdited = Boolean(current && transcript.trim() !== (current.transcript ?? "").trim());

  async function recordListened() {
    if (!current || tab !== "pending") return;
    await jsonRequest("/api/review/activity", {
      method: "POST",
      body: JSON.stringify({ video_id: current.video_id, path: current.path, event_type: "listened" }),
    }).then(() => (role === "admin" ? loadTeam() : undefined)).catch((err) => setError(err.message));
  }

  async function handleDatasetUpload() {
  if (!uploadZip) return;
  setUploadingDataset(true);
  try {
    const res = await fetch(
      `/api/review/admin/upload-dataset?gender=${uploadGender}`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/zip" },
        body: uploadZip,
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Upload failed");
    showToast(`Staged ${data.staged_clips} clips for volunteers!`, "success");
    setUploadZip(null);
    await loadAllLists();
  } catch (err: any) {
    showToast("Upload failed", err.message || "Upload failed", true);
  } finally {
    setUploadingDataset(false);
  }
}




  async function handleExportVerified() {
    setDownloadingVerified(true);
    try {
      const res = await fetch(`${apiBase}/api/review/admin/export-verified`, { credentials: "include" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || err.error || "No verified clips ready yet.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "az_verified_dataset.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Verified dataset downloaded", "az_verified_dataset.zip is ready for training");
    } catch (err: any) {
      showToast("Export failed", err.message || "Could not export dataset", true);
    } finally {
      setDownloadingVerified(false);
    }
  }

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingAccount(true);
    setError("");
    setNewCredential(null);
    try {
      const result = await jsonRequest("/api/review/admin/accounts", {
        method: "POST",
        body: JSON.stringify({ username: accountUsername, display_name: accountName }),
      });
      setNewCredential({ username: result.account.username, password: result.temporary_password });
      setAccountName("");
      setAccountUsername("");
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create reviewer account.");
    } finally {
      setCreatingAccount(false);
    }
  }

  async function deactivateAccount(account: ReviewerAccount) {
    if (!window.confirm(`Deactivate ${account.display_name}'s reviewer account?`)) return;
    try {
      await jsonRequest(`/api/review/admin/accounts/${account.id}/deactivate`, { method: "POST" });
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not deactivate account.");
    }
  }

  async function deleteAccount(account: ReviewerAccount) {
    if (!window.confirm(`Permanently delete ${account.display_name}'s login? Their review history will remain in the audit records.`)) return;
    try {
      await jsonRequest(`/api/review/admin/accounts/${account.id}`, { method: "DELETE" });
      await loadTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete account.");
    }
  }

  return (
    <main className="review-shell">
      {toast && (
        <div className={`review-toast ${toast.isError ? "is-error" : ""}`} role="status" aria-live="polite">
          <span className="review-toast-icon">{toast.isError ? "!" : "✓"}</span>
          <div className="review-toast-body">
            <b>{toast.title}</b>
            {toast.subtitle && <small>{toast.subtitle}</small>}
          </div>
          <button type="button" className="review-toast-close" onClick={() => setToast(null)} aria-label="Close">×</button>
        </div>
      )}
      <div className="review-content">
        {error && <p className="review-alert" role="alert">{error}</p>}
        {notice && <p className="review-notice" role="status">{notice}</p>}
        {checkingSession ? (
          <div className="review-card review-loading">Checking sign-in…</div>
        ) : !authenticated ? (
          <section className="review-login-layout">
            <div className="review-login-intro">
              <span className="review-eyebrow">PRIVATE REVIEW WORKSPACE</span>
              <h1>Help make Azerbaijani speech data more accurate.</h1>
              <p>Listen to a recording, check the transcript, flag suspicious audio, and save your review decision.</p>
              <div className="review-step">
                <b>01</b><span>Listen to the clip</span>
                <b>02</b><span>Edit, flag, or approve</span>
                <b>03</b><span>Revisit anytime in History</span>
              </div>
            </div>
            <form className="review-card review-login-card" onSubmit={signIn}>
              <span className="review-eyebrow">REVIEWER ACCESS</span>
              <h2>Sign in</h2>
              <p>Use the volunteer or super-admin account provided by your administrator.</p>
              <label htmlFor="review-username">Username</label>
              <input id="review-username" autoComplete="username" value={loginName} onChange={(e) => setLoginName(e.target.value)} required />
              <label htmlFor="review-password">Password</label>
              <input id="review-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button className="review-primary" disabled={busy}>
                {busy && <span className="az-spinner" />}
                {busy ? "Signing in…" : "Sign in to review"}
              </button>
              <small className="review-login-foot">Access is private. Your review actions are recorded.</small>
            </form>
          </section>
        ) : (
          <>
            <div className="review-page-heading">
              <div>
                <span className="review-eyebrow">TRANSCRIPT QUALITY</span>
                <h1>Review recordings</h1>
                <p>Listen carefully, correct the text, flag suspicious clips for the team leader, or revisit completed clips in History.</p>
              </div>
              <div className="review-count">
                <b>{pendingTotal || pendingItems.length}</b>
                <span>waiting for review</span>
              </div>
            </div>

            <div className="review-tabs" role="tablist">
              <button type="button" className={`review-tab ${tab === "pending" ? "is-active" : ""}`} onClick={() => { setTab("pending"); setSelectedIndex(0); }}>
                Pending <span className="review-tab-badge">{pendingTotal || pendingItems.length}</span>
              </button>
              <button type="button" className={`review-tab ${tab === "flagged" ? "is-active" : ""}`} onClick={() => { setTab("flagged"); setSelectedIndex(0); }}>
                Flagged (Suspicious) <span className="review-tab-badge">{flaggedItems.length}</span>
              </button>
              <button type="button" className={`review-tab ${tab === "history" ? "is-active" : ""}`} onClick={() => { setTab("history"); setSelectedIndex(0); }}>
                Completed / History <span className="review-tab-badge">{completedItems.length}</span>
              </button>
              <button type="button" className={`review-tab ${tab === "trash" ? "is-active" : ""}`} onClick={() => { setTab("trash"); setSelectedIndex(0); }}>
                Bin / Trash (7d) <span className="review-tab-badge">{trashedItems.length}</span>
              </button>
              {role === "admin" && (
                <button type="button" className={`review-tab ${tab === "team" ? "is-active" : ""}`} onClick={() => { setTab("team"); loadTeam().catch(() => {}); }}>
                  Super Admin · Team <span className="review-tab-badge">{accounts.length}</span>
                </button>
              )}
            </div>

            {tab === "team" && role === "admin" ? (
              <section className="review-card review-team">
                <div className="review-team-head">
                  <div>
                    <span className="review-eyebrow">VOLUNTEER WORKLOAD</span>
                    <h2>Team progress</h2>
                    <p>Each clip is assigned to one reviewer. Click any volunteer to inspect their full history.</p>
                  </div>
                  <span className="review-team-count">{accounts.length} accounts</span>
                </div>
                <div className="review-admin-upload" style={{ margin: "1rem 0", padding: "1rem", borderRadius: "10px", border: "1px solid var(--border, #333)", display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
                  <strong style={{ marginRight: "auto" }}>Send Dataset (.zip) to Volunteers</strong>
                  <input
                    type="file"
                    accept=".zip"
                    onChange={(e) => setUploadZip(e.target.files?.[0] || null)}
                  />
                  <select
                    value={uploadGender}
                    onChange={(e) => setUploadGender(e.target.value as "female" | "male")}
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                  <button
                    type="button"
                    className="review-primary"
                    disabled={!uploadZip || uploadingDataset}
                    onClick={handleDatasetUpload}
                  >
                    {uploadingDataset && <span className="az-spinner" />}
                    {uploadingDataset ? "Uploading…" : "Send to Volunteer Queue"}
                  </button>
                  <button
                    type="button"
                    className="review-secondary"
                    disabled={downloadingVerified}
                    onClick={handleExportVerified}
                  >
                    {downloadingVerified && <span className="az-spinner" />}
                    {downloadingVerified ? "Preparing .zip…" : "⬇ Download Verified Dataset (.zip)"}
                  </button>
                </div>
                <form className="review-create-form" onSubmit={createAccount}>
                  <label><span>Volunteer name</span><input value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="e.g. Aysel" required maxLength={100} /></label>
                  <label><span>Username</span><input value={accountUsername} onChange={(e) => setAccountUsername(e.target.value)} placeholder="e.g. aysel" required minLength={3} maxLength={40} pattern="[A-Za-z0-9._-]+" /></label>
                  <button className="review-primary" disabled={creatingAccount}>
                    {creatingAccount && <span className="az-spinner" />}
                    {creatingAccount ? "Creating…" : "Create volunteer account"}
                  </button>
                </form>
                {newCredential && (
                  <div className="review-created-credential">
                    <b>Copy this temporary login and send it to the volunteer. It is shown only once.</b>
                    <code>Username: {newCredential.username}</code>
                    <code>Password: {newCredential.password}</code>
                    <button type="button" onClick={() => setNewCredential(null)}>I’ve copied it</button>
                  </div>
                )}
                <div className="review-kpi-grid">
                  <div className="review-kpi-card"><span>Pending Queue</span><b>{teamTotals.pending_total ?? (pendingTotal || pendingItems.length)}</b></div>
                  <div className="review-kpi-card"><span>Approved</span><b>{teamTotals.approved_total ?? completedItems.length}</b></div>
                  <div className="review-kpi-card"><span>Flagged</span><b>{teamTotals.flagged_total ?? flaggedItems.length}</b></div>
                  <div className="review-kpi-card"><span>In Bin (7d)</span><b>{trashedItems.length}</b></div>
                  <div className="review-kpi-card"><span>Total Actions</span><b>{activityRows.length}</b></div>
                </div>

                {(() => {
                  const totalApp = actorStats.reduce((s, r) => s + Number(r.approved_count || 0), 0);
                  const totalEd = actorStats.reduce((s, r) => s + Number(r.edited_count || 0), 0);
                  const totalFl = actorStats.reduce((s, r) => s + Number(r.flagged_count || 0), 0);
                  const totalRej = actorStats.reduce((s, r) => s + Number(r.rejected_count || 0), 0);
                  const pieSum = Math.max(totalApp + totalEd + totalFl + totalRej, 1);
                  const slices = [
                    { label: "Approved", value: totalApp, color: "#22c55e" },
                    { label: "Edited", value: totalEd, color: "#facc15" },
                    { label: "Flagged", value: totalFl, color: "#f59e0b" },
                    { label: "Rejected / Bin", value: totalRej, color: "#ef4444" },
                  ];
                  const r = 42;
                  const circ = 2 * Math.PI * r;
                  let offset = 0;

                  // Group activityRows by hour/day bucket for line graph
                  const buckets = new Map<string, number>();
                  [...activityRows].reverse().forEach((row) => {
                    const key = formatDateTime24(row.created_at).slice(0, 11); // DD:MM:YY HH
                    buckets.set(key, (buckets.get(key) ?? 0) + 1);
                  });
                  const pts = Array.from(buckets.entries()).slice(-10);
                  const maxY = Math.max(...pts.map(([, v]) => v), 1);
                  const w = 320;
                  const h = 110;
                  const poly = pts
                    .map(([, v], idx) => {
                      const x = pts.length === 1 ? w / 2 : 16 + (idx * (w - 32)) / (pts.length - 1);
                      const y = h - 18 - ((v / maxY) * (h - 34));
                      return `${x},${y}`;
                    })
                    .join(" ");

                  return (
                    <div className="review-charts-grid">
                      <div className="review-chart-card">
                        <h3>Action Breakdown (Pie Chart)</h3>
                        <div className="review-pie-wrap">
                          <svg width="120" height="120" viewBox="0 0 120 120">
                            <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line)" strokeWidth="18" />
                            {(totalApp + totalEd + totalFl + totalRej) > 0 && slices.map((sl) => {
                              const len = (sl.value / pieSum) * circ;
                              const dash = `${len} ${circ - len}`;
                              const curOffset = -offset;
                              offset += len;
                              return (
                                <circle
                                  key={sl.label}
                                  cx="60"
                                  cy="60"
                                  r={r}
                                  fill="none"
                                  stroke={sl.color}
                                  strokeWidth="18"
                                  strokeDasharray={dash}
                                  strokeDashoffset={curOffset}
                                  transform="rotate(-90 60 60)"
                                />
                              );
                            })}
                            <text x="60" y="64" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="700">
                              {totalApp + totalEd + totalFl + totalRej}
                            </text>
                          </svg>
                          <div className="review-pie-legend">
                            {slices.map((sl) => (
                              <div key={sl.label} className="review-pie-legend-item">
                                <span className="review-pie-dot" style={{ background: sl.color }} />
                                <span>{sl.label}: <b>{sl.value}</b></span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="review-chart-card">
                        <h3>Activity Trend (Line Graph)</h3>
                        {pts.length === 0 ? (
                          <p style={{ color: "var(--muted)", fontSize: "12px", margin: 0 }}>No activity recorded yet.</p>
                        ) : (
                          <svg width="100%" height="130" viewBox={`0 0 ${w} ${h + 20}`}>
                            <line x1="12" y1={h - 18} x2={w - 12} y2={h - 18} stroke="var(--color-line)" strokeWidth="1" />
                            <polyline fill="none" stroke="var(--gold)" strokeWidth="2.5" points={poly} />
                            {pts.map(([lbl, v], idx) => {
                              const x = pts.length === 1 ? w / 2 : 16 + (idx * (w - 32)) / (pts.length - 1);
                              const y = h - 18 - ((v / maxY) * (h - 34));
                              return (
                                <g key={lbl}>
                                  <circle cx={x} cy={y} r="4" fill="var(--amber)" />
                                  <text x={x} y={y - 7} textAnchor="middle" fill="var(--ink)" fontSize="9">{v}</text>
                                  <text x={x} y={h} textAnchor="middle" fill="var(--muted)" fontSize="8">{lbl.slice(9)}h</text>
                                </g>
                              );
                            })}
                          </svg>
                        )}
                      </div>
                    </div>
                  );
                })()}

                <div className="review-table-scroll">
                  <table className="review-team-table">
                    <thead><tr><th>Volunteer</th><th>Assigned</th><th>Opened</th><th>Approved</th><th>Edited</th><th>Flagged</th><th>Rejected</th><th>Last Active (DD:MM:YY 24h)</th><th>Account</th></tr></thead>
                    <tbody>
                      {accounts.map((account) => (
                        <tr key={account.id}>
                          <td>
                            <b>{account.display_name}</b>
                            <small style={{ marginTop: 4, display: "block" }}>
                              <Link
                                href={`/${locale}/review/profile?username=${encodeURIComponent(account.username)}`}
                                className="review-actor-link"
                              >
                                @{account.username} →
                              </Link>
                            </small>
                          </td>
                          <td>{account.assigned_total}<small>{account.assigned_pending} pending</small></td>
                          <td>{account.opened_count}</td>
                          <td>{account.verified_count}</td>
                          <td>{account.edited_count}</td>
                          <td>{account.flagged_count ?? 0}</td>
                          <td>{account.rejected_count}</td>
                          <td><code>{formatDateTime24(account.last_activity_at)}</code></td>
                          <td className="review-account-actions">
                            <Link
                              href={`/${locale}/review/profile?username=${encodeURIComponent(account.username)}`}
                              className="review-actor-link"
                            >
                              👤 View Profile
                            </Link>
                            {account.is_active && <button className="review-deactivate" type="button" onClick={() => deactivateAccount(account)}>Deactivate</button>}
                            <button className="review-delete" type="button" onClick={() => deleteAccount(account)}>Delete</button>
                          </td>
                        </tr>
                      ))}
                      {accounts.length === 0 && <tr><td colSpan={9} className="review-no-accounts">No volunteer accounts yet. Create the first account above.</td></tr>}
                    </tbody>
                  </table>
                </div>

                <div className="review-team-head" style={{ marginTop: "28px" }}>
                  <div>
                    <span className="review-eyebrow">EXACT VOICE AUDIT & STATISTICS</span>
                    <h2>Team Activity Log (24h · Voice IDs)</h2>
                    <p>Pending: {teamTotals.pending_total ?? 0} · Approved: {teamTotals.approved_total ?? 0} · Flagged: {teamTotals.flagged_total ?? 0} · Rejected: {teamTotals.rejected_total ?? 0}</p>
                  </div>
                  <button type="button" className="review-secondary" onClick={() => loadTeam().catch((err) => setError(err.message))}>Refresh</button>
                </div>

                {actorStats.length > 0 && (
                  <div className="review-table-scroll" style={{ marginTop: "14px" }}>
                    <table className="review-team-table">
                      <thead><tr><th>Member</th><th>Approved</th><th>Edited</th><th>Flagged</th><th>Rejected</th><th>Total Actions</th><th>Last Action (DD:MM:YY 24h)</th></tr></thead>
                      <tbody>
                        {actorStats.map((st) => (
                          <tr key={st.actor}>
                            <td><b>{st.actor}</b></td>
                            <td>{st.approved_count}</td>
                            <td>{st.edited_count}</td>
                            <td>{st.flagged_count}</td>
                            <td>{st.rejected_count}</td>
                            <td><b>{st.total_actions}</b></td>
                            <td><code>{formatDateTime24(st.last_active_at)}</code></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="review-create-form" style={{ marginTop: "18px" }}>
                  <label>
                    <span>Filter by Member</span>
                    <input value={filterActor} onChange={(e) => { setFilterActor(e.target.value); loadTeam(e.target.value, filterAction, filterVoice).catch(() => {}); }} placeholder="e.g. john or superadmin" />
                  </label>
                  <label>
                    <span>Filter by Action</span>
                    <input value={filterAction} onChange={(e) => { setFilterAction(e.target.value); loadTeam(filterActor, e.target.value, filterVoice).catch(() => {}); }} placeholder="approve / edit / flag / reject" />
                  </label>
                  <label>
                    <span>Search Voice ID</span>
                    <input value={filterVoice} onChange={(e) => { setFilterVoice(e.target.value); loadTeam(filterActor, filterAction, e.target.value).catch(() => {}); }} placeholder="e.g. demo3s or yt_demo3s_0001" />
                  </label>
                </div>

                <div className="review-table-scroll">
                  <table className="review-team-table">
                    <thead><tr><th>Time (DD:MM:YY 24h)</th><th>Member</th><th>Action</th><th>Voice ID</th><th>Details</th></tr></thead>
                    <tbody>
                      {activityRows.map((row) => (
                        <tr key={row.id}>
                          <td><code>{formatDateTime24(row.created_at)}</code></td>
                          <td>
                            <Link
                              href={`/${locale}/review/profile?username=${encodeURIComponent(row.actor)}`}
                              className="review-actor-link"
                            >
                              👤 {row.actor}
                            </Link>
                          </td>
                          <td><span className="review-status">{row.action}</span></td>
                          <td><code title={row.voice_id}>{row.voice_id.split("/").pop() || row.voice_id}</code></td>
                          <td style={{ maxWidth: 320, whiteSpace: "normal" }}>
                            {typeof row.details?.text === "string"
                              ? row.details.text
                              : typeof row.details?.reason === "string"
                              ? `Flag: ${row.details.reason}`
                              : row.details
                              ? JSON.stringify(row.details)
                              : "—"}
                          </td>
                        </tr>
                      ))}
                      {activityRows.length === 0 && <tr><td colSpan={5} className="review-no-accounts">No matching activity records yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : !current ? (
              <section className="review-card review-empty">
                <div className="review-empty-icon">✓</div>
                <h2>{tab === "pending" ? "Queue is clear" : tab === "flagged" ? "No flagged clips" : tab === "trash" ? "Bin is empty" : "No completed clips yet"}</h2>
                <p>
                  {tab === "pending"
                    ? "There are no pending clips waiting. Check Completed / History, Flagged, or Bin (7d)."
                    : tab === "flagged"
                    ? "No audio clips have been flagged for team leader review."
                    : tab === "trash"
                    ? "Deleted clips stay here for 7 days before being removed automatically."
                    : "Clips you approve or edit will appear here so you can re-listen anytime."}
                </p>
                <button className="review-secondary" type="button" onClick={() => loadAllLists().catch((err) => setError(err.message))}>Refresh</button>
              </section>
            ) : (
              <div className="review-grid">
                <aside className="review-card review-queue">
                  <div className="review-queue-heading">
                    <h2>{tab === "pending" ? "To review" : tab === "flagged" ? "Flagged clips" : tab === "trash" ? "Bin (7-day expiry)" : "Completed / History"}</h2>
                    <span>{activeItems.length}</span>
                  </div>
                  <div className="review-queue-list">
                    {activeItems.map((item, index) => (
                      <button
                        type="button"
                        className={`review-queue-item ${index === selectedIndex ? "is-active" : ""}`}
                        key={`${item.video_id}:${item.path}`}
                        onClick={() => setSelectedIndex(index)}
                      >
                        <small>
  {item.duration_s ? `${item.duration_s.toFixed(1)} sec` : "Audio clip"} · {item.transcript_status?.replaceAll("_", " ") || "pending"}
  {item.is_locked_by_other ? ` · 🔒 Editing by @${item.locked_by}` : ""}
</small>
                        <span className="review-queue-index">{String(index + 1).padStart(2, "0")}</span>
                        <span className="review-queue-copy">
                          <b>{item.title || item.video_id}</b>
                          <small>{item.duration_s ? `${item.duration_s.toFixed(1)} sec` : "Audio clip"} · {item.transcript_status?.replaceAll("_", " ") || "pending"}</small>
                        </span>
                        <span className="review-queue-arrow">›</span>
                      </button>
                    ))}
                  </div>
                </aside>

                <section className="review-card review-detail">
                  <div className="review-detail-heading">
                    <div>
                      <span className="review-eyebrow">CLIP {String(selectedIndex + 1).padStart(2, "0")} OF {String(activeItems.length).padStart(2, "0")}</span>
                      <h2>{current.title || "Azerbaijani recording"}</h2>
                      <p>
                        {current.video_id} · {current.speaker_gender || "Speaker not labeled"}
                        {current.assigned_to && (
                          <>
                            {" · "}
                            <span>
                              Checked by{" "}
                              {role === "admin" ? (
                                <Link
                                  href={`/${locale}/review/profile?username=${encodeURIComponent(current.assigned_to)}`}
                                  className="review-actor-link"
                                >
                                  @{current.assigned_to}
                                </Link>
                              ) : (
                                <b>@{current.assigned_to}</b>
                              )}
                              {current.completed_at ? ` · ${formatDateTime24(current.completed_at)}` : ""}
                            </span>
                          </>
                        )}
                        {current.flag_reason ? ` · Flag: ${current.flag_reason}` : ""}
                        {current.trash_expires_at ? ` · Auto-deletes: ${formatDateTime24(current.trash_expires_at)}` : ""}
                      </p>
                    </div>
                    <div className="review-nav-group">
                      <button
                        type="button"
                        className="review-nav-btn"
                        disabled={busy || activeItems.length <= 1}
                        onClick={() => setSelectedIndex((selectedIndex - 1 + activeItems.length) % activeItems.length)}
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        className="review-nav-btn"
                        disabled={busy || activeItems.length <= 1}
                        onClick={() => setSelectedIndex((selectedIndex + 1) % activeItems.length)}
                      >
                        Next →
                      </button>
                      <span className="review-status">{current.transcript_status?.replaceAll("_", " ") || "Needs review"}</span>
                    </div>
                  </div>

                  <div className="review-audio">
                    <div className="review-audio-icon">♫</div>
                    <div className="review-audio-copy">
                      <b>Recording audio</b>
                      <small>{current.duration_s ? `${current.duration_s.toFixed(1)} seconds` : "Listen and compare with the transcript"}</small>
                    </div>
                    {audioLoading ? (
                      <span className="review-audio-loading">Loading…</span>
                    ) : audioUrl ? (
                      <audio ref={audioRef} controls preload="metadata" src={audioUrl} onEnded={recordListened} />
                    ) : (
                      <span className="review-audio-loading">Audio unavailable</span>
                    )}
                  </div>

                  <label className="review-transcript-label" htmlFor="transcript-text">
                    Transcript <span>Edit any mistake and save anytime · Shortcuts: <code>Space</code> / <code>Ctrl+Space</code> play · <code>Ctrl+Enter</code> approve · <code>Alt+←/→</code> prev/next</span>
                  </label>
                  <textarea
                    className="review-transcript"
                    id="transcript-text"
                    value={transcript}
                    onChange={(e) => {
                      const v = e.target.value;
                      setTranscript(v);
                      if (current) lsSet(`az-review-draft:${current.video_id}:${current.path}`, v);
                    }}
                    rows={6}
                    maxLength={10000}
                  />

                  {showFlagInput && (
                    <div className="review-flag-box">
                      <label htmlFor="flag-reason-input">Why are you flagging this clip for the Team Leader?</label>
                      <input
                        id="flag-reason-input"
                        className="review-flag-input"
                        value={flagReason}
                        onChange={(e) => {
                          const v = e.target.value;
                          setFlagReason(v);
                          if (current) lsSet(`az-review-flag:${current.video_id}:${current.path}`, v);
                        }}
                        placeholder="e.g. Background noise at 0:02, unclear suffix, wrong speaker..."
                        maxLength={500}
                      />
                      <div className="flex gap-2">
                        <button type="button" className="review-flag-btn" disabled={busy} onClick={() => decide("flag")}>
                          {busyAction === "flag" && <span className="az-spinner" />}
                          {busyAction === "flag" ? "Flagging…" : "Submit Flag"}
                        </button>
                        <button type="button" className="review-skip" onClick={() => setShowFlagInput(false)}>Cancel</button>
                      </div>
                    </div>
                  )}

                  <div className="review-actions">
                    {tab === "trash" ? (
                      <>
                        <button className="review-primary" disabled={busy} onClick={() => decide("restore")}>
                          {busyAction === "restore" && <span className="az-spinner" />}
                          {busyAction === "restore" ? "Restoring…" : "↩ Restore to Queue"}
                        </button>
                        <button className="review-reject" type="button" disabled={busy} onClick={() => decide("purge")}>
                          {busyAction === "purge" && <span className="az-spinner" />}
                          {busyAction === "purge" ? "Deleting…" : "Delete Permanently"}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="review-primary"
                          disabled={busy || audioLoading}
                          onClick={() => decide(isEdited ? "edit" : "approve")}
                        >
                          {(busyAction === "approve" || busyAction === "edit") && <span className="az-spinner" />}
                          {busyAction === "approve" || busyAction === "edit" ? "Saving…" : isEdited ? "✓ Save & Approve" : "✓ Approve"}
                        </button>
                        <button className="review-flag-btn" type="button" disabled={busy} onClick={() => setShowFlagInput((v) => !v)}>
                          ⚑ Flag for Team Leader
                        </button>
                        <button className="review-reject" type="button" disabled={busy} onClick={() => decide("reject")}>
                          {busyAction === "reject" && <span className="az-spinner" />}
                          {busyAction === "reject" ? "Moving…" : "Move to Bin (7d)"}
                        </button>
                      </>
                    )}
                    <span className="review-action-spacer" />
                    {activeItems.length > 1 && (
                      <div className="review-nav-group">
                        <button className="review-skip" type="button" disabled={busy} onClick={() => setSelectedIndex((selectedIndex - 1 + activeItems.length) % activeItems.length)}>
                          ← Prev
                        </button>
                        <button className="review-skip" type="button" disabled={busy} onClick={() => setSelectedIndex((selectedIndex + 1) % activeItems.length)}>
                          Next →
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
