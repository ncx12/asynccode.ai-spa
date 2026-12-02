# Implementation Plan: Sekcja Tiered SpecKit — światło tylko na kropkach przecięć

## Analiza Code Graph & Reuse-First

- **Istniejące moduły do reużycia bez zmian**:
  - `src/components/TieredSpecKit.tsx` — struktura DOM (`section#speckit.section-speckit` + `<div className="speckit-grid-sweep" aria-hidden="true" />`) jest już kompletna i nie wymaga edycji.
  - `src/lib/parallax.ts` oraz `src/hooks/useScrollParallax.ts` — huby parallaxu dla innych sekcji; zerowy wpływ, brak zmian.
  - Tokeny CSS (`--color-accent-brand`, `--hero-dot-field-color`, `--audit-grid-line`, `--space-32`) — w pełni obsługują tryb jasny i ciemny.
- **Brak nowych plików i zależności**: zmiana realizowana natywnie w istniejącym CSS (`src/styles/sections.css`) oraz istniejącym teście kontraktowym (`tests/sales-sections.test.tsx`).

## Pliki i symbole do edycji (Before -> After)

1. **`src/styles/sections.css` — reguła `.section-speckit .speckit-grid-sweep::before` (linie 3921–3947)**:
   - **Before**: `background-image` składa się z 3 warstw (`radial-gradient` dla kropek + 2× `linear-gradient` dla linii poziomych/pionowych); `background-position: calc(50% - 1.5px) -1.5px, center top, center top;`.
   - **After**: `background-image` zawiera wyłącznie pojedynczy `radial-gradient(circle at 1.5px 1.5px, color-mix(in srgb, color-mix(in srgb, var(--color-accent-brand) 45%, var(--hero-dot-field-color)) 72%, transparent) 1.5px, transparent 2px)`; `background-position: calc(50% - 1.5px) -1.5px;`. Pozostałe właściwości (`background-size`, `mask-*`, `animation: speckitGridSweep 7s ease-in-out infinite`) bez zmian.
2. **`tests/sales-sections.test.tsx` — test `adds a full-height grid backdrop...` w `describe('#speckit')` (linie 112–182)**:
   - **Before**: asercja oczekuje `background-position: calc(50% - 1.5px) -1.5px, center top, center top` dla `sweepLayer` i nie weryfikuje braku `linear-gradient` w `background-image`.
   - **After**: asercja weryfikuje `background-position: calc(50% - 1.5px) -1.5px;` dla `sweepLayer`, wyodrębnia deklarację `background-image:` w `sweepLayer` i sprawdza, że zawiera wyłącznie `radial-gradient(...)` bez `linear-gradient(`.

## Blast Radius & Regresja

- Zmiana ściśle izolowana do jednego pseudo-elementu `.section-speckit .speckit-grid-sweep::before`.
- Weryfikacja istniejącego testu globalnego `tests/landing-page-ui.test.tsx` (dozwolone selektory gradientów `.section-speckit*`) oraz pełnego zestawu testów (`npm test`), typecheck (`npm run typecheck`) i buildu (`npm run build`).
