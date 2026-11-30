Wdrożyłem rozwiązanie dla zadania „Hero: płynna fala przyciągająca się i podążająca za kursorem (desktop/mobil) — z wymuszonym CLI Opus-5-5 jako architekt/designer”:

### Co zostało naprawione i dodane

1. **Zapytanie Media Query aktywacji canvasu (`T006`)** (`src/components/HeroDotField.tsx`)

   - Dodano eksportowaną stałą `export const HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)'` umożliwiającą aktywację warstwy canvasu na urządzeniach mobilnych i tabletach (z zachowaniem poszanowania preferencji `prefers-reduced-motion`).

   - Zastąpiono `HERO_TILT_MEDIA_QUERY` przez `HERO_DOT_FIELD_MEDIA_QUERY` w wywołaniu `window.matchMedia(...)` i usunięto nieużywany import `HERO_TILT_MEDIA_QUERY` z `src/hooks/useHeroTilt.ts` (pozostawiając `HERO_TILT_MAX_DEG` dla paralaksy oraz nienaruszoną logikę `activate`/`deactivate`/`handleMqChange`).

2. **Testy jednostkowe followera wskaźnika (`T005`)** (`tests/hero-pointer-follower.test.ts`)

   - Dodano zestaw 8 testów jednostkowych weryfikujących moduł `heroPointerFollower` (monotoniczna zbieżność sprężyny `criticallyDampedStep` bez overshootu i niezależność od FPS, teleportacja punktu `focus` przy pierwszym zaangażowaniu, wykładnicze narastanie i zanik `engagement`, sterowanie kierunkiem `steer` z zachowaniem jednostkowej normy i odpornością na degenerację, sanitizacja `NaN`/`Infinity`, `resetPointerFollower` oraz kompatybilność z `WaveInteraction` w `stepDots`).

3. **Moduł dynamiki followera wskaźnika (`T004`)** (`src/lib/heroPointerFollower.ts`)

   - Zaimplementowano czysty moduł `heroPointerFollower` (analityczna sprężyna krytycznie tłumiona `criticallyDampedStep`, wykładnicze zaangażowanie `engagement`, sterowanie kierunkiem `steer` oraz pełna sanitizacja wejścia bez alokacji w pętli krokowej).

4. **Biblioteka symulacji fali interaktywnej (`T001`–`T003`)** (`src/lib/heroDotSimulation.ts`, `tests/hero-dot-simulation.test.ts`)

   - Rozszerzono `DotField` oraz `stepDots` o model „Gravity-Lens Steered Wave” (`WaveInteraction`, `WAVE_INTERACTION_DEFAULTS`, `wrapPi`, `applyInteractiveWave` z ogranicznikiem prędkości fazy i szybką ścieżką `applyWave` w stanie spoczynku) wraz z testami jednostkowymi.
