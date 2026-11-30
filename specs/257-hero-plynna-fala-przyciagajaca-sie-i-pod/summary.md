Wdrożyłem rozwiązanie dla zadania „Hero: płynna fala przyciągająca się i podążająca za kursorem (desktop/mobil) — z wymuszonym CLI Opus-5-5 jako architekt/designer”:

### Co zostało naprawione i dodane

1. **Testy jednostkowe followera wskaźnika (`T005`)** (`tests/hero-pointer-follower.test.ts`)

   - Dodano pełny zestaw 8 testów jednostkowych weryfikujących moduł `heroPointerFollower`:
     1. Monotoniczna zbieżność `criticallyDampedStep` do celu bez overshootu dla `dt ∈ {1/120, 1/60, 1/30, 0.1}`, ciągłość prędkości C¹ od stanu spoczynku oraz niezależność od liczby klatek na sekundę (`N` kroków `1/120 s` ≈ `N/2` kroków `1/60 s` w tolerancji `≤ 0,5 px`).
     2. Teleportacja punktu `focus` i zerowanie prędkości przy pierwszym wywołaniu `setPointerTarget` z `engagement === 0` oraz brak teleportacji przy kolejnych aktualizacjach celu.
     3. Wykładnicze narastanie `engagement` (`≈ 0.85·(1−e⁻¹)` po `220 ms` z tolerancją `0,02`), ograniczenie do `maxEngagement` (`0,85`) oraz monotoniczny zanik po `releasePointer` aż do dokładnego zera (`0`).
     4. Sterowanie kierunkiem fali (`steer`) przy ruchu celu w lewo z prędkością `1500 px/s`: wzrost kąta odchylenia od `baseDir` (do `≤ 65°`), zgodność kierunku propagacji grzbietów (`−steer`) z kierunkiem ruchu, zachowanie jednostkowej normy `|steer| = 1` (tol. `1e-6`) oraz powrót (snap) do `baseDir` po zwolnieniu wskaźnika.
     5. Odporność na degenerację (brak `NaN`) przy ruchu dokładnie przeciwnym do bazowego kierunku propagacji grzbietów (`−baseDir`).
     6. Ignorowanie wartości nieliczbowych / nieskończonych (`NaN`, `±Infinity`) w `setPointerTarget` oraz `dtSeconds`.
     7. Przywracanie pełnego stanu początkowego przez `resetPointerFollower`.
     8. Strukturalna kompatybilność obiektu `PointerFollower` z kontraktem `WaveInteraction` przyjmowanym przez `stepDots` z `src/lib/heroDotSimulation.ts`.

2. **Moduł dynamiki followera wskaźnika** (`src/lib/heroPointerFollower.ts`)

   - Zapewniono implementację czystego modułu `heroPointerFollower` (analityczna sprężyna krytycznie tłumiona `criticallyDampedStep`, wykładnicze zaangażowanie `engagement`, sterowanie kierunkiem `steer` oraz pełna sanitizacja wejścia bez alokacji w pętli krokowej), wymaganego do uruchomienia i przejścia zestawu testów `T005`.

3. **Biblioteka symulacji fali interaktywnej (`T001`–`T002`)** (`src/lib/heroDotSimulation.ts`)

   - Rozszerzono `DotField` oraz `stepDots` o model „Gravity-Lens Steered Wave” (`WaveInteraction`, `WAVE_INTERACTION_DEFAULTS`, `wrapPi`, `applyInteractiveWave` z ogranicznikiem prędkości fazy i szybką ścieżką `applyWave` w stanie spoczynku).
