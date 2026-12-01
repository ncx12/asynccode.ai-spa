# Specyfikacja: Naprawa niewidocznej paralaksy scroll tła w sekcjach 2, 3 i 4

**Branch**: `285-naprawa-niewidocznej-paralaksy-scroll-tl` | **Complexity**: LOW | **UI Scope**: YES

## Problem i przyczyna źródłowa
Mimo poprawnej ścieżki JS→CSS (`useScrollParallax` zapisuje `--scroll-parallax-y` na `.shift-grid`, `.audit-grid-backdrop` i `.how-backdrop`, a CSS konsumuje ją przez `translate` / `translate3d`), efekt paralaksy podczas scrollowania jest wizualnie niezauważalny z dwóch sprzężonych powodów:
1. **Zbyt małe amplitudy w `src/lib/parallax.ts`**: `SHIFT_GLOW_SCROLL_PARALLAX_PX = 32` (~4% prędkości scrolla na rozmytej plamie `blur(64px)` z własną animacją `shiftGlowDrift`), `AUDIT_GRID_SCROLL_PARALLAX_PX = 16` (~2% prędkości scrolla — ok. 1 px na 50 px przewijania) oraz `HOW_GRID_SCROLL_PARALLAX_PX = 16` (~1,2% prędkości scrolla w wysokiej sekcji 4).
2. **Zbyt mały zapas krawędzi (overscan) w `src/styles/sections.css`**: `.section-audit .audit-grid-backdrop` i `.section-how .how-backdrop` mają `inset: calc(-1 * var(--space-32))` (`-32px`), co blokowało zwiększenie amplitudy bez odkrywania pustych pasów na krawędziach sekcji.

## Wymagania i inwarianty biznesowe
- **FR-001 (Wyraźna amplituda paralaksy)**: Zwiększyć stałe w `src/lib/parallax.ts` do wartości dających wyraźny, płynny efekt głębi (~10–16% prędkości scrolla):
  - `SHIFT_GLOW_SCROLL_PARALLAX_PX`: `32` → `128` (zakres `[-128px, +128px]`, pełny skok `256px`).
  - `AUDIT_GRID_SCROLL_PARALLAX_PX`: `16` → `96` (zakres `[-96px, +96px]`, pełny skok `192px`, tj. 6 komórek siatki `32px`).
  - `HOW_GRID_SCROLL_PARALLAX_PX`: `16` → `112` (zakres `[-112px, +112px]`, pełny skok `224px` dopasowany do wyższej sekcji 4).
- **FR-002 (Brak pustych pasów i artefaktów na krawędziach)**: Rozszerzyć `inset` w `src/styles/sections.css` dla `.section-audit .audit-grid-backdrop` oraz `.section-how .how-backdrop` z `calc(-1 * var(--space-32))` do `calc(-1 * var(--space-128))` (`-128px`, z istniejącego tokenu `--space-128`), zachowując margines bezpieczeństwa (`128px > 96px` oraz `128px > 112px`) oraz istniejące przycinanie sekcji (`overflow: hidden` w sekcji 2 i 3, `overflow: clip` w sekcji 4 dla sticky panelu).
- **FR-003 (Brak przeskoku na wejściu — FR #273)**: Zachować deterministyczne, bezlerpowe mapowanie `computeScrollParallaxOffset` z zaciskaniem do `[-maxOffsetPx, +maxOffsetPx]` i nie zmieniać kontraktu `useScrollParallax` ani komponentów.
- **FR-004 (Dostępność `prefers-reduced-motion: reduce`)**: Przy zredukowanym ruchu observer nie jest tworzony, zmienna `--scroll-parallax-y` nie jest zapisywana (lub jest usuwana przy przełączeniu w runtime), a tła pozostają statyczne.
- **FR-005 (Hierarchia i kontrakty CSS)**: Zachować `AUDIT_GRID_SCROLL_PARALLAX_PX < SHIFT_GLOW_SCROLL_PARALLAX_PX`, brak `will-change`/`transition`/`animation` na `.audit-grid-backdrop` oraz reguły `forced-colors: active`.

## Scenariusze QA (weryfikacja automatyczna i ręczna)
1. **Automatyczne testy jednostkowe/integracyjne**: `tests/parallax.test.ts`, `tests/scroll-parallax.test.tsx`, `tests/audit-pipeline.test.tsx`, `tests/how-it-works.test.tsx` weryfikują nowe stałe (`128`, `96`, `112`), zaciskanie `--scroll-parallax-y` do nowych granic, kontrakt `inset: calc(-1 * var(--space-128))` oraz `prefers-reduced-motion: reduce`.
2. **Checklista wizualna (etap UI/UX Review — poza zadaniami Developera)**:
   - Przewijając sekcje `#shift`, `#capabilities` i `#how` w motywie ciemnym i jasnym (desktop + mobile), plama w sekcji 2 oraz tła w sekcjach 3 i 4 wyraźnie i płynnie przesuwają się względem treści.
   - Przy wejściu i wyjściu każdej sekcji z viewportu nie ma skoku pozycji ani pustych pasów przy górnej/dolnej krawędzi.
   - Włączenie `prefers-reduced-motion: reduce` całkowicie zatrzymuje ruch warstw tła.
