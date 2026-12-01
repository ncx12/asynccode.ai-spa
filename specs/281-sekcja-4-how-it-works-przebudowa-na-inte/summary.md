Wdrożyłem rozwiązanie dla zadania „Sekcja 4 (How it works): przebudowa na interaktywną oś „ticket → reviewed PR” z panelem artefaktów”:

### Co zostało naprawione i dodane

1. **Parallaksa tła sekcji `#how`** (`src/components/HowItWorks.tsx`, `src/styles/sections.css`)

   - Dodano warstwę tła `.how-backdrop` (`aria-hidden="true"`) w `src/components/HowItWorks.tsx` oraz podpięto `useScrollParallax(sectionRef, backdropRef, HOW_GRID_SCROLL_PARALLAX_PX)`.

   - Dodano reguły stylowania `.section-how .how-backdrop` w `src/styles/sections.css` wykorzystujące tokeny `--hero-dots`, `--hero-dots-size` i `--scroll-parallax-y` bez gradientów i nowych wartości hex.

2. **Notatka prezentacyjna w briefie** (`docs/landing-page-brief.md`)

   - W sekcji `Section 4: How It Works (4-Step Process)` dopisano krótki opis prezentacji: dwukolumnowy stepper + sticky panel artefaktów na desktopie (`≥1024px`), pionowa lista z inline panelami na mobile (`<1024px`) i w trybie fallback bez `IntersectionObserver`/`matchMedia`, oraz wyłączenie animacji przy `prefers-reduced-motion: reduce`; copy etapów pozostało bez zmian.
