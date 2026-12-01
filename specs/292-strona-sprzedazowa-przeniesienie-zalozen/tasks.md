# Tasks #292: Sales landing — Tiered SpecKit, Review/Audit, Telemetry, Live Stream, document-aligned tiers

All paths are worktree-relative. Do the tasks sequentially in one worktree. T003–T006 all append to `src/styles/sections.css` and `tests/sales-sections.test.tsx`, so they are intentionally not marked `[P]`. Every task ends with `npm run typecheck` and the tests it touches green.

## Phase 1 — Core data & cost-control section

- [X] T001 [US1] [C:5] **Document-aligned tiers + KV 78–94% in cost control**:
  - **`src/constants/costControl.tsx`**:
    - Add `SpecTrackLabel` / `SpecTrackFileScope` types and extend `SpecTrack` with `fileScope` and `scopeExamples`.
    - Set `SPEC_TRACKS` exactly per spec FR-010: Fast-Track `[1,4]`, Spec Lite `[5,8]`, Full Spec `[9,10]`, with their artifacts and summaries.
    - Set `KV_CACHE_MIN_PCT = 78` and `KV_CACHE_MAX_PCT = 94`.
    - Extend the `10-LEVEL COMPLEXITY SCALE` mechanism description with the tier → mode mapping.
    - Leave `ROLE_ROUTING_TABLE` untouched.
  - **`src/components/cost-control/TierControl.tsx`**:
    - Bands read `{label} · {fileScope}`.
    - Each track row shows `Tiers a–b` plus `fileScope`.
    - `aria-valuetext` = `Tier N of 10 — {label} ({fileScope})`.
    - Add the `.cost-annotation` paragraph (FR-012 text) right after `.cost-bands`.
  - **`src/styles/sections.css`**:
    - Replace the `.cost-kv-fill[data-kv]` rules with 17 rules covering 78–94.
    - Move `.cost-kv-band` to `inset-inline-start: 78%; inline-size: 16%`.
    - Add the `.cost-annotation` style (muted, `--text-xs`).
  - **`docs/landing-page-brief.md`**: in Section 4B, replace the Fast Track/Lite/Full Spec tier lines, the 85–90% KV lines and the savings line with values matching FR-010/FR-013 (savings ≈ −70% to −85%, illustrative).
  - **`tests/multi-llm-cost-control.test.tsx`**:
    - Update boundary assertions (1, 4, 5, 8, 9, 10) and labels/fileScope/artifacts.
    - Update the KV curve to `[78,80,82,83,85,87,89,90,92,94]` and savings (78→70, 94→85).
    - Update summaries:
      - `Tier 1: Fast-Track · KV cache 78% · Architect skipped`
      - `Tier 4: Fast-Track · KV cache 83% · Architect on Mid-tier`
      - `Tier 7: Spec Lite · KV cache 89% · Architect on Flagship`
      - `Tier 10: Full Spec · KV cache 94% · Architect on Flagship`
      - default `Tier 5: Spec Lite · KV cache 85% · Architect on Mid-tier`
    - Default `aria-valuetext` `Tier 5 of 10 — Spec Lite (2–8 files)`.
    - Active band text, the annotation text, the CSS data-kv rule loop 78–94 and the band offset.
    - Keep the routing-table assertions unchanged.
  - Run `npx vitest run tests/multi-llm-cost-control.test.tsx` and `npm run typecheck`.

- [ ] T002 [US2] [C:4] **Model range guardrails card in Multi-LLM**:
  - Create `src/components/cost-control/ModelRangeCard.tsx` per FR-014:
    - H3 "Model range guardrails";
    - `<ol className="model-scale">` built from the `ModelClass` values `Lightweight`, `Mid-tier`, `Flagship`, with `data-bound="min"` + `<code>minModel</code>` on the first item and `data-bound="max"` + `<code>maxModel</code>` on the last;
    - the explanatory `<p>`;
    - `<ul className="model-facts">` with the 4 facts (providers Anthropic · OpenAI · Google; CLI-first with HTTP API fallback; warm-batching for Fast-Track and Spec Lite; fallback on quotas, rate limits and retired model aliases).
  - Render it in `src/components/MultiLlmCostControl.tsx` inside `.cost-plane-metrics` after `<AgentsReportPreview />`.
  - Add `.cost-range-guard`, `.model-scale` and `.model-facts` styles to `src/styles/sections.css`. Bound markers use `--color-accent-brand` via tokens, falling back to `--brand-primary` until T003 lands. The layout must not overflow at 320 px.
  - Extend `tests/multi-llm-cost-control.test.tsx`: the card renders once, has the 3 scale items in order, `minModel`/`maxModel` code tokens and the 4 facts, and contains no `a`/`button`.
  - Update the `multiLlmCodeTokens` expectation in `tests/landing-page-ui.test.tsx` if it asserts an exact list.

## Phase 2 — Theme accents

- [ ] T003 [US7] [C:4] **Semantic accent tokens for Light & Dark**:
  - In `src/styles/tokens.css`, add `--color-accent-brand`, `--color-accent-success`, `--color-accent-warning`, `--color-accent-info` and their `-soft` background variants. Define them in both `:root` and `:root[data-theme='light']` with the FR-024 values (each foreground ≥ 4.5:1 against that theme's `--color-bg` / `--color-bg-card`; document the contrast ratios in a CSS comment).
  - In `src/styles/sections.css`, apply the tokens to `.cost-band[data-active='true']`, the `.cost-track[data-active='true'] .cost-track-marker`, `.cost-kv-fill` (brand) and the `ModelRangeCard` bound markers, replacing any T002 fallback.
  - Add a reusable `.roadmap-badge` rule (warning foreground on warning-soft, 1px border, pill radius, mono `--text-xs`) for use in T005.
  - Keep existing non-colour active cues (border/weight).

## Phase 3 — New sections

- [ ] T004 [US1] [C:5] **Tiered SpecKit section `#speckit`**:
  - Create `src/components/TieredSpecKit.tsx` per FR-006–FR-009:
    - section shell (`id="speckit"`, `section-speckit section-pad section-fade`, eyebrow `TIERED SPECKIT`, H2 from the spec, lead);
    - 3 `.speckit-card` items generated from `SPEC_TRACKS`, each with `data-track`, an H3 label, a `.speckit-scope` badge (`fileScope`), `scopeExamples`, artifact `<code>` tokens and the summary;
    - `.speckit-modes` list: Auto classifier, Step 0 Escape Hatch, Manual override;
    - `.speckit-graph` block with H3 "Code Graph & blast radius" and its 3 points.
  - Mount it in `src/App.tsx` between `<HowItWorks />` and `<MultiLlmCostControl />`.
  - Add styles to `src/styles/sections.css`:
    - grid with 1 column below 768 px and 3 columns from 1024 px;
    - scope badge accents (Fast-Track success, Spec Lite info, Full Spec brand) via tokens;
    - eyebrow accent;
    - `overflow-wrap: anywhere` on code tokens.
  - Create `tests/sales-sections.test.tsx` with a `describe('#speckit')`:
    - 3 cards whose labels and file scopes equal the `SPEC_TRACKS` values;
    - Fast-Track summary mentions `T001` and "no ui-spec";
    - Full Spec mentions "Plan Gate";
    - 3 mode items, the Code Graph H3, no `h4–h6`.

- [ ] T005 [US3] [US4] [C:5] **Review & Audit section `#review` + Controlled Telemetry `#telemetry`**:
  - Create `src/components/ReviewAudit.tsx` per FR-015–FR-017:
    - section shell with eyebrow `CROSS-MODEL REVIEW & VISUAL AUDIT` and the spec H2;
    - `.review-loop` `<ol>` with 4 steps (step numbers `01–04` in accent) including `<code>awaiting_user_input</code>`;
    - the `.review-verdict` note;
    - `.audit-checklist` with 4 items;
    - `.preview-envs` with 4 `.db-chip` items (MySQL, PostgreSQL, SQLite, MongoDB) and the private per-branch preview text with `<code>*.asyncode.dev</code>`.
  - Repurpose `src/components/ProductVisuals.tsx` per FR-018–FR-020:
    - `id="telemetry"`, `aria-labelledby="telemetry-heading"`, eyebrow `CONTROLLED TELEMETRY`, H2 unchanged;
    - remove the brand-board `<figure>`;
    - add `.telemetry-metric` grid (6 labels, no sample values; the KV item says "typically 78–94%"; `<code>fix_review_issues</code>`);
    - add 4 breakdown chips;
    - reduce `SHOWCASE_CALLOUTS` to Lifecycle Timeline + Token & Cost Ledger;
    - add the `.telemetry-roadmap` Time Points card with `<span className="roadmap-badge">Roadmap</span>` and `aria-describedby` pointing to visually hidden "Planned feature, not yet available.";
    - keep the credibility note.
  - Mount `<ReviewAudit />` after `<MultiLlmCostControl />` and keep `<ProductVisuals />` directly after it in `src/App.tsx`.
  - Grep `src/` and `tests/` for `showcase-heading` / `#showcase` and fix every reference.
  - Add responsive, token-accented styles to `src/styles/sections.css`.
  - Extend `tests/sales-sections.test.tsx`:
    - `#review`: 4 loop steps, `awaiting_user_input`, "different LLM family", 4 audit items, 4 DB chips, `*.asyncode.dev`;
    - `#telemetry`: 6 metrics, 4 breakdown chips, text contains "78–94%", Time Points card contains `.roadmap-badge` with text "Roadmap", no `img` of `board.png` inside `#telemetry`.

- [ ] T006 [US5] [US6] [C:4] **Live Agent Stream `#live-stream` + Pricing model (Platform Fee + BYOK / Managed AI)**:
  - Create `src/components/LiveAgentStream.tsx` per FR-021–FR-022:
    - section shell with eyebrow `LIVE AGENT STREAM` and the spec H2;
    - 3 `.stream-points`;
    - a `<figure className="how-window stream-window">` with `<ol className="stream-log">` of 5–6 lines, each with a `.stream-role[data-role]` label; one line is "You → Developer" guidance; no timestamps, costs or links;
    - `<figcaption>` "Illustrative stream".
  - Mount it after `<ProductVisuals />` in `src/App.tsx`.
  - In `src/components/Pricing.tsx`:
    - add `PRICING_MODEL` (platform-fee, byok, managed-ai) rendered as `<ul className="pricing-model" aria-label="Pricing model">` before `.pricing-grid`;
    - update the lead and the 2 plan points per FR-023;
    - prices stay `Price TBA` / `Custom`.
  - Add styles to `src/styles/sections.css`: stream role colours via tokens; the pricing-model 3-column grid from 1024 px; any line-reveal transition only inside `@media (prefers-reduced-motion: no-preference)`.
  - Extend `tests/sales-sections.test.tsx`:
    - `#live-stream`: 3 points, 5–6 log items, `awaiting_user_input` present, no `a`/`button`/`form` inside the figure;
    - pricing: 3 model items titled Platform Fee / BYOK / Managed AI, no currency amounts (`/[$€£]\s?\d/`).

## Phase 4 — Integration, navigation, copy & regression gate

- [ ] T007 [US7] [C:6] **Navigation, positioning copy and full regression**:
  - **`src/constants/navigation.ts`**: set `NAV_LINKS` to the 7 links per FR-002.
  - **`src/styles/sections.css`**: widen the compact topbar media query from `(min-width: 1024px) and (max-width: 1199px)` to `max-width: 1279px`, tightening gap/font-size as needed.
  - **Copy edits**:
    - `src/components/Hero.tsx`: eyebrow `CONTROLLED, AUDITABLE SPEC-TO-PR FACTORY` and the `HERO_ARCHITECTURE_ITEMS` item per FR-004;
    - `src/components/Comparison.tsx`: the 2 asyncode cells per FR-005.
  - **Verify `src/App.tsx`** renders exactly the FR-001 order.
  - **`tests/landing-page-ui.test.tsx`**:
    - 13 section ids in order;
    - 12 H2 texts in order;
    - `NAV_LINKS` / topbar / footer lists;
    - replace "Pricing after Capabilities" with "Pricing after Comparison";
    - nav href list in the mobile-menu test;
    - allowed percentages (`10%`, savings values `70% 72% 74% 75% 77% 78% 80% 81% 83% 85%`, KV `78%`–`94%`, `78–94%`);
    - telemetry callouts (2);
    - Comparison copy;
    - Hero architecture items.
  - **Add global guards** to `tests/sales-sections.test.tsx` over a full `<App />` render:
    - no `85%+` / `85–90` in the text;
    - no `[style]`;
    - no `h4–h6`;
    - every `#` link resolves;
    - every `--color-accent-*` token is defined in both theme blocks of `src/styles/tokens.css`.
  - **Final gate**:
    - `npm run typecheck`, `npm test`, `npm run build`;
    - `grep -rnE "85%\+|85–90" src docs/landing-page-brief.md` must return no matches.
