# Plan implementacji: Hero — mikrodynamika kropek (canvas)

Branch: `252-hero-asynchroniczna-mikrodynamika-kropek` · Specyfikacja: `specs/252-hero-asynchroniczna-mikrodynamika-kropek/spec.md`

## 1. Analiza Code Graph (Reuse-First)

| Moduł | Rola | Decyzja |
|---|---|---|
| `src/components/Hero.tsx` (used by 3, via `src/App.tsx`) | Host sekcji `#hero`, `sectionRef` | **Rozszerzyć**: dodać jedno `<HeroDotField areaRef={sectionRef} />` jako pierwsze dziecko `<section>`. Reszta struktury i copy bez zmian. |
| `src/hooks/useHeroTilt.ts` | Eksportuje `HERO_TILT_MEDIA_QUERY`, `HERO_TILT_MAX_DEG` | **Reużyć importem** (stałe). Hook **nie jest modyfikowany** (zero ryzyka dla `tests/hero-parallax-tilt.test.tsx`). Brak duplikacji MQ ani limitu kąta. |
| `src/styles/sections.css`, `src/styles/tokens.css` | Warstwa CSS `::after`, tokeny `--hero-dots*` | **Rozszerzyć**: reguła `.hero-dot-field`, ukrycie `::after` przy `data-dot-field='active'`; tokeny `--hero-dot-field-*`. |
| `tests/hero-parallax-tilt.test.tsx` | Helpery mocków (matchMedia/IO/rAF) i regresja CSS | Istniejące testy — **regresja**; nowe testy w osobnym pliku, helpery kopiowane lokalnie (pliki testowe nie eksportują helperów). |

Blast radius: `Hero.tsx` jest współdzielony z `src/App.tsx`, `tests/landing-page-ui.test.tsx`, `tests/hero-parallax-tilt.test.tsx`. Zmiana to dodanie jednego dziecka; weryfikacja regresyjna obu plików testowych (T004). Brak nowych zależności npm.

## 2. Decyzje architektoniczne

1. **Podział SRP**: (a) czysta logika symulacji bez DOM — `src/lib/heroDotSimulation.ts` (nowy, testowalny unit-testem na deterministycznym RNG); (b) komponent/efekt z cyklem życia i canvasem — `src/components/HeroDotField.tsx`; (c) CSS/tokeny.
2. **Wczesne wyjście (kluczowe dla regresji)** w `useEffect` komponentu, w tej kolejności, zanim powstanie jakikolwiek observer/nasłuch/rAF: (1) brak `canvas`/`area`, (2) brak `window.matchMedia` lub `window.IntersectionObserver`, (3) `canvas.getContext('2d') === null` (jsdom). Dopiero potem: `matchMedia(HERO_TILT_MEDIA_QUERY)` + listener `change` → `evaluate()`. Dzięki temu istniejące testy (liczba instancji IO, liczba rAF/cancel, listenery `mousemove` na sekcji, `getChangeListenerCount() === 0`) pozostają prawdziwe.
3. **Aktywacja** `activate()` (gdy MQ pasuje): ustawia `area.dataset.dotField = 'active'`, tworzy `IntersectionObserver` (viewport), `ResizeObserver` (jeśli jest), `visibilitychange` na `document`, `mousemove`/`mouseleave` (passive) na `area`, inicjalizuje siatkę. `deactivate()` odwraca wszystko, cancel rAF, `clearRect`, usuwa atrybut. Pętla działa tylko gdy `intersecting && !document.hidden`.
4. **Pętla bez alokacji**: `Float32Array` (`bx, by, ox, oy, tau, phase`) + stała pula impulsów (8 × `{index, start, duration}` w typowanych tablicach), jedna zbindowana funkcja `tick` utworzona raz; wewnątrz pętli brak literałów obiektów/tablic. Poisson: odstęp `-ln(U)/λ` liczony przy zdarzeniu, nie w tablicy.
5. **Paralaksa**: `mousemove` zapisuje tylko `pointerX/Y` (bez rAF — rysowanie i tak jest w pętli), w ticku `getBoundingClientRect()` jest cache'owany (odświeżany przy resize/IO, nie per klatka); wygładzanie wykładnicze `1 - exp(-dt/180ms)`.
6. **Brak inline style / brak `will-change`**: rozmiar canvasu przez atrybuty `width`/`height` (nie `style`); CSS kontroluje `width/height:100%`. Zgodne z NFR-4 i istniejącymi asercjami.
7. **CSS**: 
   - `.hero-dot-field { position:absolute; inset:0; width:100%; height:100%; z-index:-1; pointer-events:none; display:block; mask-image: (jak ::after) }` — w bazie, bez `will-change`.
   - `.section-hero[data-dot-field='active']::after { opacity:0; animation:none; }` — umieszczone **po** regułach `::after` (baza, RMW, desktop MQ), selektor o wyższej specyficzności.
   - `@media (prefers-reduced-motion: reduce) { .hero-dot-field { display:none } }` jako dodatkowy pas bezpieczeństwa.
   - Tokeny w `tokens.css`: `--hero-dot-field-color:#ffffff; --hero-dot-field-alpha:0.2; --hero-dot-field-radius:1.25; --hero-dot-field-gap:var(--hero-dots-size)`. Odczyt gap przez `getComputedStyle` zwraca tekst `var()` rozwiązany do `24px` — parsować `parseFloat`.
8. **Znana zmiana (NFR-5)**: aktywny canvas ukrywa `::after`, więc scroll-paralaksa `background-attachment: fixed` nie jest widoczna na desktopie; zastępuje ją paralaksa kursora. Reguły CSS z `background-attachment: fixed` zostają (testy FR #251).

## 3. Szczegóły algorytmu (`src/lib/heroDotSimulation.ts`)

API (czyste funkcje + fabryka stanu, RNG wstrzykiwany `() => number` dla testów):
- `clampConfig(raw)` → `{ gap, radius, alpha, color, driftPeriodMs }` z domyślnymi i clampami.
- `createDotField(width, height, config, rng)` → `{ count, bx, by, ox, oy, tau, ... }` (limit 4000, jitter ±0.25·gap, margines 1 komórki).
- `stepDots(field, dtSec, rng)` → OU: `o += -o/τ·dt + σ·√(2dt/τ)·gauss`, σ=2 px, clamp ±`MICRO_MOTION_MAX_PX = 6`. Gauss przez Box–Muller z cache'owaną drugą wartością (skalar w stanie, bez alokacji).
- `stepPulses(field, nowMs, dtSec, lambda, rng)` → Poisson (`nextPulseAtMs`), pula 8, czas 180–300 ms.
- `pulseEnvelope(p)` = `0.5 − 0.5·cos(2πp)`.
- `globalDrift(tMs, periodMs, out)` → zapisuje do `out.x/out.y` (A=8 px).
Stałe eksportowane: `MICRO_MOTION_MAX_PX=6`, `PULSE_ALPHA_BOOST=0.4`, `PULSE_RADIUS_BOOST_PX=0.5`, `PULSE_POOL_SIZE=8`, `MAX_DOTS=4000`, `PARALLAX_PX_PER_DEG=1.5`.

## 4. Strategia testów

- `tests/hero-dot-simulation.test.ts` (unit, czysta logika): clamp ≤6 px, zakres τ, limit kropek, obwiednia (0 na krańcach, 1 w środku), pula ≤8, średnia intensywność Poissona w [0.5, 2]/s dla deterministycznego RNG, zakres okresu dryfu 28–56 s.
- `tests/hero-dot-field.test.tsx` (komponent, jsdom + stuby): `HTMLCanvasElement.prototype.getContext` → stub 2D (spy na `arc/fill/clearRect/setTransform`), mocki matchMedia/IO/rAF/`document.hidden`. Scenariusze: inicjalizacja → `data-dot-field="active"` i rAF; RMW (MQ=false) → brak IO/rAF/atrybutu; IO `false` → cancel rAF; `visibilitychange` hidden → cancel; zmiana MQ → dezaktywacja i usunięcie atrybutu; unmount w `StrictMode` → brak nasłuchów (`removeEventListener` zrównoważony z `addEventListener`), disconnect observerów, brak pending rAF; brak `getContext` → brak IO i listenerów; canvas ma `aria-hidden`, brak `style`; CSS (reguła `.hero-dot-field` `pointer-events:none`, ukrycie `::after`).
- Regresja: `tests/hero-parallax-tilt.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/project-setup.test.ts`, `tsc`/`vite build`.
- E2E/vis-reg (poza zakresem uruchomienia tutaj): opis — snapshot z wyłączonym rAF; canvas nie zmienia layoutu.

## 5. Kolejność i zależności

T001 (logika `src/lib/heroDotSimulation.ts` + unit testy) → T002 (komponent + CSS/tokeny + integracja w `Hero.tsx`) → T003 (testy komponentu) → T004 (regresja/uzupełnienie). T003 może startować równolegle z końcówką T002 po ustaleniu kontraktu pliku.
