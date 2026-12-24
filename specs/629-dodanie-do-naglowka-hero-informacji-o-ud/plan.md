# Plan: H1 hero — udział w procesie multiple remotes

## Analiza (Code Graph)
- `src/components/Hero.tsx` (96 linii, używany przez `App.tsx`): H1 `#hero-heading` w L39-44.
- Styl `.hero-title` / `.hero-title-line` istnieje w `src/styles/sections.css` (L1050-1061) — brak zmian CSS.
- Testy: `tests/landing-page-ui.test.tsx` L249 (dokładny `toBe` na H1 — do aktualizacji), L136 (`toContain` — bez zmian); `tests/login-dot-field.test.tsx` L256 (`toContain` — bez zmian).
- Reuse: istniejący wzorzec `hero-title-line`; nie tworzymy nowego komponentu ani helpera.
- Blast radius: `Hero.tsx` importuje tylko `HeroProductWindow`, `LoginDotField`, `useHeroTilt`, `navigation` — zmiana tekstu H1 nie wpływa na te moduły.

## Projekt
- Dodaj w H1 po drugiej linii: `<span className="hero-title-line">You'll be part of the engineering process across multiple remotes.</span>`.
- Zaktualizuj asercję `toBe` w `tests/landing-page-ui.test.tsx` L249 na nowy pełny tekst H1.
- Pliki: 2 (Hero.tsx, landing-page-ui.test.tsx). Brak migracji i zależności.

## Decyzje autonomiczne
- Copy angielskie, spójne z resztą landing page (H1 jest w EN). Wariant „you'll be part of…” przyjęty jako domyślny.
- Eyebrow pozostaje bez zmian (scope FR).
- Trzy linie H1 mogą być wyższe; `max-width: 20ch` akceptowane — wizualną weryfikację wykonuje etap `visual_ui_review`.

## Role Complexity
- Architect: 2/10 — jedna linia copy w istniejącym wzorcu, bez zmian architektury.
- Designer: 3/10 — dodatkowa linia w H1 może zmienić wysokość hero; wymaga przeglądu wizualnego.
- Reviewer: 2/10 — brak logiki, bezpieczeństwa i migracji; ryzyko to wyłącznie test tekstu.
- Developer: 1/10 — edycja JSX i jednej asercji.
