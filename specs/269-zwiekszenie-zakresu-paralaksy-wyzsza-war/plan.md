# Plan: PARALLAX_MAX_OFFSET_PX = 48

## Zmiany
1. `src/lib/parallax.ts`
   - Przed: import `PARALLAX_PX_PER_DEG`; `PARALLAX_MAX_OFFSET_PX = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG`.
   - Po: usunąć import; `PARALLAX_MAX_OFFSET_PX = 48` (jedyne miejsce tuningu).
2. `src/lib/heroDotSimulation.ts`
   - `PARALLAX_PX_PER_DEG = PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG` (= 16), import z `./parallax` (bez cyklu po kroku 1).
   - `DotFieldConfig.overscanPx?: number` (domyślnie 0), przepuszczone przez `clampConfig` (nieskończone lub ujemne → 0).
   - Tryb `grid`: `marginCells = Math.max(3, 1 + 2 * Math.ceil(overscanPx / gap))`, gdzie `gap` to snapowany odstęp początkowy. Zapas na stronę wynosi wtedy co najmniej `overscanPx`. Tryb `jitter` bez zmian.
3. `src/components/HeroDotField.tsx` (`syncSize`)
   - Do `createDotField` przekazać `overscanPx: PARALLAX_MAX_OFFSET_PX + WAVE_CONFIG.amplitudePx` (56 → `marginCells = 7` przy gap 24).
   - Niezależnie od `enableParallax`.

## Reużycie bez zmian
`src/hooks/usePointerParallax.ts` (już używa stałej), `src/hooks/useHeroTilt.ts`, `src/components/Hero.tsx`, `src/components/TheShift.tsx`, `src/styles/sections.css`. CSS zmieniać tylko, gdy QA wykaże artefakt w sekcji 2 (`.section-shift .shift-grid::before`, `inset`).

## Blast radius (testy)
- `tests/parallax.test.ts`, `tests/shift-parallax.test.tsx`: literały 4.5 / 2.25 → wartości wyprowadzone ze stałej.
- `tests/hero-parallax-tilt.test.tsx`: asercje 4.5 i 1.5, inline snapshot (4.50 → 48.00, 2.25 → 24.00).
- `tests/hero-dot-field.test.tsx`: rekonstrukcja siatki, liczby kropek, progi kroku na klatkę (ok. linii 2203) i osiadania po paralaksie.
- `tests/hero-dot-simulation.test.ts`: domyślne `marginCells = 3` bez zmian; dodać testy `overscanPx`.

Nowe asercje wartości 48 trzymać w jednym teście kontraktu; reszta liczy z `PARALLAX_MAX_OFFSET_PX`, żeby tuning w review był tani.

## Weryfikacja
`npm run typecheck && npm test && npm run build`, potem scenariusze QA ze `spec.md` w przeglądarce.
