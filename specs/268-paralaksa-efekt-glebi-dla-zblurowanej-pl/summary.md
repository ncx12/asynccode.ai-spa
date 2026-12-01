Wdrożyłem rozwiązanie dla zadania „Paralaksa (efekt głębi) dla zblurowanej plamy światła w sekcji 2”:

### Co zostało naprawione i dodane

1. **Wspólne helpery i stałe paralaksy** (`src/lib/parallax.ts`)

   - Utworzono bezalokacyjny moduł współdzielonych stałych i czystych funkcji matematycznych paralaksy zgodnie z `plan.md` §2.1, importujący `PARALLAX_PX_PER_DEG` z `src/lib/heroDotSimulation.ts`.

   - Zdefiniowano stałe `HERO_TILT_MAX_DEG = 3`, `PARALLAX_MAX_OFFSET_PX = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG` (`4.5` px), `PARALLAX_SMOOTH_MS = 180` oraz `TOUCH_MOUSE_GUARD_MS = 800`.

   - Dodano funkcję `normalizePointerAxis(client, start, size)` normalizującą współrzędną wskaźnika do przedziału `[-1, 1]` z klamrowaniem oraz bezpiecznym zwrotem `0` dla zdegenerowanych (`size <= 0`) lub niefinitywnych wartości wejściowych.

   - Dodano funkcję `parallaxSmoothingAlpha(dtMs)` wyliczającą współczynnik wykładniczego wygładzania ruchu (`1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS)` dla dodatnich, skończonych `dtMs` oraz `1` w pozostałych przypadkach), zachowującą dokładną semantykę `HeroDotField`.
