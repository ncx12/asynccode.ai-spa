# Plan 385: Favicon biało-niebieski

## Code Graph i ponowne użycie
- Zasób źródłowy istnieje: `public/assets/brand/asyncode-mark-white.svg` (viewBox `0 0 81.97 100`) — kopiujemy bez zmian, nie tworzymy nowego SVG.
- Jedyny konsument favicon: `index.html` (dwa `<link>`). Brak Hub Files w ścieżce zmian (blast radius: niski).
- Brak nowych zależności ani plików pomocniczych.

## Zmiany (≤4 pliki kodu/testów + 1 doc)
1. `public/favicon.svg` — zastąpienie treści kopią `asyncode-mark-white.svg`.
2. `index.html` — podmiana `href` w `rel="alternate icon"` na `/assets/brand/asyncode-mark-white.svg`.
3. `tests/project-setup.test.ts` — asercja negatywna `not.toContain('#5b7bff')` (linie ~117–119) zamieniona na pozytywną: favicon zawiera `#ffffff` i `#5b7bff`.
4. `tests/landing-page-ui.test.tsx` — linie ~1130–1134: literał `asyncode-mark-mono-black.svg` → `asyncode-mark-white.svg`; zbiór `referencedSvgPaths` obsługiwany przez guard palety (linie ~1158–1164) dopuszcza `#FFFFFF`/`#5B7BFF` dla `/favicon.svg` i `asyncode-mark-white.svg` (rozszerzenie `colorLogoSvgHexPalette` tylko dla tych ścieżek; bez osłabiania reguł dla pozostałych SVG).
5. `docs/landing-page-brief.md` — linie 33 i 294: usunięcie „favicon” z listy monochromatycznej, dopisanie favicon jako wyjątku marki.

## Weryfikacja (w ramach T001)
- `npx vitest run tests/project-setup.test.ts tests/landing-page-ui.test.tsx`
- `npx tsc --noEmit` oraz `npx vite build`; sprawdzenie `dist/favicon.svg` (grep `#5B7BFF`).

## Poza zakresem
- Brak zmian w `*-color.svg`, `ThemeToggle`, `src/**`, nagłówkach ani w logice motywów.
