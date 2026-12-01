Wdrożyłem rozwiązanie dla zadania „Sekcja 4 (How it works): przebudowa na interaktywną oś „ticket → reviewed PR” z panelem artefaktów”:

### Co zostało naprawione i dodane

1. **Stała parallaksy dla sekcji 4** (`src/lib/parallax.ts`, `tests/parallax.test.ts`)

   - Dodano eksportowaną stałą `HOW_GRID_SCROLL_PARALLAX_PX = 16` z komentarzem kalibracyjnym określającym limit `≤ 32 px`.

   - Rozszerzono testy w `tests/parallax.test.ts` o weryfikację wartości `HOW_GRID_SCROLL_PARALLAX_PX` (`16` oraz `<= 32`).
