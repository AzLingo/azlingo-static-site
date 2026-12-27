"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import "../review.css";

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");

type ProfileItem = {
  id: number;
  task_id: string;
  video_id: string;
  path: string;
  title: string;
  event_type: string;
  created_at: string;
  details?: Record<string, unknown>;
  transcript?: string | null;
  transcript_status?: string | null;
  flag_reason?: string | null;
  duration_s?: number | null;
};

type ProfileResponse = {
  status: string;
  viewer_role: string;
  username: string;
  counts: {
    approved: number;
    edited: number;
    flagged: number;
    rejected: number;
    restored: number;
    listened: number;
    opened: number;
  };
  items: ProfileItem[];
};

function formatDateTime24(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}:${p(d.getMonth() + 1)}:${String(d.getFullYear()).slice(-2)} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export default function ProfileView() {
  const params = useParams<{ locale?: string }>();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const searchParams = useSearchParams();
  const targetUsername = searchParams.get("username") || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [filterEvent, setFilterEvent] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const qs = targetUsername ? `?username=${encodeURIComponent(targetUsername)}` : "";
    fetch(`${apiBase}/api/review/profile${qs}`, { credentials: "include", cache: "no-store" })
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || "Sign in to view profile history.");
        return data as ProfileResponse;
      })
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [targetUsername]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  async function playClip(item: ProfileItem) {
    if (!item.video_id || !item.path) return;
    setPlayingId(item.task_id);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl("");
    try {
      const q = new URLSearchParams({ video_id: item.video_id, path: item.path });
      const res = await fetch(`${apiBase}/api/review/audio?${q}`, { credentials: "include" });
      if (!res.ok) throw new Error("Audio unavailable");
      const blob = await res.blob();
      setAudioUrl(URL.createObjectURL(blob));
    } catch {
      setError("Could not load audio for this clip.");
      setPlayingId(null);
    }
  }

  const filteredItems = useMemo(() => {
    if (!profile) return [];
    const q = searchText.trim().toLowerCase();
    return profile.items.filter((it) => {
      if (filterEvent !== "all" && it.event_type !== filterEvent) return false;
      if (q) {
        const hay = `${it.video_id} ${it.path} ${it.transcript ?? ""} ${it.flag_reason ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [profile, filterEvent, searchText]);

  return (
    <main className="review-shell" id="main-content">
      <div className="review-content">
        <div className="review-page-heading">
          <div>
            <span className="review-eyebrow">REVIEWER PROFILE & HISTORY</span>
            <h1>{profile ? `@${profile.username}` : "Profile Activity"}</h1>
            <p>Full audit trail of every clip listened to, approved, edited, flagged, or moved to bin.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link className="review-secondary" href={`/${locale}/review`}>
              ← Back to Review Queue
            </Link>
          </div>
        </div>

        {loading && (
          <div className="review-card review-loading">
            <span className="az-spinner" /> Loading profile history…
          </div>
        )}

        {error && !loading && (
          <div className="review-alert" role="alert">
            {error}{" "}
            <Link href={`/${locale}/review`} style={{ textDecoration: "underline", marginLeft: 8 }}>
              Go to Sign In
            </Link>
          </div>
        )}

        {profile && !loading && (
          <>
            <div className="review-kpi-grid" style={{ marginBottom: "1.25rem" }}>
              <div className="review-kpi-card"><span>Approved</span><b>{profile.counts.approved}</b></div>
              <div className="review-kpi-card"><span>Edited</span><b>{profile.counts.edited}</b></div>
              <div className="review-kpi-card"><span>Flagged</span><b>{profile.counts.flagged}</b></div>
              <div className="review-kpi-card"><span>Moved to Bin</span><b>{profile.counts.rejected}</b></div>
              <div className="review-kpi-card"><span>Listened</span><b>{profile.counts.listened}</b></div>
            </div>

            <section className="review-card review-team">
              <div className="review-filter-bar" style={{ marginBottom: "1rem" }}>
                <label>
                  <span>Action Type</span>
                  <select value={filterEvent} onChange={(e) => setFilterEvent(e.target.value)}>
                    <option value="all">All actions ({profile.items.length})</option>
                    <option value="verified">Approved</option>
                    <option value="edited">Edited</option>
                    <option value="flagged">Flagged</option>
                    <option value="rejected">Moved to Bin</option>
                    <option value="restored">Restored</option>
                    <option value="listened">Listened</option>
                    <option value="opened">Opened</option>
                  </select>
                </label>
                <label>
                  <span>Search Voice / Transcript / Flag</span>
                  <input
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Filter by video ID, text, or flag reason…"
                  />
                </label>
              </div>

              {playingId && audioUrl && (
                <div style={{ marginBottom: "1rem", padding: "0.75rem", borderRadius: "10px", border: "1px solid var(--color-line)" }}>
                  <small style={{ display: "block", marginBottom: "0.4rem", opacity: 0.8 }}>Playing: <code>{playingId}</code></small>
                  <audio controls autoPlay src={audioUrl} style={{ width: "100%" }} />
                </div>
              )}

              <div className="review-table-scroll">
                <table className="review-team-table">
                  <thead>
                    <tr>
                      <th>Time (DD:MM:YY 24h)</th>
                      <th>Action</th>
                      <th>Voice ID</th>
                      <th>Transcript / Flag / Notes</th>
                      <th>Audio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => (
                      <tr key={item.id}>
                        <td><code>{formatDateTime24(item.created_at)}</code></td>
                        <td><span className="review-status">{item.event_type}</span></td>
                        <td>
                          <b>{item.video_id}</b>
                          <small>{item.path.split("/").pop()}</small>
                        </td>
                        <td style={{ maxWidth: 420, whiteSpace: "normal" }}>
                          {typeof item.details?.text === "string" && item.details.text ? (
                            <div>
                              <small style={{ color: "var(--accent)", fontWeight: 600, display: "block" }}>Written / Edited:</small>
                              <div>{item.details.text}</div>
                            </div>
                          ) : item.transcript ? (
                            <div>{item.transcript}</div>
                          ) : (
                            <span style={{ opacity: 0.6 }}>—</span>
                          )}
                          {item.flag_reason && (
                            <small style={{ color: "#f59e0b", display: "block", marginTop: 4 }}>
                              Flag: {item.flag_reason}
                            </small>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="review-secondary"
                            onClick={() => playClip(item)}
                          >
                            {playingId === item.task_id ? "🔊 Playing" : "▶ Listen"}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredItems.length === 0 && (
                      <tr>
                        <td colSpan={5} className="review-no-accounts">No actions recorded yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
