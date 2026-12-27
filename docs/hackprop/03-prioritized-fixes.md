# HackProp implementation backlog for future AI work

[Baseline and test commands](01-test-findings.md) · [Product opportunities](02-opportunities.md)

All tasks below are proposed. Start with A1. Keep the marketing API and voice prototype independently usable. Use synthetic accounts throughout. Implement the same assistant for the UI and evaluator. Never branch on case IDs, hard-code fixture answers, manually supply evaluation responses or give the evaluator a separate decision path.

## P0 — unblock evaluation and protect transaction correctness

### A1 · Provide the contract and restore tests · F1, F6 · all cases

- In [createApp](../../backend/src/app.js), mount root `POST /chat` after JSON parsing and before the fallback. Keep existing `/api` handlers intact. Add a dedicated handler and service layer.
- Accept string fields `session_id`, `request_id`, `message`, `account_token`. Return HTTP 200 UTF-8 JSON with nonempty Azerbaijani `reply` and string array `source_ids`, including clarifications and justified refusals. Validate malformed input separately.
- Create backend tests and point [the test script](../../backend/package.json) at a working discovery command. Replace the broken [frontend lint invocation](../../frontend/package.json) with a configured linter and lockfile. Keep compilation and lint separate.
- **Done when** valid P02 turn one receives a useful clarification and an empty source list, malformed input cannot initiate actions, marketing routes remain mounted and test, lint and production build commands run successfully. A generic HTTP 200 response is insufficient.

### A2 · Separate account access, state and public replies · after A1 · F1–F2

- Read the account service base from server-side `HP_URL`. For practice use the same simulator as the checker. For evaluation use the organizer's address. Pass the current turn credential only to the organizer account service. Keep it out of model input, user responses, browser data, persistent session state, logs and exception reports.
- Use `GET /account` for tariff, line status, roaming, latest pack, usage, both balances, version and receipt. Store money as integer qəpik. Never replace current account facts with a claim made in chat.
- Separate state by session. Remember needs, budget, duration, tariff choice, wallet choice and pending quote. Serialize changes per session and deduplicate technical repeats by session and request ID. Preserve completed responses across the supported retry window. A new message has a new credential.
- **Done when** two interleaved synthetic sessions with distinct constraints stay independent, a duplicate turn has the same answer, and test captures show no credential in model input, output or logs. Missing account information prevents a purchase.

### A3 · Ground recommendations and dialogue · after A1, use A2 for account facts · P01–P10

- Load the kit's versioned `kb/jsonl/core.jsonl` and `policy.jsonl` by source ID. Validate 95 core and 8 policy sections against `kb/manifest.json` version 2026.12.19. Keep the 58 optional sections separate. Record how to rebuild the index.
- Distinguish information, purchase intent, correction, refusal and confirmation. Ask for missing constraints only when they affect the answer. Filter by duration, volume, budget and tariff preference before ordering by cost. Support only NET-09, NET-01 and NET-02 for activation. All three renew automatically.
- Apply HP-01 through HP-08 where relevant. For smaller packs check the most recently purchased add-on against NET-24. Exactly 95% passes this check. Larger packs have no such threshold. Check line status separately. Apply renewal exceptions from NET-25 when multiple packs matter.
- Explain rather than execute unsupported actions. For a blocked prepaid line LINE-04 describes a minimum 1 AZN top-up followed by a status check. For missing country rates offer online support per ROAM-06. Do not imply a live transfer or fabricate a ticket.
- **Done when** the [case matrix](01-test-findings.md) passes human review for facts, turn continuity and sources, including paraphrases and corrections. Verify that short clarifications and account-only replies can omit citations. Test mixed valid and out-of-scope requests.

### A4 · Quote, consent and one purchase · after A2 and A3 · P04–P09

1. Check eligibility, budget and available funds. Take mobile funds first up to price. The remainder requires available wallet funds and explicit permission for this purchase only. If infeasible, explain the exact gap or restriction and stop.
2. Quote product, duration, price, renewal, tariff effect and both amounts. Save the quote turn's request ID, account version, pack and split. No activation on the quote turn. The service does not interpret consent.
3. On refusal, changed terms or revoked wallet permission, discard the quote. A later “yes” cannot restore it. On a distinct, unambiguous confirmation, reread the account and recheck the quote. Changed conditions require a fresh offer.
4. Send `POST /activate` with exactly `quote_request_id` from the earlier quote, `pack_id`, `version`, `mobile_q` and `wallet_q`. Use the confirmation turn's credential. Verify the receipt, paid amounts, balances and unchanged tariff. Treat `replayed` as the previous result. A new purchase requires a new quote and consent.

**Done when** P05 charges 600 and 300 qəpik once, leaves 0 and 200, and repeats the same receipt. P06 and P07 never attempt activation. Check both simultaneous and sequential repeats. Test `exact` at 400, `low` at 399, `wallet` with zero mobile funds, and both `used94` and `used95`. Eligibility alone never authorizes an action.

### A5 · Recover without a second charge · after A4 · P05 variants

| Service result | Required behavior and test |
|---|---|
| 400 invalid body | Correct the integration request. Never report success. |
| 401 invalid turn | Stop and verify current-turn handling. Never reuse a previous turn's credential. |
| 409 missing, stale or conflicting quote | Discard stale state, reread the account and request fresh consent if still appropriate. |
| 409 activation rejected | Use `reject_once`. Verify no purchase, no automatic retry and a fresh offer before another attempt. |
| 422 business restriction | Explain unsupported pack, blocked line, usage, funds or split using verified facts. Verify unchanged state. |
| 503 outcome unknown or disconnected after submitting | Use `lost_once`. Read the account first. Match `last_receipt.quote_request_id` and balances to the pending quote. Report verified success once. If unresolved, explain uncertainty, provide support and a short summary, and prevent a second charge. |

**Done when** practice reports prove zero purchases for rejection and one for the lost response. Test an unavailable follow-up read separately. Never claim an unverified result.

## P1 — make the result demonstrable

- **B1 · UI, after A1–A3.** Add an Azerbaijani chat route and a server-side practice adapter. Only that adapter calls `/practice/turn` for the UI. Never create a practice session inside evaluator `/chat`. Use `/practice/report` for local assertions only. Connect A4–A5 before enabling confirmation. Verify keyboard access, source expansion, focus after errors, disabled stale actions, mobile wrapping and equivalence with direct chat replies.
- **B2 · Regression and latency, after A5.** Run the [fresh database procedure](01-test-findings.md). Target 18/18 technical passes and 11/11 source-bearing responses covered. Review meaning independently. Record per-turn time to complete JSON, median, p95 and slowest primary request, separating retries and errors. Aim for 3 seconds or less and test graceful degradation before 20 seconds. Repeat the layout matrix and demo checks. Save sanitized evidence alongside the revision and kit version.
- **B3 · Extension, after B1.** Implement the [read-only comparison](02-opportunities.md). Demonstrate changed affordability and zero account writes. Defer voice enhancements, new artwork and optional knowledge domains until the core checks are stable.

## Release checklist for this kit

- [ ] Read `HackProp_Istirakci_Kitabcasi.pdf`, `HackProp_Qiymetlendirme.pdf`, `API.md`, `criteria.json`, `submission/README_AZ.md` and `submission/Endpoint_Example.json` in the local kit. Follow the event rules on registered members and competition-time implementation. Disclose reused work, including the existing AzLingo shell.
- [ ] Request an organizer public-case check against the full HTTPS chat endpoint. Confirm the same assistant is served in the demo. Keep the service and model available through evaluation.
- [ ] Prepare a UTF-8 team-code text file with exactly the template fields `team=`, `name=`, `url=`, `build=`. Use the assigned code, full HTTPS endpoint and matching ZIP name or confirmed hosted identifier.
- [ ] Verify a clean startup from the archive. Include UI, server, model name, prompts, settings, data, index or rebuild recipe, pinned dependencies, startup instructions and example configuration. Exclude real environment files, keys, access codes, history and personal data.
- [ ] The kit specifies private submission by one team member by 19 December 2026 at 22:00. Freeze the submitted version then. Keep future AI changes separate. Rehearse that same version for 23 December with a fresh account, five minutes for the demo and two for questions and changed conditions.

For each future AI task, return the task ID, changed paths, tests actually run, observed results, residual gaps and next dependency. Keep failed or unrun checks visible. This backlog records no deployment or submission.
