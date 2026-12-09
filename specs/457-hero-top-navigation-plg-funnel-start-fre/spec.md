# Feature Specification: Hero, Top Navigation & PLG Funnel (Start free — $5 GitHub credits)

**Branch**: `457-hero-top-navigation-plg-funnel-start-fre` | **Complexity**: LOW | **UI Scope**: YES

## Problem & Goal
Przełączenie głównego lejka strony `asyncode.ai` (EN-US) z modelu demo-first na PLG (`Start free` $0 z $5 Starter Credits po weryfikacji GitHub) oraz wyeksponowanie VS Code Extension, MCP i Code Wiki w górnej nawigacji i sekcji Hero, przy zachowaniu wszystkich 11 sekcji, mediów, motywów Light/Dark, GTM i cookie consent.

## Functional Requirements & Business Invariants
- **FR-001 (Top Navigation — `VS Code & MCP` & PLG CTA)**:
  - W `NAV_LINKS` (`src/constants/navigation.ts`) dodać pozycję `{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }` (po `How it works`, zachowując `Pricing` bezpośrednio po `Comparison`).
  - Dodać stałą `PANEL_REGISTER_FREE_URL = `${PANEL_REGISTER_URL}?plan=free`` (nie modyfikować bazowego `PANEL_REGISTER_URL`, używanego przez `Pricing.tsx` z `?plan=starter|team|agency` oraz `FinalCta.tsx`).
  - W nagłówku (`src/App.tsx`) zmienić główne CTA na `"Start free"` kierujące do `PANEL_REGISTER_FREE_URL` (w tej samej karcie), zachowując `ThemeToggle` oraz `"Log in"` (`PANEL_LOGIN_URL`).
  - Aktywny stan nawigacji (`useActiveSection`) musi podświetlać link `"VS Code & MCP"` (`.is-active`, `aria-current="location"`), gdy sekcja `#vscode` znajduje się w DOM i wchodzi w viewport.
- **FR-002 (Hero Copy & Media Preservation — `src/components/Hero.tsx`)**:
  - Zachować bez zmian `HeroProductWindow` (`hero-demo.webm`, poster), `useHeroTilt` oraz Canvas `LoginDotField`.
  - Zaktualizować eyebrow na `"AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · WEB + VS CODE + MCP"`.
  - Zachować H1: `"Add a ticket. Watch the entire engineering flow run live."`.
  - Zaktualizować lead copy (EN-US) o pełny flow spec-to-PR across **Claude, OpenAI, and Gemini** oraz współpracę **PO in Web ↔ Engineer in VS Code** bez `git stash` (isolated `git worktree`), bez zmyślonych metryk.
- **FR-003 (Hero CTAs — PLG Hierarchy)**:
  - Primary CTA (`.cta-btn`): `"Start free — $5 GitHub credits"` -> `PANEL_REGISTER_FREE_URL`.
  - Secondary CTA (`.cta-btn-secondary`): `"Explore VS Code Extension"` -> `#vscode`.
  - Dyskretny link/przycisk (`.hero-demo-link` wewnątrz `.hero-actions`): `"Book a live demo"` -> `#contact`, czytelny w Light/Dark i responsywny 375px–1440px+.
- **FR-004 (Compact Architecture Strip — mono)**:
  - Zastąpić `HERO_VALUE_ITEMS` dokładnie 5 zwięzłymi elementami mono:
    1. `"Free $0 · BYOK 0% markup"`
    2. `"PO in Web ↔ Engineer in VS Code"`
    3. `"Deterministic Test Gate + Cross-Model Review"`
    4. `"Code Wiki + Blast-Radius Graph"`
    5. `"Per-branch *.asyncode.dev previews"`

## Edge Cases & Constraints
- **Forward anchor `#vscode`**: Dopóki osobny feature nie doda `<section id="vscode">`, w DOM pozostaje dokładnie 11 kanonicznych `<main > section>`. Nie dodawać atrapy `#vscode` w `src/App.tsx` (ryzyko duplikacji ID przy merge); `useActiveSection` bezpiecznie pomija brakujące ID, a testy spójności kotwic jawnie dopuszczają `#vscode` jako forward anchor.
- **Zero inline styles & RWD**: Zakaz atrybutów `style="..."` w DOM; topbar z 7 linkami i `.hero-actions` z 3 elementami nie mogą powodować poziomego overflow na 375px–1440px+.

## Concrete QA Scenarios
1. Topbar renderuje 7 linków (w tym `"VS Code & MCP"` -> `#vscode`), `ThemeToggle`, `"Log in"` i `"Start free"` -> `https://panel.asyncode.ai/en/register?plan=free`.
2. Gdy w DOM istnieje `#vscode` i wchodzi w viewport, link `"VS Code & MCP"` otrzymuje `.is-active` i `aria-current="location"`.
3. Hero renderuje zaktualizowany eyebrow, niezmieniony H1, nowy lead copy, 3 CTA (`?plan=free`, `#vscode`, `#contact`), 5 elementów `HERO_VALUE_ITEMS` oraz niezmienione `LoginDotField` i `HeroProductWindow`.
4. `Pricing.tsx` nadal generuje `?plan=starter`, `?plan=team`, `?plan=agency` (brak podwójnego `?plan=`).
5. `npm run typecheck`, `npm run build` oraz `npm test` przechodzą czysto bez regresji.
