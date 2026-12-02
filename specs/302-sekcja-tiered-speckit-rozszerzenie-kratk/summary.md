Wdrożyłem rozwiązanie dla zadania „Sekcja Tiered SpecKit: rozszerzenie kratki w górę z gradientem oraz efekt odblasku świetlnego”:

### Co zostało naprawione i dodane

1. **Komponent sekcji Tiered SpecKit** (`src/components/TieredSpecKit.tsx`)

   - Dodano dekoracyjny element `<div className="speckit-grid-sweep" aria-hidden="true" />` bezpośrednio wewnątrz `<section id="speckit">` przed `.container`, zachowując brak wpływu na strukturę dostępności i czytelność treści.

2. **Tło z kratką, obustronną maską i animacją odblasku świetlnego** (`src/styles/sections.css`)

   - Rozszerzono zakres warstw tła `.section-speckit::before`, `.section-speckit::after` oraz `.section-speckit .speckit-grid-sweep` na całą wysokość sekcji (`inset: 0`, `z-index: -1`, `pointer-events: none`) i dopasowano pozycję subtelnej poświaty `.section-speckit::after` (`at 50% 28%`).
   - Zastosowano obustronną maskę pionową (`linear-gradient(180deg, transparent 0%, black 22%, black 76%, transparent 100%)` wraz z prefiksem `-webkit-mask-image`) dla kratki bazowej i kontenera odblasku, zapewniając płynne wygaszanie do `--color-bg` zarówno od góry, jak i od dołu.
   - Zdefiniowano warstwę `.section-speckit .speckit-grid-sweep::before` o identycznej geometrii siatki i kropek (`background-size: var(--space-32) var(--space-32)`, `background-position: calc(50% - 1.5px) -1.5px, center top, center top`) w rozjaśnionych kolorach opartych wyłącznie o tokeny CSS i `color-mix(in srgb, ...)` bez surowych wartości `#`/`rgba(`.
   - Dodano ukośną maskę pasmową (`mask-size: 260% 100%`) i kluczową animację `@keyframes speckitGridSweep` (`7s ease-in-out infinite`) realizującą okresowy przelot światła z lewej do prawej z pauzą i płynnym wygaszaniem brzegowym.
   - Dodano reguły `@media (prefers-reduced-motion: reduce)` wyłączające odblask (`animation: none; display: none;`) oraz dopisano `.section-speckit .speckit-grid-sweep` do istniejącego bloku `@media (forced-colors: active)`.

3. **Testy kontraktu DOM/CSS i weryfikacja regresji** (`tests/sales-sections.test.tsx`, `specs/302-sekcja-tiered-speckit-rozszerzenie-kratk/tasks.md`)

   - Zaktualizowano test sekcji `#speckit` pod kątem weryfikacji `.speckit-grid-sweep[aria-hidden="true"]`, `inset: 0`, obustronnej maski pionowej, `@keyframes speckitGridSweep`, użycia wyłącznie tokenów CSS oraz reguł `prefers-reduced-motion: reduce` i `forced-colors: active`.
   - Zweryfikowano przejście wszystkich testów w `tests/sales-sections.test.tsx` (17/17), `tests/landing-page-ui.test.tsx` (9/9, w tym allowlisty gradientów) oraz pozostałych plików testowych Vitest; potwierdzono brak błędów TypeScript w zmodyfikowanych plikach (uwaga środowiskowa: w izolowanym worktree brak lokalnego `node_modules`, przez co globalny `tsc`/`vite` zgłasza brak `@vitejs/plugin-react` i rozbieżność typów `RefObject` React 19 w niemodyfikowanych plikach).
