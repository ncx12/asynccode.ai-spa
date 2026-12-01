Wdrożyłem rozwiązanie dla zadania „Paralaksa (efekt głębi) dla zblurowanej plamy światła w sekcji 2”:

### Co zostało naprawione i dodane

1. **Wspólne helpery i stałe paralaksy** (`src/lib/parallax.ts`)

   - Utworzono bezalokacyjny moduł współdzielonych stałych i czystych funkcji matematycznych paralaksy zgodnie z `plan.md` §2.1, importujący `PARALLAX_PX_PER_DEG` z `src/lib/heroDotSimulation.ts`.

   - Zdefiniowano stałe `HERO_TILT_MAX_DEG = 3`, `PARALLAX_MAX_OFFSET_PX = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG` (`4.5` px), `PARALLAX_SMOOTH_MS = 180` oraz `TOUCH_MOUSE_GUARD_MS = 800`.

   - Dodano funkcję `normalizePointerAxis(client, start, size)` normalizującą współrzędną wskaźnika do przedziału `[-1, 1]` z klamrowaniem oraz bezpiecznym zwrotem `0` dla zdegenerowanych (`size <= 0`) lub niefinitywnych wartości wejściowych.

   - Dodano funkcję `parallaxSmoothingAlpha(dtMs)` wyliczającą współczynnik wykładniczego wygładzania ruchu (`1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS)` dla dodatnich, skończonych `dtMs` oraz `1` w pozostałych przypadkach), zachowującą dokładną semantykę `HeroDotField`.

2. **Testy jednostkowe helperów paralaksy** (`tests/parallax.test.ts`)

   - Dodano testy weryfikujące zgodność eksportowanych stałych z parametrami `HeroDotField` (`HERO_TILT_MAX_DEG = 3`, `PARALLAX_MAX_OFFSET_PX = 4.5`, `PARALLAX_SMOOTH_MS = 180`, `TOUCH_MOUSE_GUARD_MS = 800`).

   - Pokryto testami `normalizePointerAxis` dla liniowego mapowania współrzędnych w granicach obszaru (w tym dla ujemnego początku), klamrowania poza granicami do `[-1, 1]` oraz przypadków brzegowych (zerowy lub ujemny rozmiar, `NaN`, `±Infinity`, brak `-0`).

   - Pokryto testami `parallaxSmoothingAlpha` dla `dt <= 0` oraz wartości niefinitywnych (zwrot `1`) i dla `dt > 0` (zgodność ze wzorem wykładniczym `1 - Math.exp(-dt / 180)`, monotoniczność oraz niezależność od klatkażu przy składaniu kroków czasowych).

3. **Refaktor `HeroDotField` i `useHeroTilt` na wspólne helpery paralaksy** (`src/components/HeroDotField.tsx`, `src/hooks/useHeroTilt.ts`)

   - W `src/components/HeroDotField.tsx` zastąpiono lokalne stałe (`PARALLAX_SMOOTH_MS`, `TOUCH_MOUSE_GUARD_MS`) oraz bezpośredni import `HERO_TILT_MAX_DEG` z `src/hooks/useHeroTilt.ts` importami z `src/lib/parallax.ts`, a w bezalokacyjnej pętli `tick` użyto `parallaxSmoothingAlpha(dtMs)` i `normalizePointerAxis` bez zmiany zachowania, kolejności mnożenia i eksportów.

   - W `src/hooks/useHeroTilt.ts` zaimportowano i wyeksportowano ponownie `HERO_TILT_MAX_DEG` z `src/lib/parallax.ts` oraz zastąpiono inline'ową normalizację współrzędnych wskaźnika wywołaniami `normalizePointerAxis`, zachowując dotychczasowy guard na zerowe wymiary (`bounds.width <= 0 || bounds.height <= 0`), znaki osi i niezmienione publiczne API hooka.
