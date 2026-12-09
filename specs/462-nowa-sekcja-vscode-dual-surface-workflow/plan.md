# Technical Implementation Plan: New `#vscode` Section — Dual-Surface Workflow, Code Wiki & MCP

## 1. Code-Graph Discovery & Reuse-First Decision Ladder

Based on the Repository Architecture Map (Code Graph) and targeted inspection of linked modules, the following existing assets and conventions will be reused directly without duplication:

| Need | Decision Ladder Step | Reused Module / Asset | Notes |
| --- | --- | --- | --- |
| Primary CTA URL (`?plan=free`) | Step 2 — Exists in Code Graph | `src/constants/navigation.ts` (`PANEL_REGISTER_FREE_URL`) | Already equals `https://panel.asyncode.ai/en/register?plan=free`. |
| Topbar & Footer navigation link | Step 2 — Exists in Code Graph | `src/constants/navigation.ts` (`NAV_LINKS`) | Already contains `{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }`. Keep untouched to avoid unintended nav regressions. |
| Active section scroll-spy | Step 2 — Exists in Code Graph | `src/hooks/useActiveSection.ts` | Wired via `NAV_SECTION_IDS` in `src/App.tsx`; automatically observes `#vscode` once mounted in DOM. |
| Section reveal animation | Step 2 — Exists in Code Graph | `src/hooks/useSectionFade.ts` | Automatically observes any `.section-fade` section; handles hash jumps and reduced-motion. |
| Monochrome SVG icons | Step 2 — Exists in Code Graph | `src/components/icons/StrokeIcon.tsx` | Shared `StrokeIcon` (used by 15 modules) ensures uniform 1.5px stroke style across all 6 capability cards and surface headers. |
| Stepper keyboard index math | Step 2 — Exists in Code Graph | `src/components/how-it-works/HowStepper.tsx` (`resolveNextStageIndex`) | Pure exported helper already implementing `ArrowRight`/`ArrowDown`/`ArrowLeft`/`ArrowUp`/`Home`/`End` wrap-around navigation. Reuse directly without modifying `HowStepper.tsx`. |
| Window chrome, headers & CTA buttons | Step 2 — Exists in repo CSS | `src/styles/sections.css` & `src/styles/tokens.css` | Reuse `.container`, `.section-pad`, `.section-header`, `.section-eyebrow`, `.section-heading`, `.section-lead`, `.how-window`, `.how-window-bar`, `.how-window-dots`, `.how-window-dot`, `.how-window-title`, `.how-window-note`, `.cta-btn`, `.cta-btn-secondary`. |
| New `#vscode` styles | Step 5 + Pillar 8 (Stop-Growth) | New `src/styles/vscode-workflow.css` imported in `src/main.tsx` | `src/styles/sections.css` is **4,031 lines** (far above the ~800–1000 line soft cap). Following the exact `src/styles/differentiators.css` convention, isolate all `#vscode` styles in a dedicated stylesheet. |

## 2. File-Size & Anti-God-Object Strategy (Pillar 8)

- **`src/styles/sections.css` (4,031 lines)**: **DO NOT MODIFY**. Create `src/styles/vscode-workflow.css` and register it in `src/main.tsx`.
- **`src/App.tsx` (192 lines)**: Thin wiring only — add `import VsCodeWorkflow from './components/VsCodeWorkflow';` and render `<VsCodeWorkflow />` directly between `<AiAssistantShowcase />` and `<HowItWorks />`.
- **Modular SRP Decomposition** (mirrors `src/components/how-it-works/` and `src/components/cost-control/`):
  1. `src/constants/vscodeWorkflow.tsx` — Pure data definitions, TypeScript interfaces, step content (`01`–`04`), capability cards (`6` items), and `StrokeIcon` SVG path fragments.
  2. `src/components/vscode-workflow/DualSurfaceWalkthrough.tsx` — Focused interactive 4-step split-screen walkthrough (state, roving tabindex, keyboard navigation via `resolveNextStageIndex`, synchronized Left Web / Right VS Code panes).
  3. `src/components/VsCodeWorkflow.tsx` — Clean section shell assembling header, `<DualSurfaceWalkthrough />`, 6-card capability grid, and CTA bar.
  4. `src/styles/vscode-workflow.css` — Token-only responsive & Light/Dark styles.

## 3. Detailed Component & Data Contracts

### 3.1 `src/constants/vscodeWorkflow.tsx`
- Types:
  - `export interface VsCodeSurfaceItem { readonly label: string; readonly detail: ReactNode; readonly tone?: 'default' | 'brand' | 'success' | 'warning' | 'info'; }`
  - `export interface VsCodeSurfacePane { readonly roleLabel: string; readonly surfaceTag: string; readonly windowTitle: string; readonly windowNote: string; readonly headline: string; readonly summary: ReactNode; readonly items: readonly VsCodeSurfaceItem[]; readonly actionChips: readonly string[]; }`
  - `export interface VsCodeWorkflowStep { readonly id: 'submit' | 'supervise' | 'execute' | 'review'; readonly number: '01' | '02' | '03' | '04'; readonly label: string; readonly shortDesc: string; readonly syncBadge: string; readonly web: VsCodeSurfacePane; readonly vscode: VsCodeSurfacePane; }`
  - `export interface VsCodeCapabilityCard { readonly id: string; readonly eyebrow: string; readonly title: string; readonly description: ReactNode; readonly chips: readonly string[]; readonly icon: ReactNode; }`
- Constants:
  - `VSCODE_WORKFLOW_STEPS`: 4 entries (`01`–`04`) strictly matching FR-002 with semantic `<code>` elements (`spec.md`, `ui-spec.md`, `awaiting_user_input`, `git worktree`, `SSE`, `asyncode-worktree://`, `*.asyncode.dev`).
  - `VSCODE_CAPABILITIES`: 6 entries strictly matching FR-003 (`ZERO GIT STASH`, `5-SECOND DELEGATION`, `COLLISION PROTECTION`, `MULTI-PROJECT COCKPIT`, `CODE WIKI & CODEBASE Q&A`, `WORKS WITH YOUR AI STACK`) with semantic `<code>` tokens (`asyncode-worktree://`, `Cmd+Alt+A`, `Ctrl+Alt+A`, `SSE`, `asyncode-wiki://`, `@sfaas/mcp-server`, `7 stdio tools`).

### 3.2 `src/components/vscode-workflow/DualSurfaceWalkthrough.tsx`
- Manages `activeIndex` state (`useState(0)`) and `tabRefs` (`useRef<(HTMLButtonElement | null)[]>([])`).
- Keyboard handler ignores `altKey || ctrlKey || metaKey`, handles `Enter`/`Space`, and delegates directional/boundary keys to `resolveNextStageIndex(event.key, index, VSCODE_WORKFLOW_STEPS.length)` imported from `../how-it-works/HowStepper`.
- Focuses newly selected tab with `tabElement?.focus({ preventScroll: true })`.
- Renders:
  - `<div className="vscode-tablist" role="tablist" aria-label="Dual-surface workflow steps">` containing 4 `<button type="button" role="tab">` elements (`id="vscode-tab-01"`..`04`, `aria-controls="vscode-panel-01"`..`04`, `aria-selected`, roving `tabIndex`).
  - Active `<div id={...} role="tabpanel" aria-labelledby={...} className="vscode-split-panel" data-step={activeStep.number}>`:
    - Subtle sync header bar showing step number, step label, and sync badge (`Web ↔ VS Code`).
    - Two-column `.vscode-split-grid` (`minmax(0, 1fr) minmax(0, 1fr)` on desktop `>= 1024px`, single column `< 1024px`):
      - Left `<article className="how-window vscode-surface-pane" data-surface="web">`: `.how-window-bar`, role badge `Product Owner / Client (Web)`, `<h3>` pane headline, summary, structured activity rows (`<ul className="vscode-surface-list">`), and action/status chips.
      - Right `<article className="how-window vscode-surface-pane" data-surface="vscode">`: `.how-window-bar`, role badge `Engineer / Tech Lead (VS Code)`, `<h3>` pane headline, summary, structured activity rows, and action/status chips.
- Zero inline `style` attributes; zero `h5`/`h6`.

### 3.3 `src/components/VsCodeWorkflow.tsx`
- Renders `<section id="vscode" className="section-vscode section-pad section-fade" aria-labelledby="vscode-heading">`.
- Contains:
  1. `.section-header` (Eyebrow `VS CODE EXTENSION · MCP · CODE WIKI`, `h2#vscode-heading`, `.section-lead`).
  2. `<DualSurfaceWalkthrough />`.
  3. `<ul className="vscode-capabilities-grid" aria-label="VS Code Extension, Code Wiki, and MCP capabilities">` rendering the 6 `VSCODE_CAPABILITIES` cards (`StrokeIcon size={20}`, eyebrow, `<h3>`, description, chips).
  4. `<div className="vscode-cta-bar">` with:
     - `<a href={PANEL_REGISTER_FREE_URL} className="cta-btn">Start free ($0)</a>`
     - `<a href="#contact" className="cta-btn-secondary">Book a live demo</a>`

### 3.4 `src/styles/vscode-workflow.css` & `src/main.tsx`
- Import `./styles/vscode-workflow.css` in `src/main.tsx` immediately after `./styles/differentiators.css`.
- Token-only styling:
  - `.section-vscode`: subtle top separator `border-top: 1px solid var(--color-border); background-color: var(--color-bg-soft);` (gives clean visual rhythm between `#ai-assistant` on `--color-bg` and `#how` on `--color-bg`).
  - `.vscode-tablist`: 4-column grid on desktop (`>= 1024px`), 2×2 grid on tablet (`640px–1023px`), 1-column stack on narrow mobile (`< 640px`), with crisp monochromatic active border/surface indicator (`var(--color-fg)` / `var(--color-bg-card)` + subtle brand accent step number).
  - `.vscode-split-grid`: 2 equal columns (`repeat(2, minmax(0, 1fr))`) on `>= 1024px`, 1 column on `< 1024px`. Every grid child has `min-width: 0`.
  - `.vscode-capabilities-grid`: 1 column default (mobile 375px), 2 columns at `@media (min-width: 768px)`, 3 columns (2×3) at `@media (min-width: 1024px)`.
  - `.vscode-cta-bar`: flex row with wrap and gap (`--space-12`), stacks cleanly on mobile.
  - All `code` tokens inside `.section-vscode` enforce `overflow-wrap: anywhere` and `max-width: 100%`.
  - Explicit `@media (prefers-reduced-motion: reduce)` block disabling transitions on `.vscode-tab`, `.vscode-capability-card`, and `.vscode-surface-pane`.

## 4. Blast Radius & Regression Analysis (Pillar 4)

Because `src/App.tsx` is mounted by the full-page regression test suites, inserting `<VsCodeWorkflow />` directly after `<AiAssistantShowcase />` has an explicit, well-bounded blast radius across 4 existing test files:

1. **`tests/page-architecture.test.tsx`**:
   - Line 33–36: update canonical `main > section` IDs array to insert `'vscode'` after `'ai-assistant'`.
   - Line 45: remove `if (href === '#vscode') continue; // forward-declared anchor, section ships later` so `#vscode` is verified like every other internal anchor.
2. **`tests/landing-page-ui.test.tsx`**:
   - Lines 72–73 & 124: remove `FORWARD_DECLARED_ANCHORS` skip for `'vscode'`.
   - Lines 100–112: update ordered `sectionIds` array to insert `'vscode'` after `'ai-assistant'`.
   - Lines 141–152: update ordered `main h2` text array to insert `'Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.'` immediately after `'Start from a single ticket—or drop in a full PRD.'`.
3. **`tests/sales-sections.test.tsx`**:
   - Line 996: remove `if (targetId === 'vscode') continue; // forward-declared anchor, section ships later`.
4. **`tests/topbar-navigation.test.tsx`**:
   - Lines 199–225: update the `#vscode` activation test to mount `<App />` directly and query the real `section#vscode` rendered by `<App />` (removing the synthetic dummy `document.createElement('section')` that would otherwise cause a duplicate `id="vscode"`).
   - Lines 235–238: update `activeObserver!.observedElements` length assertion from `8` to `9` and expected IDs array to include `'vscode'` (`['how', 'vscode', 'quality', 'cost-control', 'telemetry', 'proof', 'comparison', 'pricing', 'contact']`).

No production files outside `src/App.tsx`, `src/main.tsx`, and the new `#vscode` modules require modification.

## 5. Verification Strategy (Automated CLI Gates)

1. New dedicated test suite `tests/vscode-workflow.test.tsx`:
   - Verifies section landmark, eyebrow, H2, lead, zero inline styles, zero `h5`/`h6`, and EN-US copy hygiene (no Polish diacritics, no invented metrics).
   - Verifies 4-step Split-Screen Walkthrough default state (`01`), mouse click switching (`01`→`04`), keyboard navigation (`ArrowRight`, `ArrowLeft`, `ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter`, `Space`, modifier-key bypass), ARIA attributes, and rendering of both Web and VS Code panes with all required domain artifacts (`spec.md`, `ui-spec.md`, `git worktree`, `SSE`, `File-Collision Radar`, `asyncode-worktree://`, `*.asyncode.dev`, `Merge PR`, `Checkout in New Local Worktree`).
   - Verifies all 6 capability cards, their icons (`StrokeIcon` 20×20), eyebrows, and technical identifiers (`Cmd+Alt+A`, `Ctrl+Alt+A`, `asyncode-wiki://`, `blast-radius`, `Insight → FR`, `@sfaas/mcp-server`, `7 stdio tools`, Copilot Chat, Cursor, Windsurf, Claude Code, Antigravity).
   - Verifies CTA links (`Start free ($0)` → `https://panel.asyncode.ai/en/register?plan=free`, `Book a live demo` → `#contact`).
   - Verifies CSS contract of `src/styles/vscode-workflow.css` (design tokens only, no hardcoded hex or `monospace`, responsive 3-column desktop / 1-column mobile grid rules, `prefers-reduced-motion: reduce`, overflow protection).
2. Run full automated CLI gates:
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
