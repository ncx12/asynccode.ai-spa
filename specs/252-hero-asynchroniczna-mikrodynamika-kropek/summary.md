Wdrożyłem rozwiązanie dla zadania „Hero: asynchroniczna mikrodynamika kropek (canvas) — globalny dryf + losowe mikro‑ruchy/puls”:

### Co zostało naprawione i dodane

1. **Czysta logika symulacji mikrodynamiki kropek** (`src/lib/heroDotSimulation.ts`, `tests/hero-dot-simulation.test.ts`)

   - Zaimplementowano bezalokacyjny silnik symulacji 2D oparty na typowanych tablicach `Float32Array`/`Int32Array` z twardym limitem `MAX_DOTS = 4000` (automatyczne powiększenie odstępu siatki przy dużej powierzchni z zachowaniem minimalnego rozstawu 12 px, jittera ±25% i marginesu 1 komórki).

   - Dodano proces Ornsteina–Uhlenbecka 2D (`stepDots`) z indywidualnym czasem relaksacji `τ ∈ [1.5 s, 4 s]`, generatorem Boxa–Mullera z cachem w tablicy oraz ścisłym ograniczeniem amplitudy `MICRO_MOTION_MAX_PX = 6` px i kroku `dt ≤ 100 ms`.

   - Zaimplementowano generator impulsów Poissona (`stepPulses`, domyślnie `λ = 1.2` zdarzeń/s, czas trwania 180–300 ms, stała pula `PULSE_POOL_SIZE = 8`), obwiednię cosinusową `pulseEnvelope` (`0.5 − 0.5·cos(2πp)`) oraz sinusoidalny dryf globalny `globalDrift` zsynchronizowany z okresem 28–56 s.

2. **Komponent Canvas 2D `HeroDotField`, integracja z Hero oraz tokeny i reguły CSS** (`src/components/HeroDotField.tsx`, `src/components/Hero.tsx`, `src/styles/sections.css`, `src/styles/tokens.css`)

   - Stworzono dekoracyjny komponent `<canvas className="hero-dot-field" aria-hidden="true">` montowany jako pierwsze dziecko `<section id="hero">`, bez atrybutów inline `style` i z `pointer-events: none`.

   - Zastosowano wczesne wyjścia przed utworzeniem obserwatorów lub listenerów (sprawdzenie `matchMedia`, `IntersectionObserver` oraz bezpieczne wykrycie wsparcia kontekstu Canvas 2D bez błędów w jsdom), zachowując pełną kompatybilność z istniejącym hookiem `useHeroTilt` (`HERO_TILT_MEDIA_QUERY`, `HERO_TILT_MAX_DEG`).

   - Dodano obsługę cyklu życia `activate()` / `deactivate()`: atrybut `data-dot-field="active"` na sekcji Hero wygaszający warstwę CSS `::after`, pauzowanie pętli `requestAnimationFrame` poza viewportem (`IntersectionObserver`) oraz w ukrytej karcie (`visibilitychange`), skalowanie `devicePixelRatio` (max 2), `ResizeObserver`, grupowe rysowanie (`batch draw`) bez alokacji w pętli oraz paralaksę kursora (`±4.5 px`, wygładzanie wykładnicze ~180 ms).

   - Rozszerzono `src/styles/tokens.css` o tokeny `--hero-dot-field-color`, `--hero-dot-field-alpha`, `--hero-dot-field-radius`, `--hero-dot-field-gap` oraz `src/styles/sections.css` o styl `.hero-dot-field` (maska górna 96 px, ukrycie w `prefers-reduced-motion: reduce`) i wygaszenie `.section-hero[data-dot-field='active']::after`.

3. **Testy jednostkowe komponentu oraz regresja i walidacja końcowa** (`tests/hero-dot-field.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/project-setup.test.ts`)

   - Zaimplementowano zestaw testów `tests/hero-dot-field.test.tsx` w Vitest weryfikujący aktywację na desktopie, rysowanie na canvasie, pauzowanie przy `isIntersecting = false` i `document.hidden = true`, dynamiczną dezaktywację przy zmianie media query (`prefers-reduced-motion: reduce`), brak wycieków listenerów/observerów/rAF w `StrictMode` oraz kontrakty CSS.

   - Rozszerzono `tests/landing-page-ui.test.tsx` o asercję potwierdzającą, że sekcja Hero zachowuje nienaruszony nagłówek `h1#hero-heading`, przyciski CTA oraz renderuje dokładnie jeden element `canvas.hero-dot-field[aria-hidden="true"]` jako pierwsze dziecko sekcji.

   - Zweryfikowano pełny zestaw testów (`vitest run`), kontrolę typów TypeScript (`tsc --noEmit`) oraz produkcyjny build (`vite build`).
