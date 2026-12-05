# Plan (Lite): 388 How it works differentiators

## Reuse (Code Graph)
- `src/constants/howItWorks.tsx` (HUB, 8 consumers, 299 lines) is the single data source: extend the existing `HowStageContract` and add `HOW_PILLARS`.
- `src/components/how-it-works/StageContract.tsx` is already rendered by **both** `HowStepper` and `HowStageList`. Render the edge layer here, so neither layout file needs edits.
- `src/components/icons/StrokeIcon.tsx` provides the pillar icons. Reuse `.section-header` and the chip/`code` styles.
- No new dependency and no new component file (pillars render inline in `HowItWorks.tsx`, which has a single use, per the Rule of Three).

## Changes (Before → After)
1. `src/constants/howItWorks.tsx`
   - Before: `HowStageContract { you; factory; artifacts }`.
   - After: add `readonly edge: HowStageEdge`, where `HowStageEdge { readonly agent: string; readonly gate: ReactNode; readonly vsOneshot: string }`. Fill `edge` for the 4 `HOW_STAGES` with the spec FR-002 copy (use `<code>` for `ui-spec.md` and `*.asyncode.dev`).
   - Add `export interface HowPillar { id; label; title; description: ReactNode; icon: ReactNode }` and `export const HOW_PILLARS` (3 items, FR-003; ids `multi-model`, `optimised-setup`, `tune-with-ai`).
2. `src/components/how-it-works/StageContract.tsx`: after the `<dl className="how-contract">`, render `<ul className="how-edge" aria-label="What sets this step apart">` with 3 `<li className="how-edge-item" data-kind="agent|gate|oneshot">`, each holding `<span className="how-edge-label">` and `<span className="how-edge-value">`. Return a fragment, so `.how-contract` selectors stay valid.
3. `src/components/HowItWorks.tsx`: new eyebrow `MULTI-MODEL SOFTWARE FACTORY`, the new H2 and lead (FR-001). Then `<ul className="how-pillars" aria-label="Why the factory beats a oneshot">` that maps `HOW_PILLARS` to `<li className="how-pillar">`, placed between the header and the stepper/list.
4. `src/styles/sections-flow.css` (682 lines, stays under 800): add `.how-edge*` (chips/rows that wrap, the `oneshot` item in a muted tone) and `.how-pillars` (grid with 1 column by default, `repeat(3,1fr)` at `@media (min-width:1024px)`). Use only existing tokens (no new colours). Light and dark come from the existing CSS variables.
5. 4B shortening:
   - `src/components/AdaptiveCostEngine.tsx`: remove the `<ul className="multi-llm-grid">` block and the `COST_CONTROL_MECHANISMS` import.
   - `src/constants/costControl.tsx` (HUB): remove `CostControlMechanism` and `COST_CONTROL_MECHANISMS`, and `CACHED_INPUT_PRICE_RATIO` only if nothing else uses it (check with grep).
   - `src/styles/sections.css`: remove the now-orphaned `.multi-llm-*` rules (grep confirms there are no other users).
   - `src/components/cost-control/ModelRangeCard.tsx`: drop the `'CLI-first with HTTP API fallback'` entry from `MODEL_RANGE_FACTS`.

## Blast radius & tests
- `howItWorks.tsx` consumers (`HowStepper`, `HowStageList`, `ArtifactPanel`, `ArtifactMock`, `costControl.tsx`): this change only adds fields, and `tsc` enforces `edge` on every stage.
- `tests/how-it-works.test.tsx`: update the header asserts (L373–385). Add asserts for 4×3 `.how-edge-item` in the list and stepper modes, 3 `.how-pillar` before `.how-stepper`/`.how-list`, and that the constitutions panel is still there.
- `tests/multi-llm-cost-control.test.tsx`: remove the asserts for `COST_CONTROL_MECHANISMS` (L18, L54), `.multi-llm-grid` (L463, L581) and the CLI-first fact (L642). Add `expect(section.querySelector('.multi-llm-grid')).toBeNull()`.
- `tests/how-stepper.test.tsx`, `tests/landing-page-ui.test.tsx` and `tests/sales-sections.test.tsx` are regression only. The CLI-first strings there belong to `#comparison`/`#pricing` and stay as they are.
- Gates: `npm run typecheck` (or `tsc --noEmit`), `npx vitest run`, `npm run build`.
