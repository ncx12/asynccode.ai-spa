Wdrożyłem rozwiązanie dla zadania „Paralaksa oparta o scroll dla plamy jasnej w sekcji 2 i kratek w tle sekcji 3 + eliminacja przeskoku na wejściu w paralaksie hero”:

### Co zostało naprawione i dodane

1. **Rampa płynnego narastania paralaksy hero** (`src/lib/parallax.ts`, `src/components/HeroDotField.tsx`)

   - Dodano stałą `PARALLAX_ENGAGE_RAMP_MS = 600` oraz czystą funkcję `parallaxEngageGain(elapsedMs)` opartą o krzywą smoothstep `0..1` (zwracającą `0` dla wartości `<= 0` lub nieskończonych oraz `1` powyżej `600 ms`), co zapewnia zerową prędkość początkową efektu.

   - W pętli `tick` komponentu `HeroDotField` wprowadzono akumulator `engageMs`, który podczas aktywnego wejścia kursora (`updateFromCursor`) lub czujnika orientacji (`hasOrientation`) moduluje współczynnik wygładzania (`parallaxSmoothingAlpha(dtMs) * parallaxEngageGain(engageMs)`), eliminując szarpnięcie na wejściu przy zachowaniu dotychczasowej pełnej amplitudy (`HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24`, `HERO_TILT_MAX_DEG = 3`) oraz dotychczasowej dynamiki wygaszania po opuszczeniu obszaru.

   - Zsynchronizowano zerowanie `engageMs` ze wszystkimi ścieżkami resetu paralaksy (wyłączenie `enableParallax`, opuszczenie kursora/dotyku, przewijanie mobilne, wyjście sekcji hero poza viewport oraz dezaktywacja komponentu).

2. **Względna kalibracja bazowa czujnika device-tilt w kontrolerze hero** (`src/hooks/useHeroTilt.ts`)

   - W `createHeroTiltController()` dodano prywatną bazę odniesienia `gamma/beta` zapisywaną przy pierwszym poprawnym (skończonym, nieblokowanym przez aktywny wskaźnik ani cooldown po mobilnym scrollu) odczycie `updateFromOrientation`, dzięki czemu pierwszy odczyt stanowi punkt neutralny (`0°`, brak skoku przy telefonie trzymanym pod kątem).

   - Kolejne odczyty orientacji przekazywane do `computeHeroOrientationTilt` bazują na deltach względnych zawijanych do przedziału `±180°` (z pełnym zakresem wychylenia `±30°`).

   - Zachowano bazę kalibracji podczas `releasePointer()` oraz `suppressOnMobileScroll()`, natomiast `reset()` (w tym przy wyjściu hero z viewportu) czyści bazę i wymusza ponowną kalibrację przy kolejnej aktywacji.

3. **Testy jednostkowe i integracyjne paralaksy hero** (`tests/parallax.test.ts`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`)

   - Rozszerzono testy o weryfikację funkcji `parallaxEngageGain` i stałej `PARALLAX_ENGAGE_RAMP_MS`, bardzo małego pierwszego kroku oraz ściśle rosnących kolejnych kroków przy wejściu kursora i aktywacji tilt, pełnego wygaszania po `mouseleave` i ponownego narastania przy kolejnym wejściu.

   - Dodano testy weryfikujące neutralny pierwszy odczyt `deviceorientation` (`0`), zawijanie kątów przez granicę `±180°`, zachowanie bazy po `releasePointer` / `suppressOnMobileScroll` oraz rekalibrację po `reset()` i wyjściu sekcji hero poza viewport.
