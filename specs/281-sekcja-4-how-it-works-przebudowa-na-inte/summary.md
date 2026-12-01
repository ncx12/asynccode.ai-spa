Wdrożyłem rozwiązanie dla zadania „Sekcja 4 (How it works): przebudowa na interaktywną oś „ticket → reviewed PR” z panelem artefaktów”:

### Co zostało naprawione i dodane

1. **Parallaksa tła sekcji `#how`** (`src/components/HowItWorks.tsx`, `src/styles/sections.css`)

   - Dodano warstwę tła `.how-backdrop` (`aria-hidden="true"`) w `src/components/HowItWorks.tsx` oraz podpięto `useScrollParallax(sectionRef, backdropRef, HOW_GRID_SCROLL_PARALLAX_PX)`.

   - Dodano reguły stylowania `.section-how .how-backdrop` w `src/styles/sections.css` wykorzystujące tokeny `--hero-dots`, `--hero-dots-size` i `--scroll-parallax-y` bez gradientów i nowych wartości hex.
