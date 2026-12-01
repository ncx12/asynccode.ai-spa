Wdrożyłem rozwiązanie dla zadania „Paralaksa wszystkich kropek w hero + maskowanie gradientem i paralaksa dla tła „kratek” w sekcji 3”:

### Co zostało naprawione i dodane

1. **Hero: jedna warstwa kropek i wygaszenie u dołu (T001)** (`src/styles/sections.css`, `tests/hero-dot-field.test.tsx`)

   - Rozszerzono maskę `.section-hero .hero-dot-field` (`mask-image` i `-webkit-mask-image`) o dolne wygaszenie w pasie `--section-blend-height` (`transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%`).

   - Dodano regułę `.section-hero[data-dot-field='active'] .hero-section-blend::after { display: none; }`, dzięki czemu przy aktywnym canvasie nie nakłada się statyczna warstwa kropek CSS (zachowano fallback bez `data-dot-field`).

   - Zmieniono maskę `.section-shift::before` na `linear-gradient(180deg, transparent 0%, #000000 50%, transparent 100%)`, eliminując twardą krawędź na styku hero i sekcji 2.

   - Zaktualizowano asercję maski `.hero-dot-field` oraz dodano asercje dla `.section-hero[data-dot-field='active'] .hero-section-blend::after` i `.section-shift::before` w `tests/hero-dot-field.test.tsx`.

2. **Konfigurowalna amplituda paralaksy i reużycie hooka (T002)** (`src/lib/parallax.ts`, `src/hooks/usePointerParallax.ts`)

   - Dodano stałą `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX = 16` w `src/lib/parallax.ts` dla subtelnej paralaksy tła kratki w sekcji 3 (względem domyślnych `PARALLAX_MAX_OFFSET_PX = 48`).

   - Rozszerzono istniejący hook `usePointerParallax` o trzeci parametr `maxOffsetPx: number = PARALLAX_MAX_OFFSET_PX`, wykorzystywany zarówno dla ruchów kursora/dotyku, jak i orientacji urządzenia (`deviceorientation`), oraz uwzględniony w tablicy zależności efektu bez tworzenia nowej pętli `requestAnimationFrame`.

3. **Dekoracyjna warstwa kratki z paralaksą w sekcji 3 `#capabilities` (T002)** (`src/components/USP.tsx`, `src/styles/sections.css`)

   - Dodano w `USP` referencje `sectionRef` i `gridRef`, wywołanie `usePointerParallax(sectionRef, gridRef, AUDIT_GRID_PARALLAX_MAX_OFFSET_PX)` oraz pierwszy element dekoracyjny `<div ref={gridRef} className="audit-grid-backdrop" aria-hidden="true" />`, dzięki czemu zmienne `--parallax-x` i `--parallax-y` aktualizują wyłącznie tło bez przeliczania stylów treści sekcji.

   - Przeniesiono style siatki z `.section-audit::before` do `.section-audit .audit-grid-backdrop` z zapasem `inset: calc(-1 * var(--space-32))` (32 px = pełny kafel siatki zachowujący fazę pionową i eliminujący odsłanianie krawędzi przy przesunięciu ±16 px) oraz `transform: translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)`, pozostawiając `.section-audit::after` (glow) bez zmian.

4. **Testy regresji i scenariuszy QA 2–5 (T002)** (`tests/shift-parallax.test.tsx`, `tests/audit-pipeline.test.tsx`)

   - W `tests/shift-parallax.test.tsx` dodano test potwierdzający brak regresji domyślnej amplitudy ±48 px przy pominiętym parametrze `maxOffsetPx` oraz poprawne skalowanie przesunięcia wskaźnika i tiltu przy niestandardowej wartości.

   - W `tests/audit-pipeline.test.tsx` dodano zestaw testów dla `USP` (`#capabilities`) weryfikujący amplitudę ±16 px (mysz, dotyk, `deviceorientation`), zapis `--parallax-*` wyłącznie na warstwie `.audit-grid-backdrop`, `aria-hidden="true"`, pełne wyłączenie ruchu przy `prefers-reduced-motion: reduce` oraz kontrakt CSS.
