Wdrożyłem rozwiązanie dla zadania „Hero: symetryczna siatka kropek + grupowy ruch falowy (traveling wave) zamiast chaotycznego jittera”:

### Co zostało naprawione i dodane

1. **Rozszerzenie typów i walidacji konfiguracji symulacji kropek** (`src/lib/heroDotSimulation.ts`)

   - Dodano typ `DotFieldMode = 'jitter' | 'grid'`, interfejs `WaveParams` (`amplitude`, `dirX`, `dirY`, `omega`, `phaseOffset`), stałą `WAVE_MAX_AMPLITUDE_PX = 10` oraz domyślne parametry fali `DEFAULT_WAVE` / `WAVE_DEFAULTS` (`amplitudePx: 8`, `wavelengthPx: 280`, `speedRadPerSec: 1.5`, `directionDeg: 35`, `phaseOffset: 0`).

   - Rozszerzono interfejs `DotFieldConfig` o opcjonalne parametry trybu siatki i fali (`mode`, `devicePixelRatio`, `dpr`, `amplitudePx`, `wavelengthPx`, `speedRadPerSec`, `directionDeg`, `phaseOffset`) oraz interfejs `DotField` o pola stanu fali (`mode`, `spatialPhase`, `wavePhase`, `waveTime`, `phaseSin`, `phaseCos`, `wave`, `waveAmplitude`, `waveOmega`, `waveDirX`, `waveDirY`).

   - Rozbudowano funkcję `clampConfig()` o rozwiązywanie i ograniczanie nowych parametrów przy pełnym zachowaniu dotychczasowej logiki dla `width`, `height`, `gap` i `jitter`.

2. **Generator symetrycznej, deterministycznej siatki `mode: 'grid'`** (`src/lib/heroDotSimulation.ts`)

   - Wydzielono prywatny helper `computeGridLayout(width, height, initialGap, marginCells, snap?)` współdzielący pętlę limitu `MAX_DOTS = 4000` pomiędzy obiema gałęziami `createDotField()` (`marginCells = 2` dla `jitter`, `marginCells = 3` dla `grid` z przyciąganiem `gap` do siatki pikseli urządzenia `snap(v) = Math.round(v * dpr) / dpr`).

   - W gałęzi `mode: 'grid'` zaimplementowano symetryczne centrowanie układu względem wymiarów sekcji (`originX = snap((width - (columns - 1) * gap) / 2)`, `originY = snap((height - (rows - 1) * gap) / 2)`), deterministyczne wyliczanie współrzędnych bazowych `baseX = originX + column * gap` i `baseY = originY + row * gap` całkowicie bez wywołań generatora losowego `rng` oraz stałe wypełnienie `tau` wartością `TAU_MIN_SECONDS`.

   - Dodano prekomputację wektora falowego `k = (2π / wavelengthPx) * (cos θ, -sin θ)` dla `θ = directionDeg * π / 180`, faz przestrzennych `spatialPhase[i] = kx * baseX[i] + ky * baseY[i] + phaseOffset`, tablic trygonometrycznych `phaseSin[i]` / `phaseCos[i]` oraz prywatny helper `applyWave(field)` wyliczający początkowe wychylenia fali dla `t = 0` (`wavePhase = 0`, `waveTime = 0`), zachowując w gałęzi `mode: 'jitter'` stuprocentową zgodność wsteczną.
