Wdrożyłem rozwiązanie dla zadania „HeroDotField: Płynna modulacja koloru kropek w zależności od wysokości fałdy + ciemniejsze kropki w jasnym motywie”:

### Co zostało naprawione i dodane

1. **Symulacja znormalizowanej wysokości fałdy fali** (`src/lib/heroDotSimulation.ts`)

   - Rozszerzono interfejs `DotField` o bufor `waveElevation: Float32Array` o długości `count`, alokowany zarówno w trybie `'grid'`, jak i `'jitter'` (w trybie `'jitter'` oraz dla `waveAmplitude <= 0` wypełniony zerami bez dodatkowych wywołań `rng`).

   - W funkcjach `applyWave()`, `applyInteractiveWave()` oraz `transferDotFieldState()` dodano bezalokacyjne wyliczanie znormalizowanej wysokości fałdy w przedziale `[0, 1]` z wykorzystaniem już wyliczanych wartości `Math.sin(...)`, skali amplitudy oraz lokalnego wzmocnienia soczewki wskaźnika (`ampLocal`), z zachowaniem pełnej ciągłości na granicy wygaszenia interakcji (`phaseSettled`).

2. **Tokeny kolorystyczne modulacji fali i przyciemnienie kropek w motywie jasnym** (`src/styles/tokens.css`)

   - W selektorze `:root` (motyw `dark`) zachowano bez zmian bazowe tokeny `--hero-dot-field-color: #ffffff;` oraz `--hero-dot-field-alpha: 0.2;` i dodano tokeny szczytu fałdy `--hero-dot-field-crest-color: #ffffff;` oraz `--hero-dot-field-crest-alpha: 0.46;`.

   - W selektorze `:root[data-theme='light']` (motyw `light`) zwiększono kontrast bazowych kropek aktualizując `--hero-dot-field-alpha` z `0.14` na `0.26` (przy zachowaniu `--hero-dot-field-color: #000`), dodano tokeny grzbietu `--hero-dot-field-crest-color: #71717a;` i `--hero-dot-field-crest-alpha: 0.16;` oraz zaktualizowano statyczny wzór fallbacku `--hero-dots` z `fill-opacity='0.12'` na `fill-opacity='0.2'`, wykorzystując wyłącznie kolory z kanonicznej palety `tokensHexPalette`.

3. **Kubełkowe renderowanie wsadowe z płynną modulacją koloru na Canvas 2D** (`src/components/HeroDotField.tsx`)

   - Wyeksportowano stałą `HERO_DOT_ELEVATION_BUCKETS = 24`, zaimportowano `MAX_DOTS` oraz dodano czystą funkcję `parseCssColorToRgb()` obsługującą formaty `#rgb`, `#rrggbb` i `rgb()`/`rgba()`.

   - Rozszerzono `readCssTokens()` o odczyt `--hero-dot-field-crest-color` i `--hero-dot-field-crest-alpha` wraz z bezpiecznym fallbackiem opartym na luminancji względnej koloru bazowego dla środowisk bez załadowanego arkusza CSS (np. JSDOM), a w `syncTokens()` wprowadzono prekomputację 24-elementowych tablic LUT `paletteColors` i `paletteAlphas` (z zachowaniem dokładnego `tokens.color` i `tokens.alpha` w kubełku `0` oraz kanonicznego łańcucha `tokens.color`, gdy składowe RGB bazy i grzbietu są równe).

   - Przebudowano funkcję `draw()` do bezalokacyjnego grupowania niepulsujących kropek wg `field.waveElevation[i]` przy użyciu prealokowanych tablic `bucketHead = new Int32Array(HERO_DOT_ELEVATION_BUCKETS)` i `bucketNext = new Int32Array(MAX_DOTS)`, ograniczając rysowanie do maksymalnie `24` wsadowych ścieżek `beginPath() → arc()… → fill()` na klatkę przy zerowych alokacjach w `tick()` i `draw()`.

4. **Testy jednostkowe, integracyjne i regresyjne modulacji koloru oraz motywu jasnego** (`tests/hero-dot-simulation.test.ts`, `tests/hero-dot-field.test.tsx`)

   - W `tests/hero-dot-simulation.test.ts` dodano testy jednostkowe weryfikujące `field.waveElevation`: dokładne wartości `0` w dolinie, `0.5` w punkcie zerowym i `1` na grzbiecie fali płaskiej (wraz ze skalowaniem mniejszych amplitud), wartość `0` dla `amplitudePx: 0` i trybu `'jitter'`, wzmocnienie soczewki kursora i płynność limitera anti-jerk przy skoku celu o `600 px` oraz bezskokową ciągłość w `transferDotFieldState()` (zarówno dla fali osiadłej, jak i aktywnej).

   - W `tests/hero-dot-field.test.tsx` zaktualizowano pomocnika `readArcCoords()` do rekonstrukcji kanonicznego porządku siatki `row * columns + col` na podstawie monotoniczności kolumn `x` i wierszy `y`, dostosowano asercje wsadowego `ctx.fill` (`1..HERO_DOT_ELEVATION_BUCKETS` na klatkę oraz licznik klatek `ctx.clearRect` w teście limitera 60/120 FPS), zaktualizowano test `MutationObserver` dla `data-theme="light"` (`0.26` → `#71717a` @ `0.16`) oraz dodano testy integracyjne potwierdzające brak zmian bazy motywu `dark` (`#ffffff` @ `0.2`), ściśle monotoniczny wzrost luminancji grzbietów w motywach `dark` i `light` oraz odporność fallbacków tokenów CSS.
