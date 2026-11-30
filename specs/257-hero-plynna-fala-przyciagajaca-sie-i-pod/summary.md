Wdrożyłem rozwiązanie dla zadania „Hero: płynna fala przyciągająca się i podążająca za kursorem (desktop/mobil) — z wymuszonym CLI Opus-5-5 jako architekt/designer”:

### Co zostało naprawione i dodane

1. **Typy, stałe i pola stanu interakcji w bibliotece symulacji** (`src/lib/heroDotSimulation.ts`)

   - Dodano eksportowany interfejs `WaveInteraction` (`focusX`, `focusY`, `engagement`, `steerX`, `steerY`) określający kontrakt stanu wskaźnika na pojedynczą klatkę symulacji.

   - Dodano zamrożoną stałą `WAVE_INTERACTION_DEFAULTS` zawierającą parametry fizyki fali interaktywnej (`lensRadiusPx: 140`, `pullPx: 6`, `amplitudeSwell: 0.25`, `maxPhaseSlewRadPerSec: 6`, `softeningPx: 12`, `settleEpsilonRad: 1e-4`).

   - Zaimplementowano funkcję pomocniczą `wrapPi(angle)` zawijającą kąty do przedziału `(−π, π]` (z obsługą korekty na granicy `−π → π` oraz ochroną przed wartościami nieskończonymi/`NaN` zwracającymi `0`).

   - Rozszerzono interfejs `DotField` oraz fabrykę `createDotField` o pola stanu interakcji (`phase: Float32Array`, `phaseSettled: boolean`, `waveNumber: number`, `phaseOffset: number`) zarówno dla trybu `'grid'`, jak i `'jitter'` (bez zmiany zużycia generatora `rng`).
