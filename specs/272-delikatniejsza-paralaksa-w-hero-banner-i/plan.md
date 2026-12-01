# Plan (delta)

## Zmiany produkcyjne
1. `src/lib/parallax.ts`
   - Dodać `export const HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24;`.
   - Krótki komentarz kalibracyjny przy stałych amplitudy: która sekcja, limit kratki 32 px.
2. `src/lib/heroDotSimulation.ts`
   - Przed: `PARALLAX_PX_PER_DEG = PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG` (16 px/°).
   - Po: `HERO_DOTS_PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG` (8 px/°).
3. `src/components/HeroDotField.tsx`
   - `overscanPx: HERO_DOTS_PARALLAX_MAX_OFFSET_PX + WAVE_CONFIG.amplitudePx` (56 → 32 px).
   - Usunąć nieużywany import `PARALLAX_MAX_OFFSET_PX`.

## Bez zmian
- `PARALLAX_MAX_OFFSET_PX` = 48 (domyślna dla `usePointerParallax`, czyli `TheShift`).
- `HERO_TILT_MAX_DEG` (współdzielone z `useHeroTilt` dla obrazu).
- `USP.tsx`, `usePointerParallax.ts`, CSS: sekcja 3 jest już podłączona.

## Testy (promień rażenia)
- `tests/parallax.test.ts`: relacje `PARALLAX_PX_PER_DEG` na nową stałą (24); 48 zostaje
  asercją dla `PARALLAX_MAX_OFFSET_PX`.
- `tests/hero-parallax-tilt.test.tsx`: asercje hero na nową stałą, w tym snapshoty przesunięć.
- `tests/hero-dot-field.test.tsx`: `HERO_GRID_OVERSCAN_PX` i limity przesunięć na nową stałą.
- `tests/audit-pipeline.test.tsx`: dodać asercję, że amplituda kratki > 0 i <= 32.
- `tests/hero-dot-simulation.test.ts`: bez zmian (testuje overscan parametrycznie).

## Weryfikacja
`npm run typecheck && npm test && npm run build`
