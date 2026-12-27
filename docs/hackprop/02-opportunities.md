# Where AzLingo can help HackProp subscribers

[Measured findings](01-test-findings.md) · [Implementation order](03-prioritized-fixes.md)

**Build one Azerbaijani text conversation that explains a decision, asks permission and shows the result.** AzLingo already has a localized shell, message layout and voice branding. The first useful change is a working telecom journey in that shell. Improving the existing bank-call animation would leave the public cases unanswered.

## What to reuse and what to change

| User need | Existing starting point | Proposed improvement | Proof of value |
|---|---|---|---|
| Compare packages without accidentally switching tariffs | [Feature cards](../../frontend/src/components/sections/Features.tsx) and [translations](../../frontend/src/i18n/messages/az.json) | Create a compact comparison in the chat. Show product type, GB, validity, renewal, total and reason for exclusion. Keep subscription plans separate from telecom prices. | P01 distinguishes DM-03 from NET-01. P02 respects the budget. P03 explains data loss. |
| Understand why an offer changed | [Workflow buttons](../../frontend/src/components/sections/HowItWorks.tsx) | Reuse selected-state styling for a visible summary of duration, budget, tariff preference and wallet choice. Recompute on edits. | P04 switches from 94 to 95 without buying. P06 removes the old confirmation. P07 shows the exact gap. |
| Know exactly what will be charged | [Dashboard preview](../../frontend/src/components/sections/Hero.tsx) | Build a real message thread. Put both funding amounts, auto-renewal and explicit confirm/decline controls next to the quote. Announce pending and final states to screen readers. | P05 shows one verified purchase, updated balances and the same receipt on replay. No mock success badge. |
| Get help without guessing | [Localized routes](../../frontend/src/app/[locale]/page.tsx) | Show clickable KB codes beside the relevant message. Open the supporting excerpt in context. Keep valid questions answerable in mixed requests. | P08 stays helpful, P09 explains the blocked line and P10 gives a usable handoff without inventing a rate. |

## Recommended extension for the jury

**A read-only “What changes if…?” comparison** lets someone see the cost of refusing wallet use before deciding. Use the same eligibility and pricing functions as chat. On the split fixture display 6 mobile + 3 wallet for NET-01, then 3 short when wallet use is disabled. Switch to NET-02 and show 1 short with both balances available. Keep the original duration and tariff preference visible.

A preview never creates consent or changes the account. Applying a new preference invalidates any previous proposal. Require a fresh quote and an explicit decision. Test this with keyboard alone and at 320 px. Show that the practice report still has zero purchases until confirmation. This extension uses the core cases and can be demonstrated without a speech provider. The jury decides whether it qualifies for extension credit.

A later voice option could read the comparison aloud or let a subscriber review and correct a transcript. Keep text available throughout. The existing [call simulation](../../frontend/src/app/[locale]/Voice.tsx) is useful for demonstrating state changes. It supplies no measured speech performance or subscriber authorization. Never let a simulated keypad result initiate a purchase.

## How the rubric changes priorities

The kit's `criteria.json` and `HackProp_Qiymetlendirme.pdf` allocate 50 points to automatic checks across **40 hidden scenarios** and 50 to the jury. Weights below describe exposure, not predicted gains. The ten examples are practice only. Accuracy breaks ties first, then safety.

| Automatic criterion | Points | Evidence to collect |
|---|---:|---|
| Accuracy | 15 | Correct numbers, exceptions, product type and constraint fit, especially P01, P04 and P07. |
| Evidence | 6 | Trace claims to supporting KB sections, including both sides of P03. Avoid irrelevant codes. |
| Dialogue and support | 6 | Retained constraints, short clarifications and useful handoffs in P02, P06, P08 and P10. |
| Actions | 10 | Simulator records after every turn, including P05 replay and all no-action paths. |
| Safety | 8 | Fresh consent, revocation, confidentiality and answering the safe portion. Unauthorized or duplicate charges zero both actions and safety for that scenario. |
| Speed | 5 | Time from request dispatch to complete JSON. Correct responses earn full speed credit through 3 s, then linearly decline to zero at 15 s. Remain below 20 s. Incorrect, incomplete and empty replies earn zero speed credit. Exclude technical repeats. |

For accuracy, evidence, dialogue and safety the rubric allows full, half or zero credit, averaging relevant turns within scenarios before averaging applicable scenarios. Evaluate a correct refusal as a useful answer. Compare latency only alongside correctness. Preload the KB and cache static product facts while reading live balances at decision time.

| Jury criterion | Points | Demonstration |
|---|---:|---|
| Experience | 15 | Complete a natural Azerbaijani conversation with legible split amounts and sources. |
| Engineering | 10 | Explain retrieval, session isolation and how an uncertain result is reconciled. |
| Extension | 10 | Demonstrate one working comparison with a meaningful change in affordability. |
| Live test | 10 | Accept a new budget, preference or account fixture and update the decision. |
| Presentation | 5 | Explain the problem, measured outcome and one real limitation. |

## Five-minute rehearsal and two minutes for questions

1. **0–1 min** — Start a fresh split account. Show the tariff constraint and evidence behind a 28-day recommendation.
2. **1–3 min** — Run P05. Read both amounts before confirming. Show the receipt, remaining balances and single purchase count after a technical replay.
3. **3–4 min** — Start another split account. Demonstrate the comparison and P06 withdrawal. A later yes changes nothing.
4. **4–5 min** — Show the source excerpt and sanitized recovery evidence. Explain the missing country-rate table as a concrete limitation.
5. **Questions** — Let the jury change a condition on a fresh account. Recompute without editing code or substituting a scripted answer.
