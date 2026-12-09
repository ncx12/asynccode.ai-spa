# Spec: Hero, Top Navigation & PLG Funnel (Start free — $5 GitHub credits)

**Branch**: `461-hero-top-navigation-plg-funnel-start-fre`
**Complexity**: LOW
**UI Scope**: YES

## Problem
The landing page topbar and Hero currently push a generic "Start building" / "Book a live demo" funnel and omit the VS Code Extension, MCP, and Code Wiki value propositions. We need to switch the primary entry funnel to PLG (`Start free` $0 with $5 GitHub Starter Credits via `?plan=free`) and surface `VS Code & MCP` in navigation and Hero (EN-US).

## Requirements & Business Invariants
- **FR-001 (Top Navigation)**: Add `{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }` to `NAV_LINKS` right after `#how` (keeping `#pricing` immediately after `#comparison`). Update topbar primary CTA text to `Start free` pointing to `https://panel.asyncode.ai/en/register?plan=free` (same tab). Keep `Log in` (`PANEL_LOGIN_URL`) and `ThemeToggle` intact.
- **FR-002 (PLG URL Contract)**: Introduce `PANEL_REGISTER_FREE_URL = `${PANEL_REGISTER_URL}?plan=free`` in `src/constants/navigation.ts`. Keep `PANEL_REGISTER_URL` unchanged (`https://panel.asyncode.ai/en/register`) so `Pricing.tsx` (`?plan=starter|team|agency`) and `FinalCta.tsx` suffer zero regression.
- **FR-003 (Hero Copy)**: In `src/components/Hero.tsx`, update eyebrow to `AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP`, keep H1 `Add a ticket. Watch the entire engineering flow run live.`, and update lead copy (EN-US) to cover the full spec-to-PR flow across Claude, OpenAI, and Gemini plus PO in Web ↔ Engineer in VS Code collaboration (zero `git stash`).
- **FR-004 (Hero CTAs)**: Render 3 actions in `.hero-actions`:
  1. Primary (`a.cta-btn`): `Start free — $5 GitHub credits` → `PANEL_REGISTER_FREE_URL`
  2. Secondary (`a.cta-btn-secondary`): `Explore VS Code Extension` → `#vscode`
  3. Discreet link (`a.hero-demo-link`): `Book a live demo` → `#contact`
- **FR-005 (Compact Architecture Strip)**: Replace `HERO_VALUE_ITEMS` with the exact 5 mono items: `Free $0 · BYOK 0% markup`, `PO in Web ↔ Engineer in VS Code`, `Deterministic Test Gate + Cross-Model Review`, `Code Wiki + Blast-Radius Graph`, `Per-branch *.asyncode.dev previews`.
- **FR-006 (Preservation & Edge Cases)**: Keep all 11 `<main> > <section>` elements, `hero-demo.webm`, poster, `useHeroTilt`, `LoginDotField` canvas, Light/Dark themes, GTM, cookie consent, zero inline styles, and zero invented metrics. `#vscode` is a forward-declared section anchor for the upcoming VS Code section; `useActiveSection` gracefully ignores unmounted IDs and activates `is-active` / `aria-current="location"` as soon as `#vscode` exists.

## Concrete QA Scenarios
1. **Topbar PLG & Nav**: Topbar renders 7 nav links including `VS Code & MCP` (`#vscode`); `Log in` precedes `Start free` (`https://panel.asyncode.ai/en/register?plan=free`); active-section logic highlights `VS Code & MCP` when `#vscode` intersects.
2. **Hero PLG Funnel**: Eyebrow, H1, lead copy, all 3 CTAs (exact labels + `href`s), and 5 mono architecture strip items render with zero inline styles; `hero-demo.webm`, poster, and `canvas.hero-dot-field` remain intact.
3. **Regression & RWD**: `Pricing.tsx` plan URLs (`?plan=starter|team|agency`) remain valid; all 11 sections preserve exact order; responsive layout holds from `375px` to `1440px+` in Light and Dark themes (verified via CSS + `visual_ui_review`).
4. **Build & Test Gate**: `npm run typecheck`, `npm test`, and `npm run build` pass with zero errors.
