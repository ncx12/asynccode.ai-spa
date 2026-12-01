Wdrożyłem rozwiązanie dla zadania „Sekcja 4 (How it works): przebudowa na interaktywną oś „ticket → reviewed PR” z panelem artefaktów”:

### Co zostało naprawione i dodane

1. **Dane etapów, ról i mocków artefaktów** (`src/constants/howItWorks.tsx`)

   - Zdefiniowano ścisłe typy dyskryminowane dla artefaktów (`ticket`, `docs`, `log`, `verdict`), ról (`HOW_ROLES`) oraz 4 etapów przepływu (`HOW_STAGES`) z zachowaniem oryginalnego copy sekcji 4 i semantycznych znaczników `<code>`.

2. **Stała parallaksy dla sekcji 4** (`src/lib/parallax.ts`, `tests/parallax.test.ts`)

   - Dodano eksportowaną stałą `HOW_GRID_SCROLL_PARALLAX_PX = 16` z komentarzem kalibracyjnym określającym limit `≤ 32 px` oraz pokryto ją asercjami jednostkowymi.

3. **Komponenty prezentacji artefaktów i lista etapów** (`src/components/how-it-works/ArtifactMock.tsx`, `src/components/how-it-works/ArtifactPanel.tsx`, `src/components/how-it-works/RoleChips.tsx`, `src/components/how-it-works/HowStageList.tsx`, `src/components/HowItWorks.tsx`)

   - Wdrożono wyczerpujący przełącznik mocków artefaktów, ramkę okna panelu i listę chipów ról z informacją dla czytników ekranu (`.visually-hidden`), bez elementów formularzy, linków ani stylów inline.

   - Wydzielono statyczną listę etapów `HowStageList` wykorzystującą `StrokeIcon` oraz odchudzono kontener `HowItWorks`.

4. **Hook śledzenia aktywnego etapu i postępu scrolla** (`src/components/how-it-works/useStageScroll.ts`, `tests/use-stage-scroll.test.tsx`)

   - Wyeksportowano czystą funkcję `computeStageProgress(top, height, viewportHeight)` obliczającą znormalizowany postęp `[0, 1]` względem środka viewportu z bezpiecznym pomijaniem nieprawidłowych lub zerowych wymiarów (`height <= 0`).

   - Zaimplementowano hook `useStageScroll` obserwujący kroki przez `IntersectionObserver` z pasem centralnym `rootMargin: '-45% 0px -45% 0px'` (ignorujący wpisy nieprzecinające i wybierający ostatni przecinający etap) oraz aktualizujący imperatywnie zmienną CSS `--how-progress` przy montażu i w pojedynczej klatce `requestAnimationFrame` dla pasywnych zdarzeń `scroll`/`resize`.

   - Dodano pełny cleanup w `StrictMode` i przy odmontowaniu (`disconnect`, usunięcie nasłuchiwaczy, `cancelAnimationFrame`, czyszczenie `--how-progress`) wraz z testami jednostkowymi Vitest w `tests/use-stage-scroll.test.tsx`.
