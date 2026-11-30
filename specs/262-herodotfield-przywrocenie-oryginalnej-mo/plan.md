# Plan (delta) — 262

## Pliki / symbole
1. `src/lib/heroDotSimulation.ts`
   - Nowa stała `export const WAVE_ELEVATION_NEUTRAL = 0.5`.
   - `applyWave`, `applyInteractiveWave`, `transferDotFieldState`: Before `elev = 0.5*(1+sin)*ampScale*(ampLocal/A)` → After `elev = clamp01(0.5 + 0.5*sin*ampScale*(ampLocal/A))`; gałęzie `A <= 0` → `WAVE_ELEVATION_NEUTRAL` (zamiast 0); `createDotField` (ścieżka bez fali) inicjalizuje `waveElevation.fill(WAVE_ELEVATION_NEUTRAL)`.
   - `WAVE_INTERACTION_DEFAULTS`: `lensRadiusPx 140→180`, `pullPx 6→3.5`, `amplitudeSwell 0.25→0.12`, `maxPhaseSlewRadPerSec 6→3`, `softeningPx 12→20` (reszta bez zmian).
2. `src/lib/heroPointerFollower.ts` — `POINTER_FOLLOWER_DEFAULTS`: `smoothTimeMouseMs 90→170`, `smoothTimeTouchMs 120→240`, `engageTauMs 220→420`, `releaseTauMs 700→1100`, `maxEngagement 0.85→0.7`, `steerGain 0.9→0.55`, `steerRefSpeedPxPerSec 900→1200`, `steerTauMs 600→950`. Algorytm (`criticallyDampedStep`) bez zmian.
3. `src/components/HeroDotField.tsx`
   - `readCssTokens`: usuń `crestColorRgb`/`crestAlpha` i odczyt `--hero-dot-field-crest-*`; dodaj `troughAlpha` z `--hero-dot-field-trough-alpha` (clamp 0..1, fallback wg luminancji: dark `alpha*0.4`, light `min(1, alpha*1.4)`). `parseCssColorToRgb` reużyty tylko do luminancji.
   - Nowa stała `HERO_DOT_TROUGH_BAND_END = 0.3` (eksport dla testów).
   - Budowa LUT (blok `paletteColors/paletteAlphas` w aplikowaniu tokenów): Before interpolacja RGB+alpha base→crest → After `paletteColors[b] = tokens.color` dla wszystkich b; `t = b/maxBucket`; `t >= BAND` → `alpha`; inaczej `u = smoothstep(0, BAND, t)`, `alpha_b = troughAlpha + u*(alpha - troughAlpha)`.
   - Pętla rysowania/kubełkowania i pulsy: bez zmian (już zgodne z INV-4/INV-6). Optymalizacja opcjonalna: sąsiednie kubełki o identycznym alpha mogą zostać jak są (≤24 fill).
4. `src/styles/tokens.css` — usuń `--hero-dot-field-crest-color/alpha` (root + light); dodaj `--hero-dot-field-trough-alpha: 0.08` (root/dark) i `0.36` (light). Base tokeny bez zmian.

## Blast radius
- `heroDotSimulation.ts` (6 konsumentów) — zmiana tylko semantyki `waveElevation` (używane wyłącznie przez HeroDotField) i wartości domyślnych; sygnatury bez zmian.
- `heroPointerFollower.ts` (3 konsumentów) — tylko stałe.
- Testy do aktualizacji: `tests/hero-dot-field.test.tsx` (23 odwołania crest, asercje tokens.css), `tests/hero-dot-simulation.test.ts` (19 odwołań elevation/crest), `tests/hero-pointer-follower.test.ts` (wartości zależne od defaults — korzystać ze stałych, nie literałów). `tests/hero-parallax-tilt.test.tsx` — regresja bez zmian.

## Weryfikacja
`npx vitest run` + `npx tsc --noEmit` + manual QA 6–8 ze spec.md.
