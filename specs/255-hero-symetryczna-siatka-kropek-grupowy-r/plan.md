# Plan implementacji: Hero — symetryczna siatka kropek + fala biegnąca

Branch: `255-hero-symetryczna-siatka-kropek-grupowy-r` · Specyfikacja: `specs/255-hero-symetryczna-siatka-kropek-grupowy-r/spec.md`

## 1. Analiza Code Graph (Reuse-First)

| Moduł | Rola | Decyzja |
|---|---|---|
| `src/lib/heroDotSimulation.ts` (hub, importowany przez 2: `HeroDotField.tsx`, `tests/hero-dot-simulation.test.ts`) | Czysta logika pola kropek (`createDotField`, `stepDots`, `clampConfig`, stałe) | **Rozszerzyć** (bez nowego modułu): `DotFieldConfig` + tryb `grid`, generator siatki symetrycznej w `createDotField`, wariant fali w `stepDots`. Zero duplikacji — ta sama pętla limitu `MAX_DOTS`, te same `Float32Array` `baseX/baseY/offsetX/offsetY`. |
| `src/components/HeroDotField.tsx` (importowany przez 2: `Hero.tsx`, `tests/hero-dot-field.test.tsx`) | Cykl życia canvasu, `readCssTokens`, `syncSize`, `tick`, `draw` | **Rozszerzyć**: flaga `ENABLE_WAVE`, stała `WAVE_DEFAULTS`, ścieżka `grid` w `syncSize`, wariant `tick` bez impulsów/dryfu, ciągłość fazy przy resize. `draw()` reużyty bez zmian sygnatury. |
| `src/hooks/useHeroTilt.ts` (importowany przez 4) | `HERO_TILT_MEDIA_QUERY`, `HERO_TILT_MAX_DEG` | **Reużyć bez modyfikacji** (paralaksa i polityka RMW). |
| `PARALLAX_PX_PER_DEG` (`heroDotSimulation.ts`, re-eksport z `HeroDotField.tsx`) | Skala paralaksy | **Bez zmian**; fala nie używa tej stałej. |
| `src/styles/sections.css`, `src/styles/tokens.css` | `.hero-dot-field` (RMW `display:none`), tokeny `--hero-dot-field-*`, statyczny fallback `::after` | **Bez zmian** — `--hero-dot-field-gap` pozostaje źródłem rozstawu. |
| `tests/hero-dot-simulation.test.ts`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`, `tests/landing-page-ui.test.tsx` | Regresja i nowe asercje | Rozszerzyć o nowe przypadki; istniejących asercji nie osłabiać. |

**Blast radius**: `heroDotSimulation.ts` — zmiany addytywne, domyślny `mode: 'jitter'` zachowuje dotychczasowe wyniki (`count === 35` dla 100×60/20, jitter, tau, OU). `HeroDotField.tsx` — zmienia się tylko zawartość pętli i inicjalizacji; liczba rAF/IO/RO/listenerów, atrybut `data-dot-field`, brak `style` — bez zmian (`tests/hero-dot-field.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/landing-page-ui.test.tsx` jako regresja). `Hero.tsx`, `App.tsx` — bez zmian.

## 2. Decyzje architektoniczne

1. **Jeden moduł symulacji, dwa tryby** (`mode: 'jitter' | 'grid'`) zamiast nowej biblioteki — SRP zachowane: biblioteka = matematyka/stan (bez DOM), komponent = cykl życia/rysowanie.
2. **Fala podłużna wzdłuż wektora falowego** (przemieszczenie ∥ k): wizualnie daje przesuwające się pasma zagęszczeń siatki — najlepiej czytelny kierunek przepływu przy małej amplitudzie (8 px vs gap 24 px), bez nakładania się kropek (A < gap/2).
3. **Konwencja kierunku**: `directionDeg` = kąt wektora k (CCW od +x, matematycznie, y-góra) → w ekranie `kx = k·cos θ`, `ky = −k·sin θ`. Faza `k·r + ωt + φ0` (dokładnie formuła z wymagania) → grzbiety biegną w kierunku `−k`; dla 35° = NE→SW.
4. **Prekomputacja `spatialPhase`** (Float32Array) w `createDotField` → w pętli 1× `Math.sin` + 2 mnożenia na kropkę. Faza czasowa `wavePhase` akumulowana w stanie pola i zawijana modulo 2π (stabilność numeryczna przy długich sesjach, odporność na pauzy rAF — `dt ≤ 0,1 s`).
5. **Determinizm**: ścieżka `grid` nie dotyka `rng`; `tau`/`normalCache` alokowane (spójny kształt `DotField`), ale wypełnione stałą wartością (`tau = TAU_MIN_SECONDS`) / zerami.
6. **Snapping do DPR**: `gap` i `origin` zaokrąglane do `1/dpr` → identyczne odległości w pikselach urządzenia, brak moiré/migotania przy DPR 1,5.
7. **Ciągłość przy resize**: `syncSize()` przenosi `wavePhase` do nowego pola i woła `stepDots(field, 0)` (wariant `grid` przelicza offsety także przy `dt = 0`).
8. **Paralaksa jako offset globalny**: `draw(smoothParaX, smoothParaY)`; stan fali nie zależy od kursora → brak kolizji. Impulsy i `globalDrift` wyłączone w ścieżce fali (`stepPulses` nie wywoływany → `pulsePool.count === 0`).
9. **Reduced motion**: utrzymana polityka FR #252 (MQ blokuje aktywację; CSS ukrywa canvas; statyczny regularny `::after`). Brak dodatkowego kodu RMW w komponencie (unikamy duplikacji warunku MQ).
10. **Feature flag** `ENABLE_WAVE = true` (stała modułowa, nieeksportowana) — przełącznik do review; ścieżka `false` = kod sprzed zmiany.

## 3. Szczegóły algorytmu (`src/lib/heroDotSimulation.ts`)

Nowe stałe eksportowane: `WAVE_MAX_AMPLITUDE_PX = 10`, `DEFAULT_WAVE = { amplitudePx: 8, wavelengthPx: 280, speedRadPerSec: 1.5, directionDeg: 35, phaseOffset: 0 }` (readonly; reużywane przez komponent zamiast duplikowania liczb).

Typy:
```ts
export type DotFieldMode = 'jitter' | 'grid';
export interface DotFieldConfig {
  width: number; height: number; gap: number; jitter?: number;
  mode?: DotFieldMode; devicePixelRatio?: number;
  amplitudePx?: number; wavelengthPx?: number; speedRadPerSec?: number;
  directionDeg?: number; phaseOffset?: number;
}
export interface DotField { /* istniejące pola */
  mode: DotFieldMode;
  spatialPhase: Float32Array;   // pusta (length 0) w trybie jitter
  wavePhase: number;            // rad, [0, 2π)
  waveAmplitude: number; waveOmega: number; waveDirX: number; waveDirY: number;
}
```

`clampConfig` — dopisuje rozwiązane pola: `mode` (`'grid'` tylko przy dokładnym dopasowaniu, inaczej `'jitter'`), `devicePixelRatio` ∈ [1, 2] (domyślnie 1), `amplitudePx` ∈ [0, 10], `wavelengthPx` ∈ [160, 480], `speedRadPerSec` ∈ [0, 3], `directionDeg` = `((θ % 360) + 360) % 360`, `phaseOffset` skończony lub 0. Istniejące pola (`gap`, `width`, `height`, `jitter`) — bez zmian logiki.

`createDotField` — ścieżka `grid`:
```
dpr = safe.devicePixelRatio
gap = snap(safe.gap) ; snap(v) = round(v·dpr)/dpr
columns = ceil(width/gap) + 3 ; rows = ceil(height/gap) + 3
while (columns·rows > MAX_DOTS && width>0 && height>0) { /* ta sama reguła zwiększania gap */ ; gap = snap(gap) }
originX = snap(width/2 − (columns−1)·gap/2) ; originY = snap(height/2 − (rows−1)·gap/2)
k = 2π/wavelengthPx ; θ = directionDeg·π/180
kx = k·cosθ ; ky = −k·sinθ ; dirX = cosθ ; dirY = −sinθ
for row, column: x = originX + column·gap ; y = originY + row·gap
  baseX/baseY = x/y ; spatialPhase = kx·x + ky·y + phaseOffset ; tau = TAU_MIN_SECONDS
wavePhase = 0 ; applyWave(field)   // offsety dla t=0
```
Ścieżka `jitter` — dotychczasowy kod; nowe pola: `mode:'jitter'`, `spatialPhase: new Float32Array(0)`, `wavePhase: 0`, parametry fali = 0.

`stepDots(field, dt, rng)`:
```
dt = clamp jak dotychczas
if (field.mode === 'grid') {
  field.wavePhase = (field.wavePhase + field.waveOmega·dt) % (2π)
  applyWave(field)       // także dla dt = 0
  return
}
/* dotychczasowy OU */
```
`applyWave` (prywatna): `for i: s = A·sin(spatialPhase[i] + wavePhase); offsetX[i] = s·dirX; offsetY[i] = s·dirY`.

Uwaga dot. symetrii: centrowanie realizowane jest w koordynatach CSS px bounds sekcji (`syncSize` przekazuje `rect.width/height`), a DPR wpływa wyłącznie na snapping i skalę bufora (`setTransform(dpr)` w `draw`), więc centrowanie jest niezależne od DPR.

## 4. Integracja (`src/components/HeroDotField.tsx`)

```ts
import { DEFAULT_WAVE, ... } from '../lib/heroDotSimulation';
const ENABLE_WAVE = true;
```
- `syncSize()`:
  ```ts
  const prevPhase = field !== null ? field.wavePhase : 0;
  field = ENABLE_WAVE
    ? createDotField({ width: cssWidth, height: cssHeight, gap: tokens.gap, mode: 'grid', devicePixelRatio: currentDpr, ...DEFAULT_WAVE })
    : createDotField({ width: cssWidth, height: cssHeight, gap: tokens.gap });
  if (ENABLE_WAVE) { field.wavePhase = prevPhase; stepDots(field, 0); }
  pulsePool = createPulsePool();
  ```
  (alokacje tylko przy resize — poza pętlą).
- `tick()`: `stepDots(field, dtSec)`; `stepPulses` i `globalDrift` tylko gdy `!ENABLE_WAVE`; offset rysowania `ENABLE_WAVE ? (smoothParaX, smoothParaY) : (driftOut.x + smoothParaX, driftOut.y + smoothParaY)`.
- `MutationObserver` (motyw): ten sam wybór offsetu (wydzielić do małej funkcji `currentOffsetX/Y` lub inline warunek — bez alokacji).
- `draw()`, `readCssTokens()`, obserwatory, listenery, cleanup — bez zmian.

## 5. Strategia testów

| Plik | Nowe / zmienione asercje |
|---|---|
| `tests/hero-dot-simulation.test.ts` | (a) `grid`: `rng` spy nie wywołany; dwa wywołania → identyczne `baseX/baseY`; stały rozstaw (różnice sąsiadów = gap); środek (średnia min/max) = `width/2,height/2` (tol. 0,5/dpr) dla 3 rozdzielczości × DPR 1/1,5/2; symetria lustrzana `baseX[i] + baseX[mirror] ≈ width` (tol. 1/dpr); `count ≤ MAX_DOTS` dla dużych wymiarów. (b) fala: |offset| ≤ amplituda; kropki o tej samej `spatialPhase` mają równe offsety (koherencja); `stepDots(field, Δt)` przesuwa fazę o `ω·Δt` (porównanie z formułą zamkniętą); kierunek: punkt o fazie zerowej przesuwa się wzdłuż (−cos35°, +sin35°) w ekranie (NE→SW); `speedRadPerSec: 0` → offsety stałe; `wavePhase` ∈ [0, 2π) po 10 000 kroków; clampy configu (amplituda 50 → 10, wavelength 10 → 160, direction −325 → 35). (c) tryb domyślny — istniejące testy bez zmian. |
| `tests/hero-parallax-tilt.test.tsx` | Nowy `it`: paralaksa nie koliduje z falą — test czystej funkcji: offsety fali po `stepDots` niezależne od stałych paralaksy; złożenie `base + waveOffset + parallax` przy `parallax = ±HERO_TILT_MAX_DEG·PARALLAX_PX_PER_DEG` daje przesunięcie każdej kropki o identyczny wektor względem pozycji bez paralaksy (max 4,5 px). Istniejące asercje tiltu/CSS bez zmian. |
| `tests/hero-dot-field.test.tsx` | Rozszerzyć test aktywacji: po kilku klatkach rAF `ctx.arc` wywołany ≥ 1× na klatkę dla każdej kropki w jednym batchu (1× `fill` na klatkę — brak przebiegów impulsów); `Math.random` spy nie wywołany w trakcie pętli (brak jittera/impulsów); po `mousemove` współrzędne `arc` przesunięte jednolicie. RMW — istniejące testy (brak aktywacji). |
| `tests/landing-page-ui.test.tsx` | Regresja: dokładnie jeden `canvas.hero-dot-field[aria-hidden="true"]`, brak `style` — bez nowych snapshotów (brak zmian klas/atrybutów). |

Walidacja końcowa: `npx vitest run`, `npx tsc --noEmit`, `npx vite build`.

## 6. Ryzyka

- **Zmiana kształtu `DotField`** — konsumenci: tylko `HeroDotField.tsx` i testy; pola addytywne.
- **Odczuwalność fali** — parametry domyślne (8 px / 280 px / 1,5 rad/s / 35°) do potwierdzenia wizualnie w review; zmiana wymaga edycji wyłącznie `DEFAULT_WAVE`.
- **Liczba kropek** — +1 kolumna/wiersz względem trybu jitter (`+3` vs `+2`); przy 1920×1080/24 px: ~83×48 ≈ 3 984 → pętla `MAX_DOTS` może zwiększyć gap o 1 px na bardzo dużych ekranach — akceptowalne, identyczne zachowanie jak obecnie.
