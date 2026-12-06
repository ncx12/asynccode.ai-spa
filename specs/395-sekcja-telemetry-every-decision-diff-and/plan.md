# Plan (lite)

## Reużycie
- `src/lib/loginDotSimulation.ts` (≈230 linii): eksport istniejących `createGrid` i `dotColor` (dodanie tylko `export`, bez zmiany logiki). Siatka i kolor pozostają w jednym źródle prawdy.
- Wzorzec cyklu życia canvasa (DPR, ResizeObserver, visibilitychange, matchMedia reduced-motion) skopiowany w uproszczonej formie z `src/components/LoginDotField.tsx`. Bez pointera, bo hook współdzielony byłby przedwczesną abstrakcją (Rule of Three).
- `src/styles/sections.css` ma 3850 linii, więc zgodnie z filarem 8 nowe style trafiają do osobnego `src/styles/telemetry-dots.css`, importowanego w `src/main.tsx`.

## Pliki
1. `src/lib/loginDotSimulation.ts`: `function createGrid` → `export function createGrid`, `function dotColor` → `export function dotColor`.
2. NOWY `src/lib/telemetryDotSparkles.ts` (czysta logika, bez DOM):
   - `createSparkleField(width, height, random = Math.random)` → `{ width, height, spacing, dots, sparkles }`, gdzie `dots = createGrid(...)`.
   - `stepSparkles(state, seconds, random)` zwiększa `age` (dt clamp 0.05). Po `age ≥ duration` grupka odradza się w losowej kropce, a `members` to indeksy kropek w promieniu `1.5 × spacing`.
   - `drawSparkleField(ctx, state, animate)` wykonuje `clearRect` i dla każdej kropki bazę hero (radius 1.3, alpha 0.25 = 0.18 + 0.07 alphaBoost, `dotColor(0, …)`), a dla członków grupki dodaje `env = sin(π·age/duration)` z wagą malejącą od środka: radius `1.3 + 0.5·h`, alpha `min(0.52, 0.25 + 0.22·h)`, `dotColor(0.6·h, …)`. Przy `animate=false` sparkles są pomijane.
   - Stałe: `SPARKLE_COUNT = 4`, `SPARKLE_DURATION_RANGE = [2.5, 4]`, startowe `age` rozłożone, żeby grupki nie błyskały naraz.
   - `resizeSparkleField(state, w, h, random)` przebudowuje kropki i losuje grupki na nowo.
3. NOWY `src/components/telemetry/TelemetryDotField.tsx`: `<canvas className="telemetry-dot-field" aria-hidden="true" />` oraz `areaRef: RefObject<HTMLElement|null>`. Cykl życia: getContext w try/catch, DPR 1–2, ResizeObserver(area), IntersectionObserver(area) → flaga `inView`, `canAnimate = !disposed && !reduced && !document.hidden && inView`, rAF start/stop, matchMedia change. Gdy brak IO: `inView = false` i tylko statyczny draw. Cleanup wszystkich listenerów.
4. `src/components/ProductVisuals.tsx`: `useRef<HTMLElement>` na `<section>` i `<TelemetryDotField areaRef={sectionRef} />` jako pierwsze dziecko sekcji. Treść bez zmian.
5. NOWY `src/styles/telemetry-dots.css` + import w `src/main.tsx` po `sections.css`:
   - `.section-visuals { position: relative; isolation: isolate; overflow: hidden; }`
   - `.telemetry-dot-field { position:absolute; inset:0; width:100%; height:100%; z-index:-1; pointer-events:none; display:block; mask-image/-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 var(--telemetry-dots-fade), #000 calc(100% - var(--telemetry-dots-fade)), transparent 100%); }`, gdzie `--telemetry-dots-fade: clamp(96px, 18%, 240px)`.
   - Uwaga: `.section-visuals` nie może utracić `background` (kropki leżą nad tłem sekcji, `z-index:-1` w obrębie `isolation`).

## Before → After
- Before: `#telemetry` = jednolite `--color-bg-soft`.
- After: `--color-bg-soft` + maskowana siatka kropek hero + 4 subtelne, migoczące grupki. Animacja działa tylko w viewporcie, bez reduced-motion i z widoczną kartą.

## Testy / regresja
- NOWY `tests/telemetry-dot-sparkles.test.ts` (logika) i `tests/telemetry-dot-field.test.tsx` (lifecycle: mocki matchMedia/IO/RO/rAF/canvas, wzorem `tests/login-dot-field.test.tsx`).
- Regresja: `tests/login-dot-simulation.test.ts`, `tests/login-dot-field.test.tsx`, `tests/sales-sections.test.tsx` oraz pełny `npm test`, `typecheck`, `build`.
