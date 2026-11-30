# Plan implementacji: Hero — płynna fala przyciągająca się i podążająca za kursorem / palcem

Branch: `257-hero-plynna-fala-przyciagajaca-sie-i-pod` · Specyfikacja: `specs/257-hero-plynna-fala-przyciagajaca-sie-i-pod/spec.md`
Architektura, schematy, parametry animacji i UX: agent Architekt na **Claude Opus 5.5 (`claude-opus-5-5`), Claude Code CLI**.

## 1. Analiza Code Graph (Reuse-First)

| Moduł | Rola dziś | Decyzja |
|---|---|---|
| `src/lib/heroDotSimulation.ts` (hub, 4 konsumentów: `HeroDotField.tsx`, 3 pliki testów) | Siatka `grid`, `spatialPhase`, `stepDots`, prywatny `applyWave`, `DEFAULT_WAVE`, `WAVE_MAX_AMPLITUDE_PX` | **Rozszerzyć addytywnie**: typ `WaveInteraction`, stałe `WAVE_INTERACTION_DEFAULTS`, helper `wrapPi`, pola `DotField` (`phase`, `phaseSettled`, `waveNumber`, `phaseOffset`), opcjonalny 4. parametr `stepDots(field, dt, rng?, interaction?)`, prywatny `applyInteractiveWave`. `applyWave` reużyty jako szybka ścieżka (bez zmian). |
| **NOWY** `src/lib/heroPointerFollower.ts` | — (dziś wygładzanie wskaźnika istnieje tylko inline dla paralaksy) | Czysty moduł bez DOM: krytycznie tłumiona sprężyna focusu, zaangażowanie `m`, sterowanie kierunkiem. Obiekt followera **strukturalnie spełnia `WaveInteraction`** (pola `focusX/focusY/engagement/steerX/steerY`) → zero adapterów i alokacji. Nie duplikuje niczego z Code Graphu (paralaksa zostaje przy swoim wygładzaniu 180 ms, aby nie zmieniać jej zachowania i testów). |
| `src/components/HeroDotField.tsx` (2 konsumentów: `Hero.tsx`, `tests/hero-dot-field.test.tsx`) | Cykl życia, `tick/draw/syncSize`, mysz, paralaksa | **Rozszerzyć**: nowa eksportowana `HERO_DOT_FIELD_MEDIA_QUERY`, listenery dotyku + guard emulacji myszy, leniwe odświeżanie bounds po `scroll`, spięcie wejście → follower → `stepDots(..., follower)`. `draw()`, `readCssTokens()`, observers, cap FPS — bez zmian. |
| `src/hooks/useHeroTilt.ts` (4 konsumentów) | `HERO_TILT_MEDIA_QUERY`, `HERO_TILT_MAX_DEG` | **Bez zmian**. `HERO_TILT_MAX_DEG` dalej używany przez paralaksę; `HERO_TILT_MEDIA_QUERY` przestaje sterować aktywacją canvasu (dalej steruje tiltem mockupu). |
| `src/components/Hero.tsx`, `src/styles/*.css` | Kompozycja, CSS canvasu i fallbacku | **Bez zmian** (reguła `[data-dot-field='active']::after` nie ma media query — działa też na mobile; `pointer-events:none` na canvasie, więc zdarzenia trafiają do `<section>`). |

**Blast radius**:
- `heroDotSimulation.ts` — zmiany addytywne; bez `interaction` ścieżka i wyniki identyczne (testy `tests/hero-dot-simulation.test.ts` bez zmian asercji). Nowe pola `DotField` wypełniane w obu trybach (spójny kształt).
- `HeroDotField.tsx` — zmiana MQ aktywacji wpływa na mocki `matchMedia` w `tests/hero-dot-field.test.tsx` i `tests/hero-parallax-tilt.test.tsx` (mocki zwracają `matches` wyłącznie dla `HERO_TILT_MEDIA_QUERY`) → **aktualizacja helperów mocków** (nie asercji). Test „nie aktywuje na mobile” zmienia semantykę zgodnie z FR-4 (mobile aktywuje, RMW nie) — świadoma zmiana wymagań. `tests/landing-page-ui.test.tsx` — mock zwraca `true` tylko dla `reduce` → canvas nieaktywny jak dotąd (regresja bez zmian).
- Liczba `fill()` na klatkę (1), brak `Math.random`, brak inline `style`, cleanup StrictMode — muszą pozostać zielone.

## 2. Schemat przepływu danych

```
 mousemove / touchstart / touchmove (passive, section)        scroll (passive, window)
        │  clientX/Y, kind, lastTouchAt guard                          │ boundsDirty = true
        ▼                                                              ▼
 pointerX/Y, pointerKind, hasPointer  ──────────── tick(ts) ── refresh bounds (≤1×/klatkę, tylko gdy hasPointer && dirty)
                                                     │
   paralaksa (bez zmian: 180 ms, ±4,5 px) ◄──────────┤ nx, ny
                                                     │ local = client − bounds − smoothPara
                                                     ▼
                       setPointerTarget(follower, localX, localY, kind) | releasePointer(follower)
                       stepPointerFollower(follower, dt)        ← heroPointerFollower.ts (czysty)
                                                     │ follower: WaveInteraction {focusX, focusY, engagement, steerX, steerY}
                                                     ▼
                       stepDots(field, dt, undefined, follower) ← heroDotSimulation.ts (czysty)
                         ├─ idle && phaseSettled → applyWave()            (FR #255, bez zmian)
                         └─ inaczej → applyInteractiveWave()              (FR-1)
                                                     ▼
                       draw(smoothParaX, smoothParaY)  (bez zmian: 1×beginPath/arc*N/fill)
```

## 3. Decyzje architektoniczne (typ fali i algorytm — wybór architekta)

1. **Typ mieszany „Gravity-Lens Steered Wave”**: zamiast podmieniać falę płaską na koncentryczną (skokowa zmiana charakteru) lub tylko obracać falę płaską (kropki daleko od środka obrotu „przemiatają” fazą), **interpolujemy liniowo pola fazy** płaskiej (sterowanej) i radialnej zbieżnej, z kotwicą w punkcie wskazania. Poziomice to stożkowe z ogniskiem w kursorze — grzbiety „owijają się” wokół kursora i płyną do niego; `mMax = 0,85` zostawia 15% przepływu bazowego, więc kierunek marki (NE→SW) jest wciąż czytelny.
2. **Ogranicznik szybkości fazy per kropka** to kluczowa gwarancja „bez szarpania przy szybkich / bez opóźnień przy wolnych”: każde przestawienie geometrii fali (ruch focusu, skręt kierunku, zmiana `m`) jest realizowane z prędkością fazy ≤ `ω + 6 rad/s`; wolne zmiany mieszczą się w limicie, więc są odwzorowane natychmiast. Kosztuje 1 `Float32Array(count)` (≤ 16 KB) i kilka operacji arytmetycznych na kropkę.
3. **Polaryzacja nieznormalizowana** `(1−m)·steer + m·û` — ciągła wszędzie (miękki promień `ε = 12 px` usuwa osobliwość w focusie), amplituda naturalnie słabnie tam, gdzie kierunki się znoszą (brak „przełamania” fali).
4. **Lens pull** — Lorentzowski profil (jedno dzielenie współdzielone ze „swell”), zero w focusie (kropki nie zapadają się w punkt), max `6 px·m` przy `R = 140 px`. Gradient przemieszczenia ≤ `2·pullPx/R ≈ 0,09` ≪ 1 → kropki nigdy nie zamieniają się miejscami; siatka pozostaje regularna topologicznie.
5. **Krytycznie tłumiona sprężyna (rozwiązanie analityczne)** dla focusu — stabilna dla każdego `dt` (pauzy rAF, 30/60/120 Hz), C¹-ciągła, bez overshootu; teleport przy pierwszym zaangażowaniu, by efekt nie „przylatywał” z poprzedniego miejsca.
6. **Szybka ścieżka** = dokładnie dotychczasowy `applyWave` → zero regresji i zero kosztu w stanie spoczynku; przejście spoczynek ↔ interakcja bez skoków dzięki inicjalizacji `phase[]` i detekcji „osiadnięcia” (`maxErr < 1e-4`).
7. **Mobile**: aktywacja canvasu przez `(prefers-reduced-motion: no-preference)`; dotyk na pasywnych `touchstart/touchmove` (te zdarzenia są dostarczane również w trakcie natywnego przewijania, w przeciwieństwie do `pointermove`, który kończy się `pointercancel` przy starcie scrolla). Brak `preventDefault`/`touch-action` → scroll i gesty nienaruszone. Leniwe bounds po `scroll` usuwają rozjazd współrzędnych podczas przewijania (dotyczy też myszy + kółka).
8. **Dryf/mikropulsy**: bez zmian względem produkcji (wyłączone w ścieżce fali od FR #255, dostępne przy `ENABLE_WAVE = false`). Patrz spec FR-5.
9. **SRP**: biblioteka symulacji = geometria fali; follower = dynamika wejścia; komponent = DOM/zdarzenia/cykl życia/rysowanie. Oba moduły `lib` są czyste i deterministyczne (testy bez jsdom).

## 4. Kontrakty API

### 4.1 `src/lib/heroDotSimulation.ts` (addytywnie)

```ts
export interface WaveInteraction {
  focusX: number;      // lokalne px pola (te same co baseX)
  focusY: number;
  engagement: number;  // m, clamp [0, 1]; ≤ 0 lub nieskończone ⇒ traktowane jak brak interakcji
  steerX: number;      // jednostkowy kierunek fali (konwencja waveDirX/Y); nieskończony ⇒ waveDir
  steerY: number;
}

export const WAVE_INTERACTION_DEFAULTS = Object.freeze({
  lensRadiusPx: 140,          // R
  pullPx: 6,                  // max przyciągnięcie (przy d = R, m = 1)
  amplitudeSwell: 0.25,       // +25% amplitudy w focusie (cap WAVE_MAX_AMPLITUDE_PX)
  maxPhaseSlewRadPerSec: 6,   // Ω_slew (ponad ω)
  softeningPx: 12,            // ε
  settleEpsilonRad: 1e-4,
});

export function wrapPi(angle: number): number; // → (−π, π], NaN → 0

export interface DotField {
  // …istniejące pola bez zmian…
  phase: Float32Array;     // grid: count; jitter: length 0
  phaseSettled: boolean;   // true po utworzeniu
  waveNumber: number;      // k = 2π/λ (jitter: 0)
  phaseOffset: number;     // φ0 zawinięte jak w spatialPhase (jitter: 0)
}

export function stepDots(
  field: DotField,
  dtSeconds: number,
  rng?: () => number,
  interaction?: Readonly<WaveInteraction> | null,
): void;
```

Dyspozycja `stepDots` dla `grid` (po aktualizacji `wavePhase` jak dziś):
```
idle = !interaction || !(m > 0) && |steer − waveDir| < 1e-6
if idle && field.phaseSettled → applyWave(field); return
if field.phaseSettled → for i: phase[i] = wrapPi(spatialPhase[i] + wavePhase); phaseSettled = false
maxErr = applyInteractiveWave(field, I, dt, WAVE_INTERACTION_DEFAULTS)
if idle && maxErr < settleEpsilonRad → applyWave(field); phaseSettled = true   // domknięcie co do wartości
```

`applyInteractiveWave` (zero alokacji; stałe liczone raz na klatkę):
```
m = clamp(I.engagement, 0, 1); k = waveNumber; R2 = R²; e = ε
sx, sy = steer (fallback waveDir); Fx, Fy = focus
a = (1−m)·k·sx; b = (1−m)·k·sy; mk = m·k
c0 = k·(waveDirX·Fx + waveDirY·Fy) + phaseOffset + wavePhase − (1−m)·k·(sx·Fx + sy·Fy) − mk·e
maxStep = (waveOmega + Ω_slew)·dt
for i:
  dx = baseX[i] − Fx; dy = baseY[i] − Fy; d2 = dx²+dy²; ρ = √(d2 + e²); inv = 1/(d2 + R2)
  target = a·baseX[i] + b·baseY[i] + mk·ρ + c0
  diff = wrapPi(target − phase[i]); step = clamp(diff, −maxStep, maxStep)
  phase[i] = wrapPi(phase[i] + step); maxErr = max(maxErr, |diff − step|)
  amp = min(WAVE_MAX_AMPLITUDE_PX, A·(1 + swell·m·R2·inv))
  s = amp·sin(phase[i]); invρ = 1/ρ
  px = (1−m)·sx + m·dx·invρ;  py = (1−m)·sy + m·dy·invρ
  pull = −2·pullPx·m·R·inv
  ox = s·px + pull·dx;  oy = s·py + pull·dy
  clamp |o| ≤ WAVE_MAX_AMPLITUDE_PX + pullPx (margines Float32 jak w applyWave); NaN → 0
return maxErr
```
Uwaga: przy `dt = 0` (`syncSize`) `maxStep = 0` → fazy nie ruszają się (brak skoku); offsety przeliczone dla bieżących faz.

### 4.2 NOWY `src/lib/heroPointerFollower.ts`

```ts
import type { WaveInteraction } from './heroDotSimulation';

export type PointerKind = 'mouse' | 'touch';

export const POINTER_FOLLOWER_DEFAULTS = Object.freeze({
  smoothTimeMouseMs: 90,
  smoothTimeTouchMs: 120,
  engageTauMs: 220,
  releaseTauMs: 700,
  maxEngagement: 0.85,
  engagementSnapEpsilon: 1e-3,
  steerGain: 0.9,
  steerRefSpeedPxPerSec: 900,
  steerTauMs: 600,
  steerSnapEpsilon: 1e-4,
});

export interface PointerFollower extends WaveInteraction {
  velocityX: number; velocityY: number;   // px/s, ze sprężyny
  targetX: number;   targetY: number;
  active: boolean;   kind: PointerKind;
  baseDirX: number;  baseDirY: number;    // dir₀ (= field.waveDirX/Y)
}

export function createPointerFollower(baseDirX: number, baseDirY: number): PointerFollower;
export function setPointerTarget(f: PointerFollower, x: number, y: number, kind: PointerKind): void;
//   nieskończone x/y → ignoruj; jeśli !active && engagement === 0 → teleport focus = target, velocity = 0
export function releasePointer(f: PointerFollower): void;          // active = false (focus zostaje)
export function resetPointerFollower(f: PointerFollower): void;    // stan początkowy (deaktywacja)
export function criticallyDampedStep(
  position: number, velocity: number, target: number, smoothTimeSec: number, dtSec: number,
  out: { position: number; velocity: number },
): void;
//   ω0 = 2/smoothTime; x = pos − target; t = (vel + ω0·x)·dt; e = exp(−ω0·dt)
//   out.position = target + (x + t)·e; out.velocity = (vel − ω0·t)·e
export function stepPointerFollower(
  f: PointerFollower, dtSeconds: number, params?: typeof POINTER_FOLLOWER_DEFAULTS,
): void;
```

`stepPointerFollower` (dt clamp [0, 0,1 s], scratch `out` jako stała modułowa → zero alokacji):
1. Focus: `criticallyDampedStep` po osi X i Y (smoothTime wg `kind`), także po zwolnieniu (płynnie dochodzi do ostatniego celu).
2. Zaangażowanie: cel `active ? maxEngagement : 0`; `m += (cel − m)·(1 − exp(−dt/τ))` (τ engage/release); `|m − 0| < eps` przy zwolnieniu → `0`.
3. Kierunek: `g = active ? steerGain·min(1, |v|/steerRef) : 0`; ruch bazowy `T0 = −dir₀`; cel ruchu `T = normalize(T0 + g·v̂)`; cel steer `= −T`; `steer = normalize(lerp(steer, cel, 1 − exp(−dt/steerTau)))`; fallback `dir₀` dla normy < 1e-6; przy `!active` i odchyleniu < `steerSnapEpsilon` → snap do `dir₀`.

### 4.3 `src/components/HeroDotField.tsx`

- `export const HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)';` — używane w `window.matchMedia(...)` zamiast `HERO_TILT_MEDIA_QUERY` (import `HERO_TILT_MAX_DEG` zostaje).
- Stan: `follower = createPointerFollower(cos θ0, −sin θ0)` z `DEFAULT_WAVE.directionDeg` (spójne z `field.waveDirX/Y`), `pointerKind`, `lastTouchAt`, `boundsDirty`.
- `tick()`: po clampie dt → `if (hasPointer && boundsDirty) refreshBounds()` → paralaksa (bez zmian) → `if (hasPointer && width/height > 0) setPointerTarget(follower, pointerX − left − smoothParaX, pointerY − top − smoothParaY, pointerKind) else releasePointer(follower)` → `stepPointerFollower(follower, dtSec)` → `stepDots(field, dtSec, undefined, ENABLE_WAVE ? follower : null)` → `draw` (bez zmian). Uwaga: `stepDots` przenieść za obliczenie paralaksy (aby focus używał bieżącego `smoothPara`).
- Handlery (wszystkie `{ passive: true }` poza `mouseleave`/`touchend`/`touchcancel`, które nie potrzebują opcji):
  - `handleMouseMove(e)`: `if (e.timeStamp − lastTouchAt < 800) return;` → jak dziś + `pointerKind = 'mouse'`.
  - `handleTouchStart/Move(e)`: `const t = e.touches[0]; if (!t) return; pointerX = t.clientX; pointerY = t.clientY; hasPointer = true; pointerKind = 'touch'; lastTouchAt = e.timeStamp;`
  - `handleTouchEnd(e)`: `lastTouchAt = e.timeStamp; if (e.touches.length === 0) hasPointer = false;` (inaczej przejście na `touches[0]`).
  - `handleScroll()`: `boundsDirty = true`.
- `syncSize()`: dodatkowo `boundsDirty = false`; pole odtwarzane jak dziś (z przeniesieniem `wavePhase`), follower **nie** jest resetowany (ciągłość), `stepDots(field, 0, undefined, follower)` po odtworzeniu.
- `activate()/deactivate()`: rejestracja/usunięcie `touchstart`, `touchmove`, `touchend`, `touchcancel` na `safeArea` oraz `scroll` na `window`; `deactivate()` → `resetPointerFollower(follower)`, `lastTouchAt = −Infinity`.
- Callback `MutationObserver` motywu — bez zmian.

## 5. Parametry animacji (UX, wartości startowe do strojenia wyłącznie przez stałe)

| Parametr | Wartość | Uzasadnienie |
|---|---|---|
| `maxEngagement` | 0,85 | Pełne owinięcie fali wokół kursora przy zachowanym śladzie kierunku marki |
| `engageTauMs` / `releaseTauMs` | 220 / 700 | Szybka reakcja (~0,5 s do 90%), łagodny, „premium” powrót |
| `smoothTimeMouseMs` / `TouchMs` | 90 / 120 | Mysz precyzyjna; palec drga i ma niższą częstotliwość próbkowania |
| `lensRadiusPx` / `pullPx` | 140 / 6 | Soczewka ~6 komórek siatki; przyciągnięcie < ¼ gap — subtelne, bez kolizji kropek |
| `amplitudeSwell` | 0,25 | 8 → 10 px przy kursorze (cap `WAVE_MAX_AMPLITUDE_PX`) |
| `maxPhaseSlewRadPerSec` | 6 | Max ~1 Hz dodatkowej oscylacji przy gwałtownych zmianach — płynne, bez migotania |
| `steerGain` / `steerRefSpeedPxPerSec` / `steerTauMs` | 0,9 / 900 / 600 | Skręt do ~64° przy energicznym ruchu, bez nerwowości przy drobnych ruchach |
| `softeningPx` | 12 | ½ gap — brak osobliwości w focusie |

## 6. Strategia testów

- **Czyste moduły (bez jsdom)**: `tests/hero-pointer-follower.test.ts` (nowy) i rozszerzenie `tests/hero-dot-simulation.test.ts` — formuły zamknięte, ograniczenia, monotoniczność, kierunek grzbietów, ograniczenie prędkości, powrót do bazowej fali co do wartości, brak NaN.
- **Komponent (jsdom)**: helper mocka `matchMedia` przyjmuje zbiór pasujących zapytań (domyślnie `HERO_DOT_FIELD_MEDIA_QUERY` + `HERO_TILT_MEDIA_QUERY`); zdarzenia dotyku tworzone jako `new Event('touchmove', { bubbles: true })` z `Object.defineProperty(evt, 'touches', …)` (jsdom nie ma konstruktora `Touch`); spy na `addEventListener` do weryfikacji `passive: true`.
- Walidacja: `npm test`, `npm run typecheck`, `npm run build`; manualnie: Chrome DevTools Performance (desktop 1920×1080 DPR 1/2; mobile emulacja 390×844 DPR 3→cap 2, CPU 4× throttling) + fizyczny telefon (iOS Safari, Android Chrome): płynność, brak blokady scrolla.

## 7. Ryzyka i mitigacje

| Ryzyko | Mitigacja |
|---|---|
| Koszt CPU na słabych telefonach | ~1000 kropek na mobile (mały viewport), 1 sin + 1 sqrt + 2 div/kropkę; szybka ścieżka w spoczynku; IO/visibility pauzują pętlę |
| Rozjazd współrzędnych przy scrollu (dotyk) | `boundsDirty` + odświeżenie ≤ 1×/klatkę |
| Emulowany `mousemove` po tapnięciu „zawiesza” zaangażowanie | Guard 800 ms od ostatniego zdarzenia dotyku |
| Precyzja Float32 przy długich sesjach | `wrapPi` dla fazy per kropka, `wavePhase` mod 2π (jak dziś) |
| Regresja testów przez zmianę MQ | Aktualizacja helperów mocków w T009, semantyka „mobile aktywuje” udokumentowana w spec FR-4 |
