# Plan: 473 — Wyróżnienie zdania o współpracy Web i VS Code

## Code Graph
- Hub/moduł: `src/components/Hero.tsx` (75 linii, używany przez 1: `src/App.tsx`). Brak wysokiego `importedByCount` → blast radius minimalny.
- Testy powiązane: `tests/landing-page-ui.test.tsx` (renderuje `App`), `tests/hero-*.test.tsx`.

## Drabinka decyzyjna (reuse-first)
1. Wymaganie FR-001..004 — potrzebne.
2. Reużycie: istniejący wzorzec `strong` w `.hero-lead` (`src/styles/sections.css`, ok. linia 1072) oraz token `--color-accent-brand` z `src/styles/tokens.css`. Bez nowych tokenów.
3–4. Brak nowych bibliotek ani API.
5. Najmniejsza zmiana: jedna klasa CSS + edycja tekstu JSX.

## Zmiany
1. `src/components/Hero.tsx`: owinąć zdanie w `<strong className="hero-lead-highlight">…</strong>`, zamienić „—" na „ - ".
2. `src/styles/sections.css`: obok `.hero-lead strong` dodać `.hero-lead .hero-lead-highlight { color: var(--color-accent-brand); font-weight: 700; }` (specyficzność 0,2,0 nadpisuje 0,1,1).
3. Test w `tests/landing-page-ui.test.tsx`: asercja klasy, tekstu „VS Code - zero" i braku „—" w `.hero-lead`.

## Proporcjonalność i Anti-God-Object
- `sections.css` ma 4112 linii (ponad miękki próg). Dopisujemy jedną regułę przy powiązanej regule, bez nowej odpowiedzialności i bez refaktoru pliku.

## Ryzyka
- Test `landing-page-ui` zawiera inne asercje z „—" (np. CTA hero, linia ok. 255) — nie są objęte zmianą; nie modyfikować ich.
