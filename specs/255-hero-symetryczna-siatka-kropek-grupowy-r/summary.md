Wdrożyłem rozwiązanie dla zadania „Hero: symetryczna siatka kropek + grupowy ruch falowy (traveling wave) zamiast chaotycznego jittera”:

### Co zostało naprawione i dodane

1. **Rozszerzenie typów i walidacji konfiguracji symulacji kropek** (`src/lib/heroDotSimulation.ts`)

   - Dodano typ `DotFieldMode = 'jitter' | 'grid'`, interfejs `WaveParams` (`amplitude`, `dirX`, `dirY`, `omega`, `phaseOffset`), stałą `WAVE_MAX_AMPLITUDE_PX = 10` oraz domyślne parametry fali `DEFAULT_WAVE` / `WAVE_DEFAULTS` (`amplitudePx: 8`, `wavelengthPx: 280`, `speedRadPerSec: 1.5`, `directionDeg: 35`, `phaseOffset: 0`).

   - Rozszerzono interfejs `DotFieldConfig` o opcjonalne parametry trybu siatki i fali (`mode`, `devicePixelRatio`, `dpr`, `amplitudePx`, `wavelengthPx`, `speedRadPerSec`, `directionDeg`, `phaseOffset`) oraz interfejs `DotField` o pola stanu fali (`mode`, `spatialPhase`, `wavePhase`, `waveTime`, `phaseSin`, `phaseCos`, `wave`, `waveAmplitude`, `waveOmega`, `waveDirX`, `waveDirY`).

   - Rozbudowano funkcję `clampConfig()` o rozwiązywanie i ograniczanie nowych parametrów przy pełnym zachowaniu dotychczasowej logiki dla `width`, `height`, `gap` i `jitter`.

2. **Generator symetrycznej, deterministycznej siatki `mode: 'grid'`** (`src/lib/heroDotSimulation.ts`)

   - Wydzielono prywatny helper `computeGridLayout(width, height, initialGap, marginCells, snap?)` współdzielący pętlę limitu `MAX_DOTS = 4000` pomiędzy obiema gałęziami `createDotField()` (`marginCells = 2` dla `jitter`, `marginCells = 3` dla `grid` z przyciąganiem `gap` do siatki pikseli urządzenia `snap(v) = Math.round(v * dpr) / dpr`).

   - W gałęzi `mode: 'grid'` zaimplementowano symetryczne centrowanie układu względem wymiarów sekcji (`originX = snap((width - (columns - 1) * gap) / 2)`, `originY = snap((height - (rows - 1) * gap) / 2)`), deterministyczne wyliczanie współrzędnych bazowych `baseX = originX + column * gap` i `baseY = originY + row * gap` całkowicie bez wywołań generatora losowego `rng` oraz stałe wypełnienie `tau` wartością `TAU_MIN_SECONDS`.

   - Dodano prekomputację wektora falowego `k = (2π / wavelengthPx) * (cos θ, -sin θ)` dla `θ = directionDeg * π / 180`, faz przestrzennych `spatialPhase[i] = kx * baseX[i] + ky * baseY[i] + phaseOffset` oraz tablic trygonometrycznych `phaseSin[i]` / `phaseCos[i]`, zachowując w gałęzi `mode: 'jitter'` stuprocentową zgodność wsteczną.

3. **Wariant ruchu falowego w `stepDots()` i optymalizacja `applyWave()`** (`src/lib/heroDotSimulation.ts`)

   - W funkcji `stepDots()` dodano dyspozycję po `field.mode`: dla trybu `'grid'` po ograniczeniu kroku `dt` do `[0, 0.1]` s aktualizowane są `wavePhase` (zawijane modulo `2π` w przedziale `[0, 2π)`) oraz `waveTime` (zawijane modulo `2π / ω` dla `ω > 0`), a następnie wywoływane jest `applyWave(field)` również dla `dt === 0` (brak przeskoku w pierwszej klatce oraz płynne zachowanie fazy przy zmianie rozmiaru).

   - Zoptymalizowano `applyWave(field)` do pojedynczej pary `Math.sin(b)` / `Math.cos(b)` na wywołanie (`b = wavePhase + phaseOffset`) z wyliczeniem wychyleń `s = waveAmplitude * (phaseSin[i] * cb + phaseCos[i] * sb)` oraz składowych `offsetX[i] = s * waveDirX`, `offsetY[i] = s * waveDirY` (z korektą marginesu zaokrągleń `Float32`, bez alokacji pamięci i bez użycia `rng`), pozostawiając ścieżkę Ornsteina–Uhlenbecka (`'jitter'`) bez zmian, zabezpieczając dokładność `waveTime` przy zerowych/niedodatnich/nieliczbowych krokach `dt` oraz uzupełniając dokumentację JSDoc o konwencję kierunku propagacji grzbietów fali (`NE → SW` dla `θ = 35°`).

4. **Testy jednostkowe symetrycznej siatki i fali biegnącej** (`tests/hero-dot-simulation.test.ts`)

   - Dodano zestaw testów `describe('grid mode & traveling wave')` weryfikujący pełną symetrię lustrzaną, centrowanie względem `(W/2, H/2)` (z tolerancją `≤ 0.5/dpr`), stały przyciągnięty krok `gap` oraz marginesy krawędziowe `≥ 1·gap` dla przekrojowych rozdzielczości (`1440×900`, `1000×640`, `375×500`, `1280×720`, `1366×768`, `1920×1080`) i współczynników `dpr ∈ {1, 1.5, 2}`, a także zachowanie limitu `MAX_DOTS` i centrowania dla ogromnych wymiarów (`10_000×10_000`, `gap: 1`).

   - Pokryto testami determinizm (brak jakichkolwiek wywołań `rng` podczas `createDotField` i `stepDots`, identyczne `baseX/baseY` pomiędzy instancjami), ograniczenie wychylenia `|offset| ≤ amplitudePx` i zawijanie `wavePhase ∈ [0, 2π)` po `10_000` krokach, koherencję frontu falowego (identyczne offsety kropek o równym `k·p` / `spatialPhase` oraz zgodność z postacią zamkniętą `A·sin(kx·x + ky·y + ω·t + φ0)·dir`), propagację grzbietu w kierunku `−k` (`NE → SW` dla `θ = 35°`) o `ω·Δt/|k|`, statyczność układu dla `speedRadPerSec = 0`, walidację/clampy parametrów (`NaN`, `±∞`, poza zakresem, `amplitudePx ≤ 0.45·gap`) oraz niezmienność `waveTime` i `wavePhase` dla ujemnych/nieliczbowych `dt`, bez modyfikacji istniejących testów ścieżki `jitter`.

5. **Integracja ścieżki fali w komponencie `HeroDotField`** (`src/components/HeroDotField.tsx`)

   - Dodano nieeksportowane stałe modułowe `ENABLE_WAVE = true` oraz `WAVE_CONFIG = WAVE_DEFAULTS` (importowane z `src/lib/heroDotSimulation.ts` bez duplikowania wartości liczbowych).

   - Zaktualizowano `syncSize()` tak, aby w trybie `ENABLE_WAVE` tworzyć symetryczną siatkę przez `createDotField({ width: cssWidth, height: cssHeight, gap: tokens.gap, devicePixelRatio: currentDpr, dpr: currentDpr, mode: 'grid', ...WAVE_CONFIG })`, przenosząc poprzedni stan fazy (`prevWavePhase = field?.wavePhase ?? 0` oraz `prevWaveTime = field?.waveTime ?? 0`) i przeliczając początkowe offsety przez `stepDots(field, 0)` dla pełnej ciągłości fali przy zmianie rozmiaru lub DPR.

   - W pętli `tick()` oraz w callbacku `MutationObserver` motywu wyłączono wywołania `stepPulses()` i `globalDrift()` dla `ENABLE_WAVE === true` (`driftOut` pozostaje `{ x: 0, y: 0 }`, a rysowanie `draw()` otrzymuje wyłącznie wygładzony offset paralaksy `smoothParaX` / `smoothParaY`), zachowując zero alokacji na klatkę oraz niezmieniony kontrakt `draw()`, `readCssTokens()`, obserwatorów, media query i JSX.

6. **Testy regresji i nienaruszalności paralaksy w obecności fali** (`tests/hero-parallax-tilt.test.tsx`)

   - Dodano blok `describe('Parallax composition with traveling wave (FR #255)')` potwierdzający stałe `HERO_TILT_MAX_DEG === 3` i `PARALLAX_PX_PER_DEG === 1.5`, pełną niezależność `wavePhase` i lokalnych offsetów fali po `stepDots()` od wektora paralaksy oraz identyczne przesunięcie każdej kropki o zadany wektor paralaksy (`±4.5 px` na oś) w złożeniu `base + wave + parallax`.

   - Dodano test integracyjny renderujący `Hero` z aktywnym `HeroDotField` (z lokalnym stubem `getContext('2d')` i szpiegiem `arc`), weryfikujący, że zdarzenie `mousemove` nadal ustawia `--hero-tilt-x/y` z ograniczeniem `±3°` na elemencie `.hero-board-img` (bez zmian zachowania `useHeroTilt`), a przy zamrożonej fazie fali (`dt = 0`) różnica współrzędnych `arc` pomiędzy klatką z kursorem w rogu a klatką bez kursora jest jednolitym wektorem dla wszystkich kropek o długości `≤ HERO_TILT_MAX_DEG · PARALLAX_PX_PER_DEG · √2`, przy zachowaniu wszystkich dotychczasowych testów `useHeroTilt` i reguł CSS bez zmian.

7. **Weryfikacja dostępności `prefers-reduced-motion`, statyczności i regresji UI** (`tests/hero-dot-field.test.tsx`, `tests/hero-dot-simulation.test.ts`, `tests/landing-page-ui.test.tsx`)

   - W `tests/hero-dot-field.test.tsx` wzmocniono asercje dla `prefers-reduced-motion: reduce` (`HERO_TILT_MEDIA_QUERY = false`), potwierdzając brak aktywacji `data-dot-field`, brak planowania `requestAnimationFrame` oraz brak jakichkolwiek wywołań rysowania na canvasie (`beginPath`, `arc`, `fill`), a także dynamiczną dezaktywację po zmianie media query w trakcie działania (anulowanie rAF, wyczyszczenie canvasu przez `clearRect`, usunięcie `data-dot-field` i brak kolejnych operacji `arc`/`fill`).

   - Potwierdzono nienaruszalność reguł CSS dla `prefers-reduced-motion: reduce` (`.section-hero .hero-dot-field { display: none; }` oraz statyczny fallback `.section-hero.has-gradient::after { animation: none; opacity: 0.4; }`) oraz kontraktu DOM w `tests/landing-page-ui.test.tsx` (dokładnie jeden element `canvas.hero-dot-field[aria-hidden="true"]` jako pierwsze dziecko `section#hero`, bez inline `style`).

   - W `tests/hero-dot-simulation.test.ts` zweryfikowano na poziomie modułu, że pole `mode: 'grid'` z `speedRadPerSec: 0` zachowuje identyczne tablice offsetów (`offsetX`, `offsetY`) i `wavePhase === 0` w każdym z kolejnych kroków `stepDots()`.
