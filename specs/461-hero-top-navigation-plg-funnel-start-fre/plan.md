# Plan: Hero, Top Navigation & PLG Funnel

## Code Graph Reuse & Blast Radius
- **Reuse existing modules**: `src/constants/navigation.ts` (Hub File, imported by 6 modules), `src/App.tsx`, `src/components/Hero.tsx`, `src/hooks/useActiveSection.ts` (already filters unmounted IDs cleanly), `src/styles/sections.css`. Zero new files or dependencies.
- **Blast Radius (`PANEL_REGISTER_URL`)**: `src/components/Pricing.tsx` appends `?plan=starter|team|agency` to `PANEL_REGISTER_URL`, and `src/components/FinalCta.tsx` uses `PANEL_REGISTER_URL`. Keep `PANEL_REGISTER_URL` untouched and export `PANEL_REGISTER_FREE_URL` separately.
- **Blast Radius (`NAV_LINKS`)**: Consumed by both `src/App.tsx` (topbar) and `src/components/Footer.tsx` (footer nav); adding `#vscode` automatically syncs both.

## Exact Edits (Before → After)
1. **`src/constants/navigation.ts`**:
   - Add `export const PANEL_REGISTER_FREE_URL = `${PANEL_REGISTER_URL}?plan=free`;`
   - Insert `{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }` in `NAV_LINKS` after `#how`.
2. **`src/App.tsx`**:
   - Import `PANEL_REGISTER_FREE_URL`.
   - `a.topbar-cta`: `href={PANEL_REGISTER_URL}` / `Start building` → `href={PANEL_REGISTER_FREE_URL}` / `Start free`.
3. **`src/components/Hero.tsx`**:
   - Import `PANEL_REGISTER_FREE_URL`.
   - `HERO_VALUE_ITEMS` (8 items) → 5 mono items from FR-005.
   - `.hero-eyebrow` → `AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP`.
   - `.hero-lead` → updated EN-US copy covering Claude/OpenAI/Gemini flow + PO in Web ↔ Engineer in VS Code (zero `git stash`).
   - `.hero-actions` → Primary `a.cta-btn` (`Start free — $5 GitHub credits` → `PANEL_REGISTER_FREE_URL`), Secondary `a.cta-btn-secondary` (`Explore VS Code Extension` → `#vscode`), Tertiary `a.hero-demo-link` (`Book a live demo` → `#contact`).
4. **`src/styles/sections.css`**:
   - Add `.hero-demo-link` subtle underlined text-link styles (theme-aware tokens, `min-height: 44px`, `:hover`/`:focus-visible`, centered on `max-width: 479px`).
5. **`tests/landing-page-ui.test.tsx` & `tests/page-architecture.test.tsx`**:
   - Update topbar/Hero assertions for `Start free`, `PANEL_REGISTER_FREE_URL`, 3 Hero CTAs, new eyebrow/lead, and 5 `HERO_VALUE_ITEMS`.
   - Allow forward-declared `#vscode` in internal-anchor checks while strictly validating all other `#...` links; add active-section test confirming `VS Code & MCP` receives `is-active` / `aria-current="location"` for `vscode`.
