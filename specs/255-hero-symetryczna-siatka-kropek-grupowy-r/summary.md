Wdrożyłem rozwiązanie dla zadania „Hero: symetryczna siatka kropek + grupowy ruch falowy (traveling wave) zamiast chaotycznego jittera”:

### Co zostało naprawione i dodane

1. **Rozszerzenie typów i walidacji konfiguracji symulacji kropek** (`src/lib/heroDotSimulation.ts`)

   - Dodano typ `DotFieldMode = 'jitter' | 'grid'`, interfejs `WaveParams` (`amplitude`, `dirX`, `dirY`, `omega`, `phaseOffset`), stałą `WAVE_MAX_AMPLITUDE_PX = 10` oraz domyślne parametry fali `DEFAULT_WAVE` / `WAVE_DEFAULTS` (`amplitudePx: 8`, `wavelengthPx: 280`, `speedRadPerSec: 1.5`, `directionDeg: 35`, `phaseOffset: 0`).

   - Rozszerzono interfejs `DotFieldConfig` o opcjonalne parametry trybu siatki i fali (`mode`, `devicePixelRatio`, `dpr`, `amplitudePx`, `wavelengthPx`, `speedRadPerSec`, `directionDeg`, `phaseOffset`) oraz interfejs `DotField` o pola stanu fali (`mode`, `spatialPhase`, `wavePhase`, `waveTime`, `phaseSin`, `phaseCos`, `wave`, `waveAmplitude`, `waveOmega`, `waveDirX`, `waveDirY`).

   - Rozbudowano funkcję `clampConfig()` o rozwiązywanie i ograniczanie nowych parametrów (tryb domyślnie `'jitter'`, DPR ograniczony do bezpiecznego przedziału, amplituda ograniczona z uwzględnieniem `WAVE_MAX_AMPLITUDE_PX` oraz `0.45 * gap`, długość fali `[160, 480]`, prędkość kątowa `[0, 3]`, kierunek normalizowany modulo `360`, przesunięcie fazowe skończone z fallbackiem do wartości domyślnych dla `NaN`/`Infinity`) przy pełnym zachowaniu dotychczasowej logiki dla `width`, `height`, `gap` i `jitter`.
