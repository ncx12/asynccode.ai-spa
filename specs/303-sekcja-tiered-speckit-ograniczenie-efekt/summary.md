Wdrożyłem rozwiązanie dla zadania „Sekcja Tiered SpecKit: Ograniczenie efektu światła tylko do kropkowanych przecięć kratki”:

### Co zostało naprawione i dodane

1. **Warstwa światła w sekcji Tiered SpecKit** (`src/styles/sections.css`)

   - W regule `.section-speckit .speckit-grid-sweep::before` usunięto obie warstwy `linear-gradient(...)` z `background-image`, pozostawiając wyłącznie `radial-gradient(circle at 1.5px 1.5px, ...)` odpowiadający kropkom przecięć kratki.

   - Zmieniono `background-position` na pojedynczą wartość `calc(50% - 1.5px) -1.5px;` dopasowaną do bazowej kratki `.section-speckit::before`, zachowując bez zmian animację `speckitGridSweep`, kolorystykę, maski, tryb ciemny oraz reguły `prefers-reduced-motion: reduce` i `forced-colors: active`.

2. **Kontrakt testowy sekcji `#speckit`** (`tests/sales-sections.test.tsx`)

   - Zaktualizowano asercję `background-position` dla `.section-speckit .speckit-grid-sweep::before` na `calc(50% - 1.5px) -1.5px;` oraz dodano weryfikację, że `background-image` zawiera wyłącznie `radial-gradient` bez `linear-gradient(`.
