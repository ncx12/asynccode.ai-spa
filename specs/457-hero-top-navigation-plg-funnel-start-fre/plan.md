# Technical Implementation Plan

**Branch**: `457-hero-top-navigation-plg-funnel-start-fre`

## Reuse-First & Blast Radius Analysis
- **Hub File `src/constants/navigation.ts`** (`importedByCount: 6`: `App.tsx`, `Hero.tsx`, `Pricing.tsx`, `FinalCta.tsx`, `Footer.tsx`, testy):
  - **Blast Radius**: `Pricing.tsx` buduje URL-e jako `` `${PANEL_REGISTER_URL}?plan=starter|team|agency` ``, a `FinalCta.tsx` używa `PANEL_REGISTER_URL`. Dlatego `PANEL_REGISTER_URL` pozostaje bez zmian, a dodajemy nową stałą `PANEL_REGISTER_FREE_URL`.
  - `Footer.tsx` reużywa `NAV_LINKS` — dodanie `#vscode` automatycznie zsynchronizuje nawigację w topbarze i stopce.
- **Existing primitives reused**: `useActiveSection` (`src/hooks/useActiveSection.ts`), `HeroProductWindow`, `LoginDotField`, `useHeroTilt`, istniejące tokeny CSS w `src/styles/sections.css` (`.hero-arch-item` ma już `font-family: var(--font-mono)`). Zero nowych zależności i zero nowych plików produkcyjnych.

## Exact Files & Symbols to Modify (Before -> After)
1. `src/constants/navigation.ts`:
   - Add `export const PANEL_REGISTER_FREE_URL = `${PANEL_REGISTER_URL}?plan=free`;`
   - `NAV_LINKS`: insert `{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }` after `#how`.
2. `src/App.tsx` (`LandingPage`):
   - Import `PANEL_REGISTER_FREE_URL`; update `.topbar-cta` from `PANEL_REGISTER_URL` / `"Start building"` -> `PANEL_REGISTER_FREE_URL` / `"Start free"`.
3. `src/components/Hero.tsx` (`Hero`, `HERO_VALUE_ITEMS`):
   - Import `PANEL_REGISTER_FREE_URL`.
   - Eyebrow -> `"AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP"`.
   - Lead copy -> EN-US opis pełnego flow across Claude, OpenAI, and Gemini + PO in Web ↔ Engineer in VS Code (isolated `git worktree`, zero `git stash`).
   - `.hero-actions`: Primary `a.cta-btn` (`PANEL_REGISTER_FREE_URL`, `"Start free — $5 GitHub credits"`), Secondary `a.cta-btn-secondary` (`#vscode`, `"Explore VS Code Extension"`), Discreet `a.hero-demo-link` (`#contact`, `"Book a live demo"`).
   - `HERO_VALUE_ITEMS` -> 5 docelowych pozycji z FR-004.
4. `src/styles/sections.css`:
   - Add lightweight `.hero-demo-link` styles (Light/Dark tokens, hover/focus-visible, mobile alignment `@media (max-width: 479px)`).
   - Verify `.topbar-nav` spacing/wrapping with 7 items on 1024px–1440px+ without horizontal overflow.
5. Tests (`tests/landing-page-ui.test.tsx`, `tests/login-dot-field.test.tsx`, `tests/page-architecture.test.tsx`):
   - Update expectations for topbar CTA (`Start free`, `?plan=free`), `NAV_LINKS` (`VS Code & MCP`), Hero eyebrow/CTAs/`HERO_VALUE_ITEMS`.
   - Allow `#vscode` as forward-declared anchor in internal-anchor integrity checks until `<section id="vscode">` lands, while adding a unit test asserting active-state highlighting for `#vscode` when mounted.
   - Verify via `npm run typecheck`, `npm run build`, `npm test`.
