Wdrożyłem rozwiązanie dla zadania „Sekcja Tiered SpecKit: kratka w tle wychodząca z poświaty od połowy sekcji, zanikająca w dole”:

### Co zostało naprawione i dodane

1. **Warstwa kratki i poświaty w tle sekcji `#speckit`** (`src/styles/sections.css`)

   - Rozszerzono `.section-speckit` o `position: relative; isolation: isolate; overflow: hidden; background-color: var(--color-bg);`, aby dekoracyjne tło było izolowane pod treścią i nie powodowało poziomego scrolla.

   - Dodano statyczne pseudo-elementy `.section-speckit::before` i `.section-speckit::after` (`inset: 50% 0 0 0; z-index: -1; pointer-events: none;`) rozpoczynające się dokładnie w połowie wysokości sekcji na pełną szerokość viewportu.

   - W `.section-speckit::before` zastosowano kratkę z tokenu `--audit-grid-line` o rozmiarze `--space-32` oraz pionowy zanik przez `-webkit-mask-image` / `mask-image` (`#000000` → `transparent`).

   - W `.section-speckit::after` dodano miękką poziomą poświatę `radial-gradient` opartą o token `--color-accent-brand-soft` przy linii środka sekcji.

   - W bloku `@media (forced-colors: active)` dodano `.section-speckit::before, .section-speckit::after` z `display: none`.

2. **Testy kontraktu CSS i allowlista gradientów** (`tests/landing-page-ui.test.tsx`, `tests/sales-sections.test.tsx`)

   - Rozszerzono allowlistę selektorów z gradientami w `tests/landing-page-ui.test.tsx` o `selector.startsWith('.section-speckit')`.

   - Dodano test w `tests/sales-sections.test.tsx` weryfikujący reguły `.section-speckit`, `::before`, `::after`, brak animacji/transition oraz ukrycie w `@media (forced-colors: active)`.
