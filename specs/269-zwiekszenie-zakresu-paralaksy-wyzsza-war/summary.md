Wdrożyłem rozwiązanie dla zadania „Zwiększenie zakresu paralaksy – wyższa wartość PARALLAX_MAX_OFFSET_PX dla Hero i sekcji 2”:

### Co zostało naprawione i dodane

1. **Wspólne źródło prawdy dla zakresu paralaksy 48 px** (`src/lib/parallax.ts`, `src/lib/heroDotSimulation.ts`)

   - Ustawiono kanoniczną stałą `PARALLAX_MAX_OFFSET_PX = 48` w `src/lib/parallax.ts` jako jedyne miejsce docelowego tuningu dla obu sekcji (Hero oraz sekcja 2 `#shift`), usuwając dotychczasową zależność od `heroDotSimulation.ts` i zachowując bez zmian pozostałe parametry (`HERO_TILT_MAX_DEG = 3`, `PARALLAX_SMOOTH_MS = 180`, `TOUCH_MOUSE_GUARD_MS = 800`).

   - Wyprowadzono `PARALLAX_PX_PER_DEG = PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG` (`16 px/deg`) w `src/lib/heroDotSimulation.ts`, dzięki czemu maksymalny offset na oś w Hero i w sekcji 2 jest identyczny (`±48 px`).

2. **Automatyczny zapas krawędziowy (`overscanPx`) siatki kropek Hero** (`src/lib/heroDotSimulation.ts`, `src/components/HeroDotField.tsx`)

   - Dodano opcjonalne pole `overscanPx?: number` do `DotFieldConfig` (z sanitacją w `clampConfig`: wartości ujemne, brakujące oraz niefinitywne mapowane na `0`) i rozszerzono wyliczanie marginesu siatki w trybie `'grid'` według wzoru `Math.max(3, 1 + 2 * Math.ceil(overscanPx / gap))` z zachowaniem limitu `MAX_DOTS = 4000` oraz niezmienionej geometrii domyślnej i trybu `'jitter'`.

   - W `HeroDotField.tsx` (`syncSize`) przekazano do `createDotField` wartość `overscanPx: PARALLAX_MAX_OFFSET_PX + WAVE_CONFIG.amplitudePx` niezależnie od flagi `enableParallax`, co eliminuje puste pasy przy krawędziach canvasu przy skrajnym przesunięciu paralaksy i szczycie fali oraz utrzymuje identyczną geometrię siatki dla `enableParallax={false}` i `enableParallax={true}`.

3. **Aktualizacja i rozbudowa testów jednostkowych oraz komponentowych** (`tests/parallax.test.ts`, `tests/shift-parallax.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`, `tests/hero-dot-simulation.test.ts`)

   - Zaktualizowano test kontraktu w `tests/parallax.test.ts` dla `PARALLAX_MAX_OFFSET_PX = 48`, natomiast w `tests/shift-parallax.test.tsx`, `tests/hero-parallax-tilt.test.tsx` (wraz z inline snapshotem 2D) oraz `tests/hero-dot-field.test.tsx` wyprowadzono oczekiwane przesunięcia, geometrię siatki z `overscanPx`, progi kroku klatki i czas wygaszania paralaksy bezpośrednio ze stałych, aby ewentualna zmiana wartości w design review była tania w utrzymaniu.

   - Dodano w `tests/hero-dot-simulation.test.ts` testy jednostkowe weryfikujące nienaruszoną domyślną geometrię (`marginCells = 3` przy braku lub zerowym/niepoprawnym `overscanPx` oraz brak wpływu na tryb `'jitter'`), pokrycie `>= overscanPx` na każdej z czterech krawędzi (także dla offsetów `48 px` i `64 px` z falą) oraz poszanowanie limitu `MAX_DOTS`.
