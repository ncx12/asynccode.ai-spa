# Implementation Plan: asyncode.ai English Technical Landing Refresh

**Branch**: `244-asyncode-ai-landing-en-technical-refresh` | **Date**: 2026-11-30 | **Spec**: `spec.md`

**Input**: Feature specification from `specs/244-asyncode-ai-landing-en-technical-refresh/spec.md`; canonical copy and claims: `docs/landing-page-brief.md`.

## Summary

Refresh the existing public React/Vite single-page landing from Polish to the approved English sections and engineering-focused story. Reuse existing section components and the navigation constants; add focused components only for missing sections (The Shift, Multi-LLM & Cost Control, Comparison, Use Cases, Final CTA) while preserving single-purpose component boundaries. Keep the site static, monochrome, accessible, responsive, and anchored. Add the panel login in shared navigation and footer, use `board.png` as provided with accurate alternative text, and configure Vite preview hosts for branch previews. Tests cover the required page contract and the Vite production build remains the acceptance gate.

Agent delivery policy: select the Designer through local CLI with `cli:opus-5-5` (or exact equivalent); record provider selection. Assign Reviewer from an LLM family different from every Developer used. Cap automated fix loops at two; after the second unresolved loop, stop and set the run to `awaiting_user_input`. Use the established 10-level routing and cacheable static prompt prefixes; these are workflow constraints, not new landing runtime services.

## Technical Context

**Language/Version**: TypeScript, React (existing project versions)  
**Primary Dependencies**: Existing React, Vite, Vitest, and React Testing Library dependencies; no new runtime dependency planned  
**Storage**: N/A; static content and assets only  
**Testing**: Existing Vitest + React Testing Library suite; Vite production build  
**Target Platform**: Static browser SPA and Vite preview environments under `*.asyncode.dev`  
**Project Type**: Frontend web application  
**Performance Goals**: Responsive from 375px to 1440px+ with no horizontal overflow; keep supplied board visual correctly dimensioned and avoid unnecessary runtime work  
**Constraints**: English only; monochrome palette; no backend or chat requests; no unsupported claims; one H1; smooth anchors; reduced-motion and focus support; exact same-tab panel login destination  
**Scale/Scope**: One landing page, ten sections (including navigation/footer), eight capability cards, four process steps, four cost mechanisms, four showcase annotations, seven comparison rows, three use cases

## Constitution Check

- **Workspace isolation**: Work only inside the assigned feature worktree; no cross-worktree writes.
- **SOLID / SRP**: Reuse existing section owners; assign each new section to a focused component rather than expanding `App.tsx` into a content monolith.
- **DRY**: Keep navigation items in `src/constants/navigation.ts` as the canonical source consumed by top navigation and footer. Reuse the provided icon/component patterns rather than duplicating common navigation or styling logic.
- **Resource hygiene / observability**: No worker processes, credentials, or backend resources are introduced by this static landing change.
- **Verification**: Update the current landing UI tests and run the requested build/tests during implementation. Do not add integration hooks or runtime calls.
- **Strict specify boundary**: This plan changes no production code; implementation tasks identify production paths for the Developer stage.

No constitution violations identified.

## Repository Discovery and Reuse

Code Graph hubs and related modules used by this feature:

- `src/App.tsx` — current page composition, sticky/mobile navigation state and shared layout. Extend to compose section components, keep semantic `<main>`, and preserve accessible mobile-menu behavior. It is a central composition point; update page-level regression coverage whenever section order or anchors change.
- `src/constants/navigation.ts` — canonical `NAV_LINKS` / `NavLinkItem`; update labels and anchor destinations once, and reuse for top/footer navigation. Its two consumers (`App.tsx`, `Footer.tsx`) require regression checks.
- `src/components/Hero.tsx` — replace localized hero with English headline, CTA and architecture strip; reference provided board asset accurately.
- `src/components/HowItWorks.tsx` — retain `ProcessStep` and render the four brief-defined stages in English.
- `src/components/USP.tsx` — retain `UspItem`, `UspIcon`, and icon patterns; expand from five to eight grounded differentiators.
- `src/components/ProductVisuals.tsx` — reuse the board rendering pattern for product telemetry showcase; avoid suggesting the supplied file is a dashboard unless visual inspection/asset confirms it.
- `src/components/LiveChatFab.tsx` — update accessible name and tooltip to the exact brief copy; remain inert and network-free.
- `src/components/Footer.tsx` — reuse navigation constants and LinkedIn icon; add only real social destinations and specified English footer content.
- `vite.config.ts` — extend only preview host configuration; preserve existing static Vite build settings.
- `tests/landing-page-ui.test.tsx` — update existing page contract tests rather than introducing a parallel duplicate suite; it is the mapped integration point for landmarks, navigation, CTAs and section content.
- `src/components/icons/LinkedIn.tsx` — reuse existing social icon. Add GitHub/X icon only if a real destination and asset are available; no fabricated links.

Likely new focused section modules (confirm styles and repository conventions during implementation): `src/components/TheShift.tsx`, `src/components/MultiLlmCostControl.tsx`, `src/components/Comparison.tsx`, `src/components/UseCases.tsx`, and `src/components/FinalCta.tsx`. Reuse current global style files/tokens and extend their selectors instead of adding a parallel styling system. Keep the `ProductVisuals` component for the existing showcase responsibility.

## Project Structure

```text
src/
├── App.tsx
├── constants/
│   └── navigation.ts
├── components/
│   ├── Hero.tsx
│   ├── TheShift.tsx                 # focused new contrast section
│   ├── USP.tsx
│   ├── HowItWorks.tsx
│   ├── MultiLlmCostControl.tsx       # focused new cost-control section
│   ├── ProductVisuals.tsx
│   ├── Comparison.tsx               # focused new comparison section
│   ├── UseCases.tsx                 # focused new audience section
│   ├── FinalCta.tsx                 # focused new conversion section
│   ├── LiveChatFab.tsx
│   ├── Footer.tsx
│   └── icons/
│       ├── LinkedIn.tsx
│       └── StrokeIcon.tsx            # shared monochrome outline SVG icon
├── styles/                           # actual existing style paths; extend in place
└── ...
tests/
└── landing-page-ui.test.tsx
vite.config.ts
public/assets/img/board.png
```

**Structure Decision**: Extend the existing single-project React SPA and component architecture. No backend, API, data model, route system, or new runtime dependency is needed. If the current style files are not under `src/styles/`, keep the repository's actual existing paths and extend those files.

## Design and Implementation Approach

1. **Establish shared anchors and shell**: update `NAV_LINKS` once, add Log in plus approved CTA in the top bar, preserve skip link/mobile toggle, and make anchors match the section IDs. The persistent login is an ordinary same-tab link to the panel.
2. **Implement the visitor story by section ownership**: refactor existing Hero/USP/HowItWorks components; add dedicated TheShift, MultiLlmCostControl, Comparison, UseCases, and FinalCta components; reuse ProductVisuals, Footer and LiveChatFab. `App.tsx` composes the requested order only.
3. **Apply one visual system**: extend existing style tokens/rules for exact monochrome palette, sans/mono pairing, 1px borders, focus rings, responsive reflow and reduced motion. Keep comparison and mono strips from forcing page overflow.
4. **Preserve factual accuracy**: use `docs/landing-page-brief.md` as approved source; never add new metrics/logos/social proof. Do not describe `board.png` as telemetry if its actual content does not support that description; use it as the authentic supplied product visual and provide accurate alt text.
5. **Configure preview and regression tests**: permit `.asyncode.dev` subdomains in Vite preview; update the existing UI tests for section counts/labels, log-in href/target, CTAs, accessible semantics and no livechat integration. Build and test in implementation stage.

## Risk and Blast Radius

- `App.tsx` and `src/constants/navigation.ts` are central to every section and both nav consumers. Any anchor or composition change must update and exercise the existing landing UI regression tests.
- `src/components/USP.tsx` and `HowItWorks.tsx` have component-level test consumers; update content/count expectations alongside component changes.
- Long comparison content and mono labels risk mobile overflow; use responsive table/card reflow or contained scrolling without causing document-level horizontal overflow.
- The brief calls `board.png` a dashboard screenshot, but the repository's asset may be a different board. Inspect the actual asset before writing alt text/callouts and do not misrepresent it.
- The brief's 60–75% token-waste statement is a specific quantitative claim. Since no supporting evidence is in this repository context and the brief also forbids fabricated metrics, only retain that percentage if product owners can substantiate it; otherwise preserve the cost-control message without the unsupported percentage.
- Designer provider enforcement and different-family review require execution-time orchestration/provider selection; a static landing change cannot enforce agent selection in application code.

## Verification Strategy

- Update and run `tests/landing-page-ui.test.tsx` for exactly one H1, landmark/anchor destinations, required heading and item counts, login same-tab href, hero image alt, livechat accessibility/no backend wiring, and section content labels.
- Run the existing Vitest suite to detect regressions in project setup and section behavior.
- Run `vite build`; inspect the production output for a static build.
- At 375px, 768px, 1024px and 1440px+, inspect horizontal overflow, navigation operation, comparison readability, board scaling, keyboard focus and reduced motion.
- Launch Designer as `cli:opus-5-5`; retain provider identity in run record. Select a cross-family Reviewer against all Developer providers. Allow at most two automated fix loops; if still unresolved, pause for user input.

### Verification Outcomes (T017)

- **Vitest regression suite (`vitest run`)**: 2 test files passed (`tests/project-setup.test.ts` and `tests/landing-page-ui.test.tsx`, 0 failures), including SVG/PNG monochrome asset checks, `board.png` dashboard verification, shared `<code>` token formatting, `var(--font-mono)` CSS hygiene, and single-tooltip `LiveChatFab` assertions.
- **TypeScript & production static build (`tsc --noEmit && vite build`)**: Passed with 0 TypeScript errors and clean static output in `dist/` (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`, `dist/assets/brand/*.svg`, `dist/assets/img/board.png`, `dist/favicon.svg`, `dist/robots.txt`).
- **Vite preview host verification (`vite.config.ts`)**: Confirmed `preview.allowedHosts: ['.asyncode.dev']` is configured and asserted by the regression suite while preserving static build settings (`base: '/'`, `publicDir: 'public'`, `build.outDir: 'dist'`).

### Agent Provider & Review Policy Record (T018)

- **UI/UX Designer Role**: Specified in `specs/244-asyncode-ai-landing-en-technical-refresh/ui-spec.md` under policy `cli:opus-5-5` (local CLI). Note: CLI subprocess execution records (`agent_run_logs`, provider key, OS PID) are persisted in the external SFaaS orchestrator database rather than inside this isolated static SPA git worktree, so runtime CLI dispatch must be verified in SFaaS run telemetry rather than `git diff` alone.
- **Developer Role**: Executed on **Google Gemini (`Gemini 4 Carbon` via local Antigravity CLI `cli:agy`)** under 10-level complexity routing (`[C:3]`–`[C:5]`) with cacheable static feature prefixes (`[STATIC FEATURE CONTEXT — CACHEABLE PREFIX]`), covering feature subtasks `T001`–`T021` and automated review-fix iteration `1 / 2`.
- **Reviewer Role (Cross-Model Enforcement)**: Dispatched by the SFaaS orchestrator from a non-Gemini LLM family distinct from the Google Gemini Developer runs (exact Reviewer provider/model ID is recorded by the orchestrator in `agent_run_logs` outside the worktree). Review Round 1 returned `VERDICT: CHANGES_REQUESTED` with 7 findings (`R001`–`R007`).
- **Review Round 2 (final policy check)**: `CHANGES_REQUESTED`. The footer still has only the verified LinkedIn destination. No official asyncode.ai GitHub or X profile URL is present in the repository or canonical brief, and the only Git remote is not evidence of a public social profile. Adding an unverified account would violate `ui-spec.md`'s explicit no-placeholder/no-fabricated-destination rule. The finding therefore remains open pending an owner-provided official profile URL.
- **Automated Fix Loop Cap & Guardrail**: Capped at `max_loops = 2`; Round 1 findings `R001`–`R007` were addressed in fix iteration `1 / 2`. Round 2 is recorded as the final review and the social destination finding remains unresolved; no third fix loop was started. **Final T018 status: `awaiting_user_input`** for the missing official GitHub or X URL and external SFaaS telemetry needed to substantiate the exact Reviewer provider identity and confirm the second cross-model dispatch. The prior record's assertion that Round 2 was merely pending is superseded by this final status.

## Complexity Tracking

No constitution violations or exceptional architecture are proposed. The work is a standard multi-component static frontend change; no new service layer, schema, parallel navigation source, or backend integration is justified.
