# Feature Specification: New `#vscode` Section — Dual-Surface Workflow, Code Wiki & MCP

- **Feature Branch**: `462-nowa-sekcja-vscode-dual-surface-workflow`
- **Complexity**: MEDIUM
- **UI Scope**: YES
- **Language**: EN-US (all user-facing copy, labels, and `aria-label` attributes)

## 1. Goal & Product Positioning

Add a dedicated landing page section `<section id="vscode">` showcasing **asyncode.ai**'s Dual-Surface Workflow (**Product Owner / Client in Web ↔ Engineer / Tech Lead in VS Code**), built-in **Code Wiki & Codebase Q&A**, and the companion **MCP Server (`@sfaas/mcp-server`)** as a flagship product differentiator.

The section explains how product stakeholders delegate work from the browser while engineers stay in VS Code to inspect specs, steer agents, review virtual diffs (`asyncode-worktree://`), avoid local branch disruption (zero `git stash`), receive live file-collision protection, monitor multiple remote and local repositories, onboard via Code Wiki (`asyncode-wiki://`), and connect their existing AI coding stack over MCP.

## 2. Placement & Navigation Integration

- Mounted inside `src/App.tsx` directly after `<AiAssistantShowcase />` (`#ai-assistant`) and before `<HowItWorks />` (`#how`).
- Resulting canonical `<main>` section order:
  `hero` → `shift` → `ai-assistant` → `vscode` → `how` → `quality` → `cost-control` → `telemetry` → `proof` → `comparison` → `pricing` → `contact`.
- Resolves the already-declared `#vscode` navigation anchor (`VS Code & MCP` in `src/constants/navigation.ts`) and Hero secondary CTA (`Explore VS Code Extension` in `src/components/Hero.tsx`).
- Active scroll-spy highlighting (`useActiveSection` in `src/App.tsx`) activates `.topbar-nav a[href="#vscode"]` with `.is-active` and `aria-current="location"` whenever `<section id="vscode">` intersects the active viewport band.
- Integrates with `useSectionFade` via the `.section-fade` class.

## 3. Functional Requirements

### FR-001 — Section Shell & Header
- Render `<section id="vscode" className="section-vscode section-pad section-fade" aria-labelledby="vscode-heading">`.
- Header block (`.section-header`):
  - **Eyebrow** (`.section-eyebrow`): `VS CODE EXTENSION · MCP · CODE WIKI`
  - **H2** (`id="vscode-heading"`, `.section-heading`): `Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.`
  - **Lead** (`.section-lead`): Concise EN-US copy explaining that engineers never leave their IDE, review changes with zero `git stash`, get live file-collision protection, monitor remote and local projects together, and navigate architecture with Code Wiki.

### FR-002 — Interactive 4-Step Dual-Surface Split-Screen Walkthrough (01–04)
- Provide a 4-step interactive switcher (`role="tablist"`, `aria-label="Dual-surface workflow steps"`) with steps `01`, `02`, `03`, and `04`, defaulting to step `01` on initial render.
- **Interaction & Keyboard Accessibility**:
  - Clicking any step button activates that step immediately.
  - Keyboard navigation on focused tab buttons supports `ArrowRight`, `ArrowDown` (next step with wrap-around), `ArrowLeft`, `ArrowUp` (previous step with wrap-around), `Home` (step `01`), `End` (step `04`), and `Enter` / `Space` (confirm selection).
  - Active step button has `aria-selected="true"` and `tabIndex={0}`; inactive buttons have `aria-selected="false"` and `tabIndex={-1}` (roving tabindex).
  - Moving steps via keyboard moves focus to the newly activated tab button without triggering unexpected page scroll jumps.
- **Synchronized Split-Screen Panel (`role="tabpanel"`)**:
  - Linked to the active tab via `aria-labelledby` and `aria-controls`.
  - Displays two parallel monochrome surface windows (reusing `.how-window` chrome):
    - **Left pane**: `Product Owner / Client (Web)`
    - **Right pane**: `Engineer / Tech Lead (VS Code)`
  - Includes a subtle synchronization bridge / step context header indicating the active handoff stage.
  - **Canonical 4 Steps**:
    1. **Step `01` — Submit & Scope**:
       - *Left (Web)*: PO submits a Feature Request in the Web panel via AI Intake using plain language, screenshots, or a full PRD, and confirms scope.
       - *Right (VS Code)*: The new Feature Request appears immediately in the VS Code Multi-Project Cockpit sidebar with attached intake context—ready to supervise without switching to a browser.
    2. **Step `02` — Inspect Spec & Steer**:
       - *Left (Web)*: PO tracks architecture progress and answers any `awaiting_user_input` clarification prompts in the shared task thread.
       - *Right (VS Code)*: Engineer opens generated `spec.md` and `ui-spec.md` read-only directly in VS Code tabs, using inline `Reply` and `Swap Agent` actions to steer before implementation runs.
    3. **Step `03` — Isolated Execution & Collision Radar**:
       - *Left (Web)*: PO monitors live stage progress while cloud agents implement and run deterministic test gates.
       - *Right (VS Code)*: Cloud agents execute and verify in an isolated `git worktree` streamed live over `SSE`, while the **File-Collision Radar** alerts the engineer if an agent touches files modified locally—with zero `git stash`.
    4. **Step `04` — Virtual Diff, Preview & Merge / Takeover**:
       - *Left (Web)*: PO reviews the live rendered UI on the per-branch `*.asyncode.dev` preview environment and signs off on acceptance criteria.
       - *Right (VS Code)*: Engineer inspects read-only **Virtual Diffs** (`asyncode-worktree://`) alongside the `*.asyncode.dev` preview, then chooses 1-click **Merge PR** or **Checkout in New Local Worktree** for local continuation.

### FR-003 — 6-Card Capabilities Grid
- Render an unordered list (`<ul className="vscode-capabilities-grid">`) containing exactly 6 capability cards:
  - **Desktop (`>= 1024px`)**: 3 columns × 2 rows (2×3 grid).
  - **Tablet (`768px–1023px`)**: 2 columns × 3 rows.
  - **Mobile (`< 768px`)**: 1 column stacked cleanly down to 375px width with zero horizontal overflow.
- Each card renders a monochrome 20×20 `StrokeIcon`, an uppercase monospace eyebrow, an `<h3>` title, a concise factual EN-US description with semantic `<code>` formatting for technical identifiers, and concise metadata chips:
  1. **Eyebrow**: `ZERO GIT STASH` — **Title**: `Virtual Diffs & 1-Click Worktree Takeover` — Covers read-only `asyncode-worktree://` virtual diffs and `Checkout in New Local Worktree` so local uncommitted work stays untouched.
  2. **Eyebrow**: `5-SECOND DELEGATION` — **Title**: `Code Dispatch & Unified Intake Chat` — Covers keyboard dispatch (`Cmd+Alt+A` / `Ctrl+Alt+A`) from any editor selection plus Unified Intake Chat directly inside VS Code.
  3. **Eyebrow**: `COLLISION PROTECTION` — **Title**: `Live File-Collision Radar` — Covers real-time `SSE` overlap detection warning when cloud agents edit files currently dirty in the engineer's local working tree.
  4. **Eyebrow**: `MULTI-PROJECT COCKPIT` — **Title**: `Monitor Remote & Local Repos Together` — Covers tracking active Feature Requests, pipeline stages, and agent streams across both cloud-connected and local repositories from a single VS Code sidebar.
  5. **Eyebrow**: `CODE WIKI & CODEBASE Q&A` — **Title**: `DeepWiki-Style Onboarding` — Covers virtual `asyncode-wiki://` architecture docs, blast-radius exploration, grounded codebase Q&A, and 1-click `Insight → FR` ticket creation.
  6. **Eyebrow**: `WORKS WITH YOUR AI STACK` — **Title**: `Companion MCP Server` — Covers `@sfaas/mcp-server` exposing `7 stdio tools` for native integration with **Copilot Chat**, **Cursor**, **Windsurf**, **Claude Code**, and **Antigravity**.

### FR-004 — Section CTA Bar
- Render a balanced CTA action bar at the bottom of `<section id="vscode">`:
  - **Primary CTA**: `Start free ($0)` linking to `https://panel.asyncode.ai/en/register?plan=free` (reusing `PANEL_REGISTER_FREE_URL` from `src/constants/navigation.ts`, `.cta-btn`).
  - **Secondary CTA**: `Book a live demo` linking to `#contact` (`.cta-btn-secondary`).

### FR-005 — Design System, Theme Parity & Global Constraints
- **Monochromatic Enterprise Aesthetic**: Use exclusively CSS custom properties from `src/styles/tokens.css` (`--color-bg`, `--color-bg-soft`, `--color-bg-card`, `--color-bg-card-hover`, `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`, `--color-border`, `--color-border-hover`, `--color-accent-*`, `--font-mono`, `--space-*`, `--radius-*`, `--text-*`, `--transition-*`). Zero hardcoded hex colors or raw `monospace` font stacks.
- **Light & Dark Themes**: Automatic parity via `tokens.css` tokens across `:root` (dark) and `:root[data-theme='light']` (light), maintaining WCAG AA >= 4.5:1 contrast for text and badges.
- **Zero Inline Styles**: Zero elements with inline `style` attributes anywhere inside the rendered DOM.
- **Heading Hierarchy**: Strictly `h2` (`#vscode-heading`) → `h3` (walkthrough pane/step titles and capability card titles) → `h4` (if sub-labels are needed). Zero `h5` or `h6` elements.
- **Zero Invented Metrics**: Do not include fabricated percentages, fake benchmark latencies, or unverified ROI claims. Stick strictly to verified product facts and identifiers specified above.
- **Reduced Motion & Responsive Safety**: Disable transitions in `@media (prefers-reduced-motion: reduce)`; enforce `min-width: 0` and `overflow-wrap: anywhere` on `<code>` and URI strings (`asyncode-worktree://`, `asyncode-wiki://`, `@sfaas/mcp-server`) to prevent horizontal scrolling at 375px.

## 4. User Stories

- **US1 (Dual-Surface Workflow Comprehension)**: As a CTO, Tech Lead, or Product Owner visiting asyncode.ai, I want to step through how Web delegation and VS Code supervision stay synchronized across steps 01–04 using mouse or keyboard, so I understand how non-technical and technical roles collaborate without IDE switching or `git stash`.
- **US2 (VS Code, Code Wiki & MCP Capability Discovery)**: As an engineer evaluating asyncode.ai, I want to scan the 6 capability cards (Virtual Diffs, Code Dispatch, File-Collision Radar, Multi-Project Cockpit, Code Wiki & Q&A, Companion MCP Server) cleanly in Light or Dark mode on desktop or mobile, so I can verify compatibility with my existing workflow and AI tools.
- **US3 (Navigation, Conversion & Regression Integrity)**: As a visitor clicking `VS Code & MCP` in the topbar or `Explore VS Code Extension` in the Hero, I want the page to scroll directly to `#vscode` with active navigation highlighting and clear `Start free ($0)` / `Book a live demo` CTAs, without breaking any existing landing page section or test.

## 5. Edge Cases

- **Long URI / Monospace Tokens on 375px Mobile**: Tokens such as `asyncode-worktree://`, `asyncode-wiki://`, `@sfaas/mcp-server`, and `Checkout in New Local Worktree` must wrap cleanly inside `.how-window` panes and capability cards without causing `scrollWidth > clientWidth`.
- **Keyboard Wrap-Around & Modifier Keys**: Pressing `ArrowLeft` on step `01` wraps to step `04`; pressing `ArrowRight` on step `04` wraps to step `01`. Key presses with `Alt`, `Ctrl`, or `Meta` modifiers are ignored so browser/OS shortcuts remain intact.
- **Reduced Motion Preference**: When `prefers-reduced-motion: reduce` is enabled, tab transitions and section fade transitions complete instantaneously with no motion artifacts.
- **Direct URL Hash Load (`/#vscode`)**: Opening `/#vscode` directly or clicking Hero's `Explore VS Code Extension` reveals `#vscode` immediately via `useSectionFade` and lands below the sticky topbar (`scroll-margin-top: var(--topbar-h)`).

## 6. Acceptance Criteria

1. `<section id="vscode">` renders in `src/App.tsx` immediately after `#ai-assistant` and before `#how`, with active scroll-spy highlighting on `.topbar-nav a[href="#vscode"]`.
2. Split-Screen Walkthrough smoothly switches steps `01`–`04` via both mouse clicks and keyboard (`ArrowRight`, `ArrowLeft`, `ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`) with valid ARIA tablist/tabpanel semantics.
3. All 6 capability cards render in a 2×3 grid on desktop and 1 column on mobile, containing all required technical capabilities (`asyncode-worktree://`, `Cmd+Alt+A` / `Ctrl+Alt+A`, File-Collision Radar, Multi-Project Cockpit, `asyncode-wiki://` + blast-radius + `Insight → FR`, `@sfaas/mcp-server` + `7 stdio tools` for Copilot Chat, Cursor, Windsurf, Claude Code, Antigravity).
4. Section CTAs link to `https://panel.asyncode.ai/en/register?plan=free` (`Start free ($0)`) and `#contact` (`Book a live demo`).
5. Zero inline styles, zero `h5`/`h6`, zero invented metrics, zero horizontal overflow across `375px–1440px+` in both Light and Dark themes.
6. `npm run typecheck`, `npm test`, and `npm run build` pass with zero errors and zero regressions across all existing sections.

## 7. Manual Visual QA Checklist (For UI/UX Designer / Visual UI Audit Stage Only)

- Verify Light and Dark theme visual hierarchy, contrast, and monochromatic restraint across `#vscode` at `375px`, `768px`, `1024px`, and `1440px`.
- Verify clicking `VS Code & MCP` in the topbar and `Explore VS Code Extension` in the Hero lands cleanly on `#vscode` with no clipping under the sticky topbar and highlights `VS Code & MCP`.
- Verify stepping through `01` → `04` visually updates both the Web (Left) and VS Code (Right) panes without vertical layout jitter or horizontal overflow.
- Verify the 6 capability cards align evenly in a 3×2 desktop grid and stack into 1 column on 375px mobile without clipped code chips.
