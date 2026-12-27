"use client";

import { useEffect, useState } from "react";

export default function SpeechDemo({ az }: { az: boolean }) {
  const [text, setText] = useState(az ? "Salam! AzLingo-nun səs demosuna xoş gəlmisiniz." : "Salam! Welcome to the AzLingo voice demo.");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  async function play() {
    setBusy(true);
    setError("");
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl("");
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");
      const response = await fetch(`${apiBase}/api/speech/tts`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, profile_key: "default_female" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Speech request failed.");
      const raw = atob(result.audio_base64);
      const bytes = Uint8Array.from(raw, (char) => char.charCodeAt(0));
      setAudioUrl(URL.createObjectURL(new Blob([bytes], { type: result.mime ?? "audio/wav" })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Speech request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" aria-label={az ? "Səs demosu" : "Speech demo"}>
      <small>{az ? "AZƏRBAYCANCA · LOKAL TTS" : "AZERBAIJANI · LOCAL TTS"}</small>
      <h2>{az ? "Səsi özünüz yoxlayın" : "Try the voice"}</h2>
      <label htmlFor="speech-demo-text">{az ? "Mətn" : "Text"}</label>
      <textarea
        id="speech-demo-text"
        value={text}
        maxLength={500}
        rows={3}
        onChange={(event) => setText(event.target.value)}
        style={{ display: "block", width: "100%", margin: "0.75rem 0", padding: "0.8rem" }}
      />
      <button className="btn" disabled={busy || !text.trim()} onClick={play}>
        {busy ? (az ? "Hazırlanır…" : "Generating…") : (az ? "Səsləndir" : "Speak")}
      </button>
      {error && <p role="alert">{error}</p>}
      {audioUrl && <audio controls autoPlay src={audioUrl} style={{ display: "block", marginTop: "1rem", width: "100%" }} />}
    </section>
  );
}
