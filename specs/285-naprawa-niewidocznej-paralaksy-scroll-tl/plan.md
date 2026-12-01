# Plan techniczny: Naprawa niewidocznej paralaksy scroll tła w sekcjach 2, 3 i 4

## Reużycie istniejącej architektury (Reuse-First)
- **Bez zmian (reużywane 1:1)**: `src/hooks/useScrollParallax.ts` (`useScrollParallax`, `computeScrollParallaxOffset`), `src/components/TheShift.tsx`, `src/components/USP.tsx`, `src/components/HowItWorks.tsx`, `src/styles/tokens.css` (istniejący token `--space-128: 128px`).
- Nie dodajemy żadnych nowych plików, hooków ani zależności.

## Pliki i kontrakty (Before → After)
1. **`src/lib/parallax.ts`** *(Hub File — używany przez 12 modułów)*:
   - `SHIFT_GLOW_SCROLL_PARALLAX_PX`: `32` → `128`
   - `AUDIT_GRID_SCROLL_PARALLAX_PX`: `16` → `96`
   - `HOW_GRID_SCROLL_PARALLAX_PX`: `16` → `112`
   - Zaktualizować komentarz kalibracyjny nad stałymi (wskazać zapas `128 px` z `inset: calc(-1 * var(--space-128))`).
2. **`src/styles/sections.css`**:
   - `.section-audit .audit-grid-backdrop` (ok. L716): `inset: calc(-1 * var(--space-32));` → `inset: calc(-1 * var(--space-128));`
   - `.section-how .how-backdrop` (ok. L1026): `inset: calc(-1 * var(--space-32));` → `inset: calc(-1 * var(--space-128));`
   - Bez zmian w `.section-shift .shift-grid::before` (`translate: 0 var(--scroll-parallax-y, 0px)` w `@media (prefers-reduced-motion: no-preference)`), `.section-audit` (`overflow: hidden`) ani `.section-how` (`overflow: clip`).
3. **Testy regresyjne i kontraktowe**:
   - `tests/parallax.test.ts`: zaktualizować asercje stałych (`128`, `96`, `112`) oraz górny limit overscan (`<= 128`).
   - `tests/scroll-parallax.test.tsx`: zaktualizować oczekiwane wartości `--scroll-parallax-y` dla sekcji 2 (`±128px`, `±64px` w 25%/75% trasy).
   - `tests/audit-pipeline.test.tsx`: zaktualizować asercje amplitudy sekcji 3 (`96`, `±96px`, `-48px`) oraz kontraktu CSS `inset: calc(-1 * var(--space-128));`.
   - `tests/how-it-works.test.tsx`: dodać/rozszerzyć asercję kontraktu CSS `.section-how .how-backdrop` (`inset: calc(-1 * var(--space-128));`) i weryfikację nowego zakresu `HOW_GRID_SCROLL_PARALLAX_PX` (`112`).

## Promień rażenia (Blast Radius)
- Modyfikacja `src/lib/parallax.ts` dotyka wyłącznie stałych scroll paralaksy sekcji 2, 3 i 4; stałe i funkcje paralaksy Hero (`HERO_TILT_MAX_DEG`, `HERO_DOTS_PARALLAX_MAX_OFFSET_PX`, `normalizePointerAxis`, `parallaxSmoothingAlpha`, `parallaxEngageGain`) pozostają nienaruszone.
- Weryfikacja bramkami CLI: `npm test` (cały pakiet Vitest), `npm run typecheck` / `tsc --noEmit` oraz `npm run build`.
