# Spec #292: Sales landing — Tiered SpecKit, Cross-Model Review, Telemetry, Live Agent Stream and document-aligned tiers

## Goal

Turn the asyncode.ai single-page landing into a strong sales page. Position the product as **"a controlled, auditable Spec-to-PR factory"**. All page copy stays in **English**. We extend existing sections and data modules (`SPEC_TRACKS`, `COST_CONTROL_MECHANISMS`, `ProductVisuals`, `Pricing`, `NAV_LINKS`) instead of duplicating them. We add four sections: **Tiered SpecKit**, **Cross-Model Review + Visual UI Audit/Previews**, **Controlled Telemetry** (built by repurposing `ProductVisuals`) and **Live Agent Stream**.

The source of truth for product claims is the SFaaS document `docs/go-to-market/system-capabilities-and-core-features.md`. Agents on this project cannot see it, so its key content is quoted in the feature request and in the "Product facts" section below. The repo brief `docs/landing-page-brief.md` is updated to match, so it stays the local source of truth for copy.

## Product facts (canonical content for copy)

1. **Tiered SpecKit**
   - **Fast-Track** (1–4 files): small constant/copy/flag changes and simple bugfixes. It produces a concise spec/plan and a single task `T001`. There is no `ui-spec` unless a Designer is pinned.
   - **Spec Lite** (2–8 files): targeted logic bugfixes and smaller API/UI extensions. It produces a short delta-spec and 1–3 sequential subtasks in one worktree.
   - **Full Spec** (9+ files): new modules, DB migrations, RBAC and multi-module refactors. It uses Epics and a Plan Gate.
   - Mode selection: in `auto` mode a fast LLM classifier picks the mode. The Architect can escalate (Step 0 Escape Hatch). The user can force a mode manually.
2. **Code Graph & blast radius**: the Architect reads the repository architecture before coding and reuses canonical modules (DRY). A wide blast radius routes the task onto the full path and triggers a deeper audit.
3. **Cross-Model Code Review & Self-Healing**:
   - The Reviewer comes from a different LLM family than the Developer.
   - Review focuses on defects, not nitpicks.
   - The first fix runs on a low-cost model. Only unresolved findings escalate.
   - After 2 failed fix loops the task stops in `awaiting_user_input`.
4. **Visual UI Audit & previews**: ephemeral environments with MySQL / PostgreSQL / SQLite / MongoDB. An automated visual audit checks layout, responsiveness, Light/Dark and console errors. Each branch gets a private preview.
5. **Multi-LLM**:
   - Providers: Anthropic, OpenAI, Google, over HTTP APIs and local CLIs (CLI-first with API fallback).
   - A `minModel`–`maxModel` range can be set per project or task.
   - Warm-batching for Fast-Track and Spec Lite.
   - Resilient to quotas, rate limits and retired model aliases, with fallback.
6. **Telemetry**:
   - Gross and net cost, tokens and KV-Cache hit ratio (typical **78–94%**), success rate, `fix_review_issues` rounds, median and P95 duration.
   - Breakdowns per role, stage, model and agent.
   - **Time Points** (before/after comparison of settings changes) is **ROADMAP**. It must carry a "Roadmap" badge and must not be presented as an available feature.
7. **Live Agent Stream**: a real-time stream of agent work and in-flight contact with a running agent.
8. **Pricing model**: **Platform Fee + BYOK / Managed AI**.

## Claim rules (apply to every task)

- No invented metrics, customer logos, testimonials or quotes.
- The only percentage ranges allowed for KV-Cache are **78–94%**. The strings "85%+" and "85–90%" must not appear anywhere in `src/` or `docs/landing-page-brief.md`.
- The derived illustrative input-savings figure in `KvCacheMeter` / brief (computed from the KV value with the existing `CACHED_INPUT_PRICE_RATIO = 0.1`, footnoted as illustrative) is existing behaviour from spec #287 and is kept. No other new numbers are introduced.
- Roadmap items are visibly marked with a "Roadmap" badge.
- Prices stay "Price TBA" / "Custom". We do not publish any amounts.

## User Stories

- **US1 (P1) — Tiered SpecKit explained and demoed correctly**: As a CTO/PO I understand the three spec modes (Fast-Track, Spec Lite, Full Spec), their file ranges, artifacts and how a mode is chosen. The cost-control slider maps tiers 1–4 / 5–8 / 9–10 onto these modes with matching labels.
- **US2 (P1) — Multi-LLM guardrails**: As a buyer worried about AI spend, I see that every project or ticket can be bounded by a `minModel`–`maxModel` range. I also see it is provider-agnostic (Anthropic/OpenAI/Google, CLI-first + API fallback) and resilient (warm-batching, quota/rate-limit/alias fallback).
- **US3 (P1) — Review & Visual Audit**: As an engineering lead I see that every diff is reviewed by a different LLM family, self-heals with capped loops, and is visually audited on an ephemeral multi-DB environment with a private per-branch preview.
- **US4 (P1) — Controlled Telemetry**: As a decision maker I see which cost, quality and time metrics are tracked and how they are broken down. Time Points is clearly marked as Roadmap.
- **US5 (P2) — Live Agent Stream**: As an owner I see that I can watch agents live and contact a running agent mid-flight.
- **US6 (P2) — Pricing model consistency**: As a buyer I understand that pricing = Platform Fee + BYOK or Managed AI, consistently across Pricing and the rest of the page.
- **US7 (P2) — Navigation, order, colour, accessibility**: New sections appear in the top/footer navigation and in the required order. The page uses theme-token colour accents that are correct in Light and Dark (WCAG AA), is responsive, and respects `prefers-reduced-motion`.

## Functional Requirements

### Page structure & navigation (US7)

- **FR-001** `<main>` renders direct child `<section>`s in exactly this order:
  `hero` → `shift` → `capabilities` → `how` → **`speckit`** → `multi-llm` → **`review`** → **`telemetry`** → **`live-stream`** → `comparison` → `use-cases` → `pricing` → `contact`.
  The former `#showcase` section is **repurposed** into `#telemetry` (same component file `src/components/ProductVisuals.tsx`). The id `showcase` no longer exists, and no internal link may point to it.
- **FR-002** `NAV_LINKS` (shared by topbar and footer) becomes, in this order:
  `#how` "How it works", `#speckit` "SpecKit", `#review` "Review", `#telemetry` "Telemetry", `#live-stream` "Live stream", `#comparison` "Comparison", `#pricing` "Pricing".
  Every link resolves to an existing section. "Capabilities" and "Use cases" leave the navigation; their sections remain on the page. The desktop topbar must not overflow at 1024–1279 px: extend the existing compact media query (currently `1024–1199px`) to `1279px` with reduced gap/font size. The mobile menu (<1024 px) is unchanged.
- **FR-003** The page has exactly one H1 and one H2 per section (12 H2 in document order). New sections use H3 as their lowest heading level (no `h4–h6`). Zero inline `style` attributes. No duplicate ids.

### Positioning copy

- **FR-004** The Hero eyebrow becomes `CONTROLLED, AUDITABLE SPEC-TO-PR FACTORY`. The H1 lines stay unchanged. `HERO_ARCHITECTURE_ITEMS` stays at 5 items; the item `'Complexity-based cost optimization'` becomes `'Tiered SpecKit: Fast-Track · Spec Lite · Full Spec'`. No other Hero changes.
- **FR-005** The Comparison table keeps its 4 columns and 7 rows. Copy-only updates in the `asyncode.ai` column:
  - "Complexity-based Multi-LLM cost routing" → `Tiered SpecKit + minModel–maxModel routing (Claude/OpenAI/Gemini)`.
  - "Live Visual UI Audit + Preview URLs" → `Yes (MySQL/PostgreSQL/SQLite/MongoDB + private *.asyncode.dev previews)`. Keep the `<code>` wrapper on `*.asyncode.dev`.

### Tiered SpecKit section `#speckit` (US1)

- **FR-006** New section `src/components/TieredSpecKit.tsx`:
  - attributes: `id="speckit"`, classes `section-speckit section-pad section-fade`, `aria-labelledby="speckit-heading"`;
  - eyebrow `TIERED SPECKIT`;
  - H2 "Process sized to the change—not one heavyweight ritual for every ticket.";
  - lead: one sentence on choosing between three spec modes by scope of change.
- **FR-007** It renders exactly 3 mode cards (`.speckit-card`) **generated from `SPEC_TRACKS`** (no duplicated data). Each card shows:
  - an H3 with the label (`Fast-Track` / `Spec Lite` / `Full Spec`);
  - the file-scope badge (`1–4 files` / `2–8 files` / `9+ files`);
  - typical changes (`scopeExamples`);
  - artifacts as `<code>` (from `artifacts`) and the track summary.
- **FR-008** Below the cards there is a "How the mode is chosen" list of 3 items:
  - **Auto classifier** — a fast LLM classifier picks the mode from the scope of changes;
  - **Step 0 Escape Hatch** — the Architect can escalate to a heavier mode;
  - **Manual override** — you can force a mode per ticket.
- **FR-009** It also contains a "Code Graph & blast radius" block (H3) with 3 points:
  - architecture map read before coding;
  - reuse of canonical modules (DRY);
  - a wide blast radius routes the ticket to Full Spec and a deeper audit.

### Tiers in Multi-LLM cost control `#multi-llm` (US1, US2)

- **FR-010** `SPEC_TRACKS` in `src/constants/costControl.tsx`:

  | id | label | tierRange | fileScope | artifacts | summary |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `fast-track` | `Fast-Track` | `[1, 4]` | `1–4 files` | `spec.md`, `plan.md`, `tasks.md` | `concise spec & plan · single T001 · no ui-spec unless a Designer is pinned` |
  | `lite` | `Spec Lite` | `[5, 8]` | `2–8 files` | `spec.md`, `tasks.md` | `delta-spec · 1–3 sequential subtasks in one worktree` |
  | `full-spec` | `Full Spec` | `[9, 10]` | `9+ files` | `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md` | `Plan Gate · Epic split for multi-module scope` |

  `SpecTrack` gains:
  - `readonly fileScope: '1–4 files' | '2–8 files' | '9+ files'`;
  - `readonly scopeExamples: string`:
    - Fast-Track: "Constants, copy and feature flags; simple bugfixes."
    - Spec Lite: "Targeted logic bugfixes; smaller API or UI extensions."
    - Full Spec: "New modules, DB migrations, RBAC, multi-module refactors and Epics."

  The `label` union type becomes `'Fast-Track' | 'Spec Lite' | 'Full Spec'`. `resolveSpecTrack` keeps its fallback to `SPEC_TRACKS[1]`.
- **FR-011** **The role routing table (`ROLE_ROUTING_TABLE`) is unchanged.** The default tier stays `5` (now Spec Lite). The Epic split decision cue stays at tiers ≥ 9.
- **FR-012** `TierControl` changes:
  - Band labels (`.cost-band`) read `<label> · <fileScope>`, e.g. `Fast-Track · 1–4 files`.
  - Each track row (`.cost-track`) shows the label, the tier range as `Tiers 1–4`, the file scope, artifacts and summary.
  - `aria-valuetext` = `Tier N of 10 — <label> (<fileScope>)`.
  - Directly below the slider ticks/bands there is the annotation `.cost-annotation`: "Illustrative demo. In production, a fast classifier picks the mode from the scope of changes; the Architect can escalate and you can force a mode manually."
  - The summary output keeps its format `Tier N: <label> · KV cache X% · Architect <status>`.
- **FR-013** KV-Cache constants: `KV_CACHE_MIN_PCT = 78` and `KV_CACHE_MAX_PCT = 94`. `resolveKvCachePct` keeps its linear formula, which yields for tiers 1–10: `78, 80, 82, 83, 85, 87, 89, 90, 92, 94`. Consequences:
  - `KvCacheMeter` shows "Typical range: 78–94%".
  - The CSS has `.cost-kv-fill[data-kv='NN']` width rules for every integer 78–94 (17 rules, no inline styles).
  - `.cost-kv-band` is positioned at `inset-inline-start: 78%` with `inline-size: 16%`.
- **FR-014** New card `src/components/cost-control/ModelRangeCard.tsx`, rendered inside `.cost-plane-metrics` after `AgentsReportPreview`. It has:
  - an H3 "Model range guardrails";
  - a static 3-step scale `Lightweight → Mid-tier → Flagship` with a visible `<code>minModel</code>` marker on the low end and a `<code>maxModel</code>` marker on the high end, plus text "Set per project or per ticket. Routing never goes below `minModel` or above `maxModel`.";
  - a list of 4 facts:
    1. Providers: Anthropic · OpenAI · Google;
    2. CLI-first with HTTP API fallback;
    3. Warm-batching for Fast-Track and Spec Lite;
    4. Fallback on quotas, rate limits and retired model aliases.

  Model class names reuse the `ModelClass` type (excluding `Skipped`). The 4 `COST_CONTROL_MECHANISMS` labels stay. Only the description of `10-LEVEL COMPLEXITY SCALE` changes, to mention that tiers 1–4 / 5–8 / 9–10 map to Fast-Track / Spec Lite / Full Spec.

### Review & Audit section `#review` (US3)

- **FR-015** New section `src/components/ReviewAudit.tsx`:
  - attributes: `id="review"`, `aria-labelledby="review-heading"`;
  - eyebrow `CROSS-MODEL REVIEW & VISUAL AUDIT`;
  - H2 "A second model hunts defects. A real browser checks the UI.".
- **FR-016** It has a "Self-healing review loop" ordered list (`<ol>`, 4 steps):
  1. Developer implements; a Reviewer from a **different LLM family** audits the diff for defects, not nitpicks;
  2. The first fix runs on a fast, low-cost model;
  3. Only unresolved findings escalate to a stronger model;
  4. After 2 failed fix loops the task pauses in `<code>awaiting_user_input</code>`.

  It also has a "Cross-Model Verdict" note (moved from the old showcase callout): structured findings, severity and verification status before merge.
- **FR-017** It has a "Visual UI Audit" checklist with 4 items: Layout, Responsiveness, Light / Dark themes, Console errors. It also has an "Ephemeral previews" block:
  - DB engine chips `MySQL`, `PostgreSQL`, `SQLite`, `MongoDB`;
  - text about a private preview per branch with `<code>*.asyncode.dev</code>`.

### Controlled Telemetry `#telemetry` (US4)

- **FR-018** `ProductVisuals.tsx` is repurposed:
  - `id="telemetry"`, `aria-labelledby="telemetry-heading"`, class `section-visuals` kept;
  - eyebrow `CONTROLLED TELEMETRY`;
  - H2 stays "Every decision, diff, and cent accounted for.".

  The brand-board `<figure>` is removed (it is not a product visual). The credibility note "Asyncode builds Asyncode." stays.
- **FR-019** A metric grid (`.telemetry-metric`, 6 items, labels only, **no sample values**):
  1. Gross & net cost;
  2. Tokens & KV-Cache hit ratio (with the text "typically 78–94%");
  3. Success rate;
  4. `<code>fix_review_issues</code>` rounds;
  5. Median & P95 duration;
  6. Lifecycle timeline.

  It also has a breakdown line with 4 chips: per role · per stage · per model · per agent. The callouts "Lifecycle Timeline" and "Token & Cost Ledger" are kept as the remaining `.showcase-callout-card`s. "Live Agent Stream" moves to `#live-stream` and "Cross-Model Verdict" moves to `#review`.
- **FR-020** A **Time Points** card (`.telemetry-roadmap`):
  - an H3 "Time Points" and a visible badge `<span class="roadmap-badge">Roadmap</span>`;
  - description: "Compare telemetry before and after a settings change — e.g. a new model range or spec mode.";
  - the card has `aria-describedby` pointing to visually hidden text "Planned feature, not yet available.".

### Live Agent Stream `#live-stream` (US5)

- **FR-021** New section `src/components/LiveAgentStream.tsx`:
  - attributes: `id="live-stream"`, `aria-labelledby="live-stream-heading"`;
  - eyebrow `LIVE AGENT STREAM`;
  - H2 "Watch agents work—and step in mid-flight.";
  - 3 feature points:
    1. Real-time stream of reasoning, tool calls and test runs;
    2. Contact a running agent: send guidance mid-flight without restarting the ticket;
    3. Q&A checkpoints: agents pause on `<code>awaiting_user_input</code>` instead of guessing.
- **FR-022** A static, illustrative stream mock (`<figure>` with `<figcaption>` "Illustrative stream"). It is a `<ol class="stream-log">` of 5–6 lines with role labels (Architect / Developer / You / Reviewer) and **no timestamps, durations, costs or client names**. One line is user guidance ("You → Developer: reuse the existing validator"). No interactive elements (`form`, `button`, `a`) and no animation unless `prefers-reduced-motion: no-preference`.

### Pricing (US6)

- **FR-023** `Pricing.tsx`:
  - The lead becomes "Every plan combines a Platform Fee with your choice of AI billing. Final pricing will be announced."
  - Above the plan grid, a `.pricing-model` block (`aria-label="Pricing model"`) has 3 items:
    1. **Platform Fee** — the orchestration platform: pipeline, reviews, previews, telemetry;
    2. **BYOK** — bring your own provider keys or local CLI subscriptions; AI usage is billed by your provider;
    3. **Managed AI** — AI usage provisioned and billed through asyncode.ai.
  - Prices stay `Price TBA` / `Custom`. Plan point copy is updated where needed for consistency:
    - Starter: "Token and cost telemetry per step" → "Cost, token and KV-Cache telemetry per step";
    - Pro: "Complexity-based multi-LLM routing" → "Tiered SpecKit with minModel–maxModel routing".

    No new plan is added.

### Colour, accessibility, motion (US7)

- **FR-024** Drop strict monochrome with semantic accent tokens defined in **both** `:root` and `:root[data-theme='light']` in `src/styles/tokens.css`:
  - `--color-accent-brand`;
  - `--color-accent-success`;
  - `--color-accent-warning`;
  - `--color-accent-info`;
  - their `*-soft` background variants.

  Suggested values:
  - Dark: brand `#8ea2ff`, success `#4ade80`, warning `#fbbf24`, info `#38bdf8`.
  - Light: brand `#2f5bff`, success `#15803d`, warning `#b45309`, info `#0369a1`.

  Each foreground accent must reach ≥ 4.5:1 against `--color-bg` and `--color-bg-card` of its theme.
- **FR-025** Accents are applied only through these tokens (no hard-coded hex in `sections.css` for new rules):
  - section eyebrows of new sections;
  - mode-card file-scope badges (Fast-Track = success, Spec Lite = info, Full Spec = brand);
  - active `.cost-band` / `.cost-track` marker;
  - `.cost-kv-fill` (brand);
  - review-loop step numbers;
  - DB chips;
  - `.roadmap-badge` (warning);
  - stream role labels.

  Active state is never conveyed by colour alone; existing border/weight cues stay.
- **FR-026** New sections are responsive:
  - single column below 768 px;
  - 3-column mode cards / 2–3-column grids from 1024 px;
  - no horizontal overflow at 320 px (long tokens use `overflow-wrap: anywhere`).

  Any new transition/animation is wrapped in `@media (prefers-reduced-motion: no-preference)`. New sections use `section-fade`, which already respects reduced motion.

## Non-functional

- No new npm dependencies. React 18 + plain CSS (`src/styles/sections.css`, `tokens.css`) only.
- Static content only; no network calls; SSR-safe (no `window` access at render).
- `npm run typecheck`, `npm test` and `npm run build` pass.

## Acceptance Criteria

- [ ] AC-1: The section order in `<main>` matches FR-001. Topbar and footer nav show the 7 links from FR-002, all resolving.
- [ ] AC-2: The slider shows Fast-Track for tiers 1–4, Spec Lite for 5–8 and Full Spec for 9–10, with `1–4 files` / `2–8 files` / `9+ files` visible, plus the illustrative annotation. The routing table is unchanged.
- [ ] AC-3: KV-Cache reads 78–94% everywhere. `grep -rnE "85%\+|85–90" src docs/landing-page-brief.md` returns nothing.
- [ ] AC-4: Time Points has a visible "Roadmap" badge.
- [ ] AC-5: Pricing shows Platform Fee + BYOK / Managed AI. There are no price amounts, invented metrics, logos or testimonials.
- [ ] AC-6: `tests/multi-llm-cost-control.test.tsx`, `tests/landing-page-ui.test.tsx` and the new `tests/sales-sections.test.tsx` pass, together with the full suite, `typecheck` and `build`.

## Manual QA checklist (human / `visual_ui_review` stage only — not developer tasks)

- Light and Dark: accent colours legible; Roadmap badge, file-scope badges and active band are distinguishable.
- Topbar at 1024, 1180 and 1280 px: 7 links plus actions fit on one row without overlap.
- 320 / 768 / 1440 px: no horizontal scroll in `#speckit`, `#review`, `#telemetry`, `#live-stream`, `#pricing`.
- OS "reduce motion" on: no fade or animation in the new sections.
- Slider keyboard: Home → "Fast-Track · 1–4 files", End → "Full Spec · 9+ files".
