# Plan #292: Sales landing — Tiered SpecKit, Review/Audit, Telemetry, Live Stream, document-aligned tiers

## Tech context

- Stack: Vite 5 + React 18 + TypeScript 5, plain CSS:
  - `src/styles/tokens.css` — theme tokens for `:root` (dark) and `:root[data-theme='light']`;
  - `src/styles/sections.css` — section styles;
  - `src/styles/globals.css`.
- Tests: Vitest 2 + jsdom (`tests/*.test.tsx`, rendered with `react-dom/client` + `act`, and CSS parsed as text, see `readSectionsCss()` in `tests/multi-llm-cost-control.test.tsx`).
- Gates: `npm run typecheck`, `npm test`, `npm run build`.
- No new dependencies (Decision Ladder step 3/4: native HTML lists/`<figure>`/`<code>`, existing CSS token system, existing `StrokeIcon`).

## Code Graph analysis & reuse decisions

| Need | Existing module (reuse / extend) | Decision |
| :--- | :--- | :--- |
| Tier → spec mode mapping, labels, artifacts | `src/constants/costControl.tsx` (`SPEC_TRACKS`, `SpecTrack`, `resolveSpecTrack`, hub: imported by 7) | **Extend** `SpecTrack` with `fileScope` + `scopeExamples`. Change ranges/labels/artifacts. The single source of truth feeds both `TierControl` and the new `TieredSpecKit` section (DRY). |
| KV range | `KV_CACHE_MIN_PCT/MAX_PCT`, `resolveKvCachePct` | Change constants to 78/94. The formula stays. `KvCacheMeter` already reads the constants. |
| Slider UI | `src/components/cost-control/TierControl.tsx` | Extend: band text, track row, `aria-valuetext`, annotation. |
| Model range guardrail | `ModelClass` type in `costControl.tsx` | New small presentational `ModelRangeCard.tsx` in `cost-control/`. It is a real new UI block, not a wrapper. Its static copy stays inside the component (single use, Rule of Three). |
| Live Stream / Cross-Model Verdict / Ledger callouts | `src/components/ProductVisuals.tsx` (`SHOWCASE_CALLOUTS`) | **Repurpose** `ProductVisuals` into `#telemetry`. Move the Live Stream callout content to the new `#live-stream` and the Cross-Model Verdict content to `#review`, with no duplication. |
| Navigation | `src/constants/navigation.ts` (`NAV_LINKS`, used by `App.tsx` + `Footer.tsx`) | Edit the array only. Both consumers update automatically. |
| Pricing | `src/components/Pricing.tsx` (`PRICING_PLANS`) | Extend with a static `PRICING_MODEL` array + block. Adjust 2 plan points. |
| Section shell / reveal | `.section-pad`, `.section-fade`, `.section-header`, `.section-eyebrow`, `.section-heading`, `.section-lead`; reveal observer in `App.tsx` | Reuse as-is for the 3 new sections. No new hooks. |
| Icons | `src/components/icons/StrokeIcon.tsx` | Reuse if icons are needed (optional). |
| Window/mock chrome | `.how-window*`, `.how-mock-block` classes already used by `AgentsReportPreview` | Reuse for the Live Stream mock frame. |
| Colour | `tokens.css` (`--brand-primary`, `--color-accent` …) | Add semantic accent tokens (`--color-accent-brand/success/warning/info` + `-soft`) in both themes. Do not hard-code hex in `sections.css`. |

### Rejected alternatives

- A separate `src/constants/speckit.ts` duplicating tracks: rejected, because it would duplicate `SPEC_TRACKS`.
- Keeping `#showcase` alongside `#telemetry`: rejected, because it would duplicate content and break the required order.
- Interactive min/max model picker: rejected as overengineering. The spec requires only a visual explanation.
- Raising the hamburger breakpoint to 1280 px: rejected. It changes `App.tsx` resize logic and tests. Extending the existing compact `1024–1199px` media query to `1279px` is enough.

## Blast radius & regressions

- `costControl.tsx` (hub, 7 importers):
  - Consumers: `MultiLlmCostControl.tsx` (`formatCostSummary` uses `track.label` — new labels flow through), `TierControl.tsx`, `KvCacheMeter.tsx`, `AgentsReportPreview.tsx` (renders `track.label` + `artifacts` — Fast-Track now shows 3 artifacts), `IntakeAssistantCard.tsx`, `RoleRoutingList.tsx`, new `TieredSpecKit.tsx`, new `ModelRangeCard.tsx`.
  - The label type union changes. `tsc` will flag any hard-coded old labels.
  - Tests:
    - `tests/multi-llm-cost-control.test.tsx` — boundaries, KV curve `[78,80,82,83,85,87,89,90,92,94]`, savings, summaries, `aria-valuetext`, CSS data-kv rules 78–94, band position;
    - `tests/landing-page-ui.test.tsx` — allowed percentages, multi-llm code tokens.
- `navigation.ts` → `App.tsx` topbar + `Footer.tsx`. Tests: `landing-page-ui.test.tsx` nav assertions, including "Pricing after Capabilities", which must be rewritten as "Pricing is last, after Comparison".
- `App.tsx` section composition. Tests:
  - `landing-page-ui.test.tsx` — section ids, 12 H2 list, internal-anchor resolution, inline styles;
  - `scroll-parallax`, `audit-pipeline`, `how-it-works` — render USP/HowItWorks standalone. Unaffected, but run the full suite.
- `ProductVisuals.tsx` id change `showcase` → `telemetry`:
  - grep `#showcase` / `showcase-heading` across `src/` and `tests/`;
  - the `landing-page-ui` showcase callouts assertion changes to 2 callouts.
- `sections.css`: new rules are appended in a clearly commented block per section. Existing `.cost-kv-fill[data-kv]` rules are replaced (78–94). The compact topbar media query widens to 1279 px. The existing reduced-motion media block is extended for new transitions.
- `docs/landing-page-brief.md`: update the Section 4B lines about Fast Track/Lite/KV 85–90% so the brief does not contradict the page.

## Design of new/changed modules

### `src/constants/costControl.tsx`

```ts
export type SpecTrackLabel = 'Fast-Track' | 'Spec Lite' | 'Full Spec';
export type SpecTrackFileScope = '1–4 files' | '2–8 files' | '9+ files';
export interface SpecTrack {
  readonly id: SpecTrackId;
  readonly label: SpecTrackLabel;
  readonly tierRange: readonly [ComplexityTier, ComplexityTier];
  readonly fileScope: SpecTrackFileScope;
  readonly scopeExamples: string;
  readonly artifacts: readonly string[];
  readonly summary: string;
}
```

Values follow the spec FR-010 table exactly. `KV_CACHE_MIN_PCT = 78`, `KV_CACHE_MAX_PCT = 94`. Mechanism `10-LEVEL COMPLEXITY SCALE` description is extended with "Tiers 1–4 run Fast-Track, 5–8 Spec Lite, 9–10 Full Spec."

### `TierControl.tsx`

- band: `{label} · {fileScope}`;
- track row: name, `Tiers a–b`, `fileScope`, artifacts, summary;
- `<p className="cost-annotation">` after `.cost-bands`;
- `aria-valuetext={`Tier ${tier} of ${MAX} — ${track.label} (${track.fileScope})`}`.

### `ModelRangeCard.tsx` (new, `cost-control/`)

Static. `.cost-card.cost-range-guard` containing:
- H3 "Model range guardrails";
- `<ol className="model-scale">` of 3 `ModelClass` items, where the first carries `data-bound="min"` with a `<code>minModel</code>` tag and the last `data-bound="max"` with a `<code>maxModel</code>` tag;
- explanatory `<p>`;
- `<ul className="model-facts">` (4 facts from FR-014).

Rendered in `MultiLlmCostControl.tsx` inside `.cost-plane-metrics` after `AgentsReportPreview`.

### `TieredSpecKit.tsx` (new)

- `SPEC_TRACKS.map` → `<li className="speckit-card" data-track={id}>` with H3, `.speckit-scope` badge, `scopeExamples`, artifacts `<code>`, summary;
- `<ul className="speckit-modes">` with 3 mode-selection items (local const, single use);
- `.speckit-graph` block with H3 "Code Graph & blast radius" + 3 points.

### `ReviewAudit.tsx` (new)

- `<ol className="review-loop">` (4 steps, step numbers `01–04`) + `.review-verdict` note;
- `.audit-checklist` (4 items);
- `.preview-envs` with DB chips (`<li className="db-chip">`) and the preview text with `<code>*.asyncode.dev</code>`.

### `ProductVisuals.tsx` → Controlled Telemetry

- id/heading ids changed;
- figure removed;
- `TELEMETRY_METRICS` (6) + `TELEMETRY_BREAKDOWNS` (4) local consts;
- `SHOWCASE_CALLOUTS` reduced to Lifecycle Timeline + Token & Cost Ledger;
- `.telemetry-roadmap` card with `.roadmap-badge`.

The exported component name `ProductVisuals` stays, to avoid churn in imports.

### `LiveAgentStream.tsx` (new)

- 3 feature points (`.stream-points`);
- `<figure className="how-window stream-window">` + `<ol className="stream-log">` lines with a `<span className="stream-role" data-role=…>` label + text;
- `<figcaption>` "Illustrative stream".

### `Pricing.tsx`

- `PRICING_MODEL: readonly { id: 'platform-fee' | 'byok' | 'managed-ai'; title; description }[]` rendered as `<ul className="pricing-model" aria-label="Pricing model">` before `.pricing-grid`;
- lead + 2 plan points updated.

### `App.tsx` / `navigation.ts`

- import + place `TieredSpecKit`, `ReviewAudit`, `LiveAgentStream` in the FR-001 order;
- `NAV_LINKS` per FR-002.

### Hero / Comparison

Copy-only edits per FR-004/FR-005.

### Styles

- `tokens.css`: accent tokens in both themes (FR-024).
- `sections.css`:
  - new blocks `/* ── #speckit ── */`, `/* ── #review ── */`, `/* ── #telemetry ── */`, `/* ── #live-stream ── */`, `/* ── pricing model ── */`, `/* ── model range ── */`;
  - grids via `display: grid` with `@media (min-width: 768px)` / `(min-width: 1024px)`;
  - accents via tokens only;
  - `.roadmap-badge` = warning-soft background + warning foreground + 1px border;
  - `.cost-kv-fill` background → `var(--color-accent-brand)`;
  - compact topbar query `(min-width: 1024px) and (max-width: 1279px)`.

## Test strategy

- `tests/multi-llm-cost-control.test.tsx` (update):
  - track boundaries 1/4/5/8/9/10;
  - labels + `fileScope`;
  - artifacts per track;
  - KV constants 78/94 and curve;
  - savings `resolveInputSavingsPct(78)=70`, `(94)=85`;
  - summaries for tiers 1/4/7/10:
    - `Tier 1: Fast-Track · KV cache 78% · Architect skipped`
    - `Tier 4: Fast-Track · KV cache 83% · Architect on Mid-tier`
    - `Tier 7: Spec Lite · KV cache 89% · Architect on Flagship`
    - `Tier 10: Full Spec · KV cache 94% · Architect on Flagship`
  - default render `Tier 5 of 10 — Spec Lite (2–8 files)`;
  - annotation text;
  - active band text;
  - CSS: 17 data-kv rules 78–94, band at 78%/16%;
  - `ModelRangeCard` renders `minModel`/`maxModel` and 4 facts;
  - the routing-table assertions stay untouched (they prove "routing unchanged").
- `tests/landing-page-ui.test.tsx` (update):
  - section order (13 ids);
  - 12 H2 list;
  - `NAV_LINKS` (7) topbar/footer;
  - Pricing nav position;
  - allowed percentages (10%, 70–85 savings values, 78–94 KV values, `78–94%`);
  - showcase → telemetry callouts;
  - Comparison copy;
  - Hero architecture items.
- `tests/sales-sections.test.tsx` (new), one `describe` per section:
  - `#speckit`: 3 cards from `SPEC_TRACKS`, file scopes, 3 mode items, Code Graph block;
  - `#review`: 4 loop steps, `awaiting_user_input`, 4 audit items, 4 DB chips, `*.asyncode.dev`;
  - `#telemetry`: 6 metrics, 4 breakdown chips, "78–94%", Time Points card containing `.roadmap-badge` = "Roadmap";
  - `#live-stream`: 3 points, stream log 5–6 items, no `a`/`button`/`form` in figure;
  - `#pricing`: 3 pricing-model items, no `$`/`€` amounts;
  - global guards over full `App` render:
    - text has no `85%+` / `85–90`;
    - no `h4–h6`;
    - no `[style]`;
    - tokens.css defines each `--color-accent-*` in both theme blocks;
    - every new transition in sections.css sits inside a `prefers-reduced-motion: no-preference` block (parse via existing CSS helper pattern).
