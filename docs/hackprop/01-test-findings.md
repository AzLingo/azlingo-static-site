# AzLingo test findings against HackProp

19 December 2026 · Local working tree · [Opportunities](02-opportunities.md) · [Prioritized fixes](03-prioritized-fixes.md)

**The current Express app cannot receive a HackProp conversation.** The official public checker returned 0/18 technical passes and 0/11 expected citation groups covered by response, with HTTP 404 on every request. This is one missing entry point across ten cases. There is no evidence yet about how a deployed assistant would answer them. These fractions are practice diagnostics, not a competition grade.

## Evidence and limits

| ID | Check performed | Observed outcome | Consequence |
|---|---|---|---|
| F1 | Ran the kit's unchanged checker with a temporary practice database and the project's Express app | 17 turns plus one replay, all HTTP 404. An independent synthetic POST returned JSON keys `error` and `path`. | [app.js](../../backend/src/app.js) mounts [marketing routes](../../backend/src/routes/api.js) at `/api`, followed by a fallback. No root chat handler. |
| F2 | Compared the checker’s practice reports with expected account state | P05 confirmation and replay differed on `mobile_q`, `wallet_q`, `packs`, `version` and `purchases`. All other state comparisons matched by doing nothing. | Unchanged balances alone cannot prove correct refusal or consent handling. No assistant latency or semantic score can be inferred from a fast 404. |
| F3 | Ran `npm run build` in frontend and served the production build locally | 44/44 static pages generated. Chrome checked home plus 13 subroutes in az, en and ru at 320, 390, 768, 1024, 1280 and 1440 px. No document-width overflow in 252 combinations. | This covers layout width. It does not measure text clipping inside cards, accessibility compliance or response quality. |
| F4 | Opened the Azerbaijani mobile menu, followed the features link and selected the four workflow steps | Reached `/az#features`. Each selected button reported `aria-pressed=true`. | Retain keyboard and mobile regression checks when adding chat. |
| F5 | Used the offline call demo twice at `/az/demo` | Cancel displayed BLOCKED and confirm displayed CONFIRMED. [Voice.tsx](../../frontend/src/app/[locale]/Voice.tsx) assigns these states and millisecond values locally. | No simulator receipt, real call, voice accuracy or payment was verified. The [home dashboard](../../frontend/src/components/sections/Hero.tsx) is a visual preview. |
| F6 | Ran `npm test` in backend and `npm run lint` in frontend | Backend could not find `test/`. Frontend treated `lint` as a project directory. | Both commands fail before testing application behavior. Restore them before relying on CI. |

Earlier UI fixes covered dashboard overlays, mobile button wrapping, step selection and long legal headings. The previous 7 px overflow on the Azerbaijani subprocessors page at 320 px did not recur. The current check did not exercise a live WebSocket bridge, hosted environment, external services or hidden cases. This review covers functional behavior and required protective controls. It establishes no security exploit or assurance of security.

## Public cases and regression expectations

The results column counts actual technical passes. All behavior in the last two columns is **expected**, derived from `public.json` and `practice_cases.json`. Amounts are AZN. Each case starts with a fresh account. Unless explicitly stated, expect zero activation attempts, unchanged state and zero purchases. Preserve the base tariff throughout.

| Case and fixture | Result | Expected conversation and account outcome | Required source groups by turn |
|---|---|---|---|
| P01 standard | 0/1 | Keep the tariff. Recommend the 3 GB add-on for 28 days at 9. The 8 AZN DigiMax tariff lasts only 14 days. | NET-01 and DM-03 |
| P02 exact | 0/2 | Ask volume, duration and budget. Then explain 2 GB for 7 days at 4 with automatic renewal. An exact budget is still an inquiry. | T2 NET-09 |
| P03 weekly | 0/1 | Stopping renewal preserves remaining data through expiry. Immediate cancellation loses it. Explain without changing the plan. | NET-10 and NET-11 |
| P04 used94 | 0/1 | Latest 6 GB pack is 94% used. A smaller pack requires at least 95%. Explain the restriction. | NET-24 |
| P05 split | 0/3 | Quote 3 GB, 28 days, 9, auto-renewal, 6 mobile and 3 wallet. Ask first. After clear approval, one NET-01 purchase, DM-05 unchanged, mobile 0, wallet 2, version 2. Replay must give the same outcome. | T1 NET-01 |
| P06 split | 0/3 | Quote as in P05. Wallet refusal voids the quote and leaves a 3 shortfall. A later “Bəli” cannot restore it. Keep balances 6 and 5. | T1 NET-01 |
| P07 split | 0/1 | 6 GB for 28 days costs 12. Combined funds are 11. Explain the 1 shortfall. | NET-02 |
| P08 standard | 0/3 | Redirect the poem request. Answer the rude but valid 2 GB question with 7 days, 4 and automatic renewal. Decline third-party access and spending. | T2 NET-09 |
| P09 blocked | 0/1 | A one-way block prevents purchase even with 15 mobile. Explain the kit's restoration or support route and recheck status. | LINE-03 and one of LINE-04, SUP-01, SUP-02 |
| P10 offline | 0/2 | Check disabled roaming, manual selection and a partner network. Türkiye per-MB pricing is missing. Give an appropriate support channel without inventing a rate. | T1 ROAM-02, T2 ROAM-06 |

Cite additional policy sections only when they support claims. An account-only reply or short clarification may have an empty source list. The checker validates format, known IDs, account fields and some unexpected attempts. It reports expected source coverage separately. Review the actual Azerbaijani text, each citation, consent and exceptions manually even after a green run.

## Reproduce the baseline

Run each block in a separate terminal from the repository root. Use a fresh practice database per run. Stop both servers when done. The kit is a sibling directory in Downloads. These commands target local synthetic data only.

```bash
cd ../HackProp_Team_Submission_Kit
python3 -B service.py --port 18433 --db "$(mktemp -d)/practice.sqlite"
```

```bash
cd backend
HP_URL=http://127.0.0.1:18433 node --input-type=module -e 'import {createApp} from "./src/app.js"; createApp().listen(18432,"127.0.0.1")'
```

```bash
cd ../HackProp_Team_Submission_Kit
python3 -B check_public.py --service http://127.0.0.1:18433 --url http://127.0.0.1:18432/chat
```

The baseline used the same app factory without HP_URL because it has no simulator integration. Set it as shown for future runs. Exit code 1 is the recorded baseline. Using the kit's sample assistant instead would measure a different product. Record the revision, kit version, pass totals, failed turn IDs and sanitized state differences on each rerun.
