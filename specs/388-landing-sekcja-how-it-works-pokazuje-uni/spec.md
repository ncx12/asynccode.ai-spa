# Spec (Lite): How it works shows what makes asyncode.ai different

**Branch**: 388-landing-sekcja-how-it-works-pokazuje-uni · **Complexity**: MEDIUM · **UI Scope**: YES · **Mode**: Spec Lite

## Problem
The `#how` section (`src/components/HowItWorks.tsx`) reads like a generic pipeline ("…PR in four steps"). It does not show why the factory beats a single-model oneshot or plain SpecKit. The multi-model / cost messages are only in section 4B (`#cost-control`, `src/components/AdaptiveCostEngine.tsx`), further down the page and partly repeated there.

## Requirements
- **FR-001 Header**: replace the eyebrow, H2 and lead so they talk about a multi-model, multi-role factory instead of "four steps". H2: "Not one model guessing. A team of specialised agents, each checked by another." The lead names the Architect → Designer → Developer → Reviewer roles (`<code>`), Claude · GPT · Gemini, and keeps `<strong>Factory Constitutions</strong>`.
- **FR-002 Per-step edge layer**: each of the 4 steps shows 3 labelled items in both layouts (desktop stepper and mobile list): **Agent** (role + model class/family), **Gate** (quality gate) and **vs oneshot** (one short line). Copy:
  - 01 Agent `AI Intake · lightweight model` · Gate `Complexity score 1–10 → SpecKit mode picked automatically` · vs oneshot `Gaps and questions resolved before a single code token.`
  - 02 Agent `Architect + Designer · model class routed by tier` · Gate `Code Graph + ui-spec.md contract` · vs oneshot `A reviewed plan exists before any code.`
  - 03 Agent `Developers · parallel git worktrees` · Gate `Deterministic test gate before any LLM review` · vs oneshot `Broken builds never reach review.`
  - 04 Agent `Reviewer · different LLM family than the Developer` · Gate `Visual audit on a live *.asyncode.dev preview` · vs oneshot `A second model reviews, not the author; fix loops capped at 2.`
- **FR-003 Three pillars** (cards shown right below the header, above the stepper/list):
  1. **Multi-model by design**: Claude · GPT · Gemini, routed by complexity 1–10. The Reviewer always comes from a different LLM family than the Developer.
  2. **Optimised from day one**: tuned default agent pools, SpecKit mode (Fast-Track / Spec Lite / Full Spec) picked automatically, 2-loop fix caps and budget guardrails, CLI-first with automatic API fallback.
  3. **Tune it with AI**: the AI Assistant and AI Telemetry Analyst turn cost, model and quality recommendations into ready Feature Requests or settings changes.
- **FR-004 Shorten 4B**: remove the `COST_CONTROL_MECHANISMS` card grid (`.multi-llm-grid`) from `#cost-control`. Its content (vendor mix, 10-level scale, loop caps, CLI-first, deterministic gate) now lives in `#how` or is already covered by `KvCacheMeter` and `QualityGate`. Also remove the `CLI-first with HTTP API fallback` fact from `ModelRangeCard`. The slider, tracks, routing table, KV cache meter and report stay.
- **FR-005**: all copy is in English and uses only shipped facts (`docs/landing-page-brief.md`, existing constants). No specific model is promised per role.

## Business invariants / edge cases
- Each step shows at least 1 item that oneshot/SpecKit does not have (FR-002 Gate + vs oneshot).
- Mobile `<1024px` (HowStageList) and desktop tabs (HowStepper) render the same edge content, because both use `StageContract`.
- Pillars stack to 1 column on mobile and sit in 3 columns from ≥1024px. No horizontal overflow at 360px.
- `#how-heading` id, `aria-labelledby`, stepper ARIA and the constitutions panel stay unchanged.
- No mini comparison table: a full comparison matrix already exists in `#comparison`, so adding one here would duplicate it (the optional item from the brief is dropped on purpose).
- `prefers-reduced-motion`: the new elements are static (no new animations).

## QA scenarios (manual, for the human / visual_ui_review — not developer tasks)
1. Desktop 1440px: the header, 3 pillars and stepper of step 01 with Agent/Gate/vs oneshot are visible without scrolling to `#cost-control`.
2. Click tabs 01→04: the edge items change with each step and stay readable in light and dark themes.
3. Mobile 375px: each list stage shows the edge rows under the contract. The pillars stack with no overflow.
4. `#cost-control`: no "NO VENDOR LOCK-IN / TIERED ESCALATION" cards. The slider and report still work.
5. Read all of `#how` aloud: there is no claim that is missing from the brief.
