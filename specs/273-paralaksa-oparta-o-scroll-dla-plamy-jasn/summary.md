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

3. **Paralaksa oparta wyłącznie o scroll dla plamy w sekcji 2 i kratki w tle sekcji 3** (`src/hooks/useScrollParallax.ts`, `src/lib/parallax.ts`, `src/components/TheShift.tsx`, `src/components/USP.tsx`, `src/styles/sections.css`)

   - Utworzono dedykowany hook `useScrollParallax(sectionRef, targetRef, maxOffsetPx)` wraz z czystą funkcją `computeScrollParallaxOffset(top, height, viewportHeight, maxOffsetPx)` mapującą postęp przejścia sekcji przez viewport liniowo w przedziale `[-maxOffsetPx, +maxOffsetPx]` (z wartością `0` w środku viewportu, twardym ograniczeniem na krawędziach oraz zwracaniem `null` dla błędnych lub zerowych wymiarów).

   - Zastosowano `IntersectionObserver` na elemencie sekcji oraz pasywne nasłuchy `scroll` i `resize` na `window` podpinane wyłącznie wtedy, gdy sekcja jest widoczna w viewporcie, z koalescencją maksymalnie do 1 wywołania `requestAnimationFrame` na klatkę, pojedynczym odczytem `getBoundingClientRect()` wewnątrz `rAF`, pomijaniem powtórnych zapisów tej samej wartości zmiennej `--scroll-parallax-y` oraz jedną końcową aktualizacją przy opuszczeniu viewportu (np. po skoku do kotwicy).

   - W `src/lib/parallax.ts` zdefiniowano konfigurowalne stałe amplitud `SHIFT_GLOW_SCROLL_PARALLAX_PX = 32` (dla plamy jasnej w sekcji 2) oraz `AUDIT_GRID_SCROLL_PARALLAX_PX = 16` (dla kratki w sekcji 3, bezpiecznie w granicach zapasu `32 px`), usunięto nieużywane stałe pointerowe (`PARALLAX_MAX_OFFSET_PX`, `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX`) oraz usunięto stary hook `src/hooks/usePointerParallax.ts` (brak jakichkolwiek nasłuchów kursora, dotyku i `deviceorientation` w sekcjach 2 i 3).

   - Zaktualizowano `src/styles/sections.css` pod wyłączny pionowy ruch w kompozytorze GPU: `translate: 0 var(--scroll-parallax-y, 0px);` dla plamy `.section-shift .shift-grid::before` (w `@media (prefers-reduced-motion: no-preference)`, z zachowaniem niezależnej animacji dryfu `shiftGlowDrift`) oraz `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0);` dla `.section-audit .audit-grid-backdrop`, z pełnym wsparciem `prefers-reduced-motion: reduce` (w tym przełączania w locie) i bez niekompatybilnego `animation-timeline`.

4. **Testy jednostkowe i integracyjne** (`tests/scroll-parallax.test.tsx`, `tests/audit-pipeline.test.tsx`, `tests/parallax.test.ts`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`)

   - Zastąpiono `tests/shift-parallax.test.tsx` nowym zestawem `tests/scroll-parallax.test.tsx` weryfikującym funkcję `computeScrollParallaxOffset`, inicjalizację dla przywróconego scrolla, zakres i clamp `±32 px`, brak nasłuchów pointer/touch/tilt, koalescencję serii scrolli do 1 `rAF`, przeliczenie przy `resize`, końcową aktualizację przy wyjściu z viewportu, obsługę `prefers-reduced-motion`, degradację przy braku API przeglądarkowych, pełne czyszczenie w `StrictMode` oraz kontrakt CSS.

   - Zaktualizowano `tests/audit-pipeline.test.tsx` (weryfikacja paralaksy scroll `±16 px` i kontraktu CSS dla `.audit-grid-backdrop` w sekcji 3) oraz `tests/parallax.test.ts` (weryfikacja nowych stałych i usunięcia starych eksportów), potwierdzając pełną zgodność pakietu testów (`npm test`) i produkcyjnego buildu (`npm run build`).
