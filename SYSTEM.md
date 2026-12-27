# AzLingo · 48-hour prototype

Run `cd frontend && npm run dev`. Open /az or /en and select the demo. Choose Call the client, press 2, check BLOCKED, repeat with 1. This is a browser simulation. Connect switches to a local bridge on the browser machine. Use synthetic calls only. The Express marketing API is separate from the proposed voice services below.

## Sitemap and wireframes

All paths below follow /az or /en. Unprefixed routes use locale middleware. Russian retains its previous site.

| Route | Layout from top to bottom |
|---|---|
| / | Original navigation, headline and dashboard → customers → features → platform → how it works → Telegram phone illustration → plans → calls to action → footer |
| /architecture | Environment and demo action → five stages → admin, events and audio paths → component table → build gates |
| /demo | Connection state and local endpoint → connect toggle → call ID, stage, synthesis milliseconds and current line per call → simulated keypad when disconnected → flow |
| /contact-us, /talk-to-sales, /pricing, /why-us | Localized title → pilot request, sizing inputs or value proposition → prefilled email subject |
| /login | Operator access instructions → contact |
| /security, /privacy-policy, /terms-of-service, /cookie-policy, /data-processing-agreement, /subprocessors | Topic heading → prototype scope or handling guidance → email inquiry. Draft summaries only. |

Homepage copy lives in frontend/src/i18n/messages. The original green branding and Poppins typeface remain. The additional demo and architecture pages use Voice.tsx. Find both under Why us.

## Proposed deployment

Native Ubuntu 24.04 with Python 3.12 on a T4 VM representing the bank server. Stage all dependencies and weights locally before disabling internet access. Keep call media and synthesis on the private network. External telephone calls necessarily carry audio to the recipient.

```mermaid
flowchart LR
 P[Zoiper or Linphone 6001/6002] <-->|SIP and RTP| A
 subgraph Bank LAN
 A[Asterisk] <-->|ARI and DTMF| B[app.py]
 U[Admin 8080] <-->|HTTP| B
 B -->|POST /tts| T[VITS on T4]
 T -->|mono PCM WAV| B
 B -->|atomic write| F[/var/lib/asterisk/sounds/azlingo/]
 F -->|play| A
 B -->|redacted events| W[bridge.js 8090]
 W -->|WebSocket| D[Browser twin]
 end
```

```mermaid
sequenceDiagram
 participant U as Operator
 participant B as Bot
 participant T as Local TTS
 participant A as Asterisk
 participant P as SIP 6002
 participant D as Twin via bridge
 U->>B: Start synthetic payment check
 B->>A: Originate test extension
 A->>P: Ring
 P-->>A: Answer
 A-->>B: Channel ready
 B->>T: Normalized Azerbaijani prompt on cache miss
 T-->>B: WAV and generation time
 B->>A: Play local sound by ID
 B->>D: DTMF stage, sanitized prompt and ms
 P->>A: RFC 4733 keypad event
 A->>B: ChannelDtmfReceived
 alt 1
 B->>D: CONFIRMED
 else 2
 B->>D: BLOCKED
 else Timeout or invalid
 B->>D: UNRESOLVED
 end
 B->>A: End call
```

Inbound IVR maps 1 to sample balance, 2 to simulated card freeze, 3 to credit information and 0 to operator. Keep outbound payment state separate. Accept one decision per test ID. Never authorize actual transfers from keypad input alone.

## Proposed local contracts

| Endpoint | Request and result |
|---|---|
| POST :8000/tts | {"text":"Salam"} → audio/wav, PCM16 mono 8000 Hz, X-Synthesis-Ms header. Reject empty or oversized input with 422 |
| POST :8080/messages | {"text":"Ödəniş qəbul edildi"} → WAV and timing for New voice message preview |
| POST :8080/calls | {"extension":"6002","scenario":"payment","amountQepik":12000} → 202 {"id":"demo-1"}. Allow test extensions only |
| GET :8080/calls | Active call snapshots with id, stage, line, ms |
| POST :8090/events | Bot publishes a sanitized snapshot to loopback bridge → 204 |
| WS :8090/ or /events | Bridge sends one JSON object per update. Current browser uses root and retains ten latest IDs |
| GET :8080/metrics | Median and p95 ms, RTF, concurrency and failure counts by run |

Example bridge frame for ws://localhost:8090

```json
{"id":"6002","stage":"DTMF","line":"Təsdiq üçün 1 düyməsini basın.","ms":284}
```

Restrict bridge origins and admin access. Use authenticated HTTPS and WSS for a remote console. Avoid raw customer identifiers in events. Remove transient WAVs after playback.

## Proposed additions

```text
telephony/
  pjsip.conf       # extensions and RFC 4733
  ari.conf         # local application access
  extensions.conf  # Stasis(azlingo)
voice/
  app.py           # FastAPI, ARI, channel state, scenario routing
  scenarios/       # ivr.json, payment.json
  az_text.py       # number, currency and abbreviation expansion
  tts.py           # soundfile, ffmpeg, fixed prompt cache
  service.py       # resident PyTorch worker
  models/checkpoint.pt  # provision separately
  admin/index.html # two forms and audio player
twin/
  bridge.js        # Node ws fan-out
  index.html       # optional standalone entry to /az/demo
evaluation/
  label.py         # Whisper large-v3 offline training labels only
  load.py          # 10, 20, 40 parallel calls
  mos.csv          # anonymous listener scores
```

## Acceptance gates

- Hours 0–8. Register both phones and verify two-way sound plus keypad delivery.
- 8–20. Compare checkpoint.pt with offline facebook/mms-tts-azj. Review pronunciation with native speakers. Use TTS_MODE=python for direct inference, http for resident service, espeak for plumbing tests. Pre-render fixed prompts if live inference stalls.
- 20–32. Exercise both decisions, timeout, transfer and simultaneous calls. On synthesis failure play a cached transfer prompt.
- 32–40. Demonstrate preview timing and match each call ID to its browser updates.
- 40–48. Disconnect internet. Record warm and cold latency separately, median and p95, and RTF as synthesis seconds divided by audio seconds. At 10/20/40 calls report failures and highest sustained concurrency without audio gaps. Average blinded 1–5 naturalness scores from ten listeners. Replace illustrative values only after measurement.
