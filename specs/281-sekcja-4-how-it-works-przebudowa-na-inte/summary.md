Wdrożyłem rozwiązanie dla zadania „Sekcja 4 (How it works): przebudowa na interaktywną oś „ticket → reviewed PR” z panelem artefaktów”:

### Co zostało naprawione i dodane

1. **Dane etapów, ról i mocków artefaktów** (`src/constants/howItWorks.tsx`)

   - Zdefiniowano ścisłe typy dyskryminowane dla artefaktów (`ticket`, `docs`, `log`, `verdict`), ról (`HOW_ROLES`) oraz 4 etapów przepływu (`HOW_STAGES`) z zachowaniem oryginalnego copy sekcji 4 i semantycznych znaczników `<code>`.

2. **Stała parallaksy dla sekcji 4** (`src/lib/parallax.ts`, `tests/parallax.test.ts`)

   - Dodano eksportowaną stałą `HOW_GRID_SCROLL_PARALLAX_PX = 16` z komentarzem kalibracyjnym określającym limit `≤ 32 px` oraz pokryto ją asercjami jednostkowymi.

3. **Komponenty prezentacji artefaktów i lista etapów** (`src/components/how-it-works/ArtifactMock.tsx`, `src/components/how-it-works/ArtifactPanel.tsx`, `src/components/how-it-works/RoleChips.tsx`, `src/components/how-it-works/HowStageList.tsx`)

   - Wdrożono wyczerpujący przełącznik mocków artefaktów, ramkę okna panelu i listę chipów ról z informacją dla czytników ekranu (`.visually-hidden`), bez elementów formularzy, linków ani stylów inline.

   - Dopracowano listę etapów `HowStageList` (`ol.how-list` → `li.how-stage` z `.how-step-num`, `.how-node` i `StrokeIcon` 20px, `h3.how-stage-title`, opisem, zestawem `RoleChips` oraz panelem `ArtifactPanel` inline) zgodnie z `ui-spec.md` i `plan.md`.

4. **Hooki trybu układu i postępu scrolla** (`src/components/how-it-works/useHowLayoutMode.ts`, `src/components/how-it-works/useStageScroll.ts`, `tests/use-stage-scroll.test.tsx`)

   - Zaimplementowano hook `useHowLayoutMode` przełączający tryb `'tabs'` / `'list'` dla progu `(min-width: 1024px)` z bezpiecznym fallbackiem do `'list'` przy braku `matchMedia` lub `IntersectionObserver`.

   - Zaimplementowano czystą funkcję `computeStageProgress` oraz hook `useStageScroll` obserwujący 4 kroki w pasie centralnym (`rootMargin: '-45% 0px -45% 0px'`) i aktualizujący zmienną CSS `--how-progress` w `requestAnimationFrame` z pełnym cleanupem.

5. **Interaktywny stepper `tablist`, 4 panele `tabpanel` i przełączanie w `HowItWorks`** (`src/components/how-it-works/HowStepper.tsx`, `src/components/HowItWorks.tsx`, `tests/how-stepper.test.tsx`)

   - Utworzono komponent `HowStepper` z pionową osią postępu (`.how-track` + `.how-track-fill` spięty z `useStageScroll`), listą kroków `role="tablist"` (`aria-orientation="vertical"`, `aria-labelledby="how-heading"`) oraz 4 przyciskami `role="tab"` z roving `tabIndex`, `aria-selected`, `aria-controls`, `aria-labelledby` i `aria-describedby` (zawierającymi wyłącznie elementy frazowe `span`, `code`, `svg`).

   - Zaimplementowano obsługę klawiatury (`ArrowDown`/`ArrowRight`, `ArrowUp`/`ArrowLeft` z zawijaniem, `Home`, `End`, `Enter`, `Space` oraz ignorowaniem modyfikatorów `Ctrl`/`Alt`/`Meta`) z przenoszeniem fokusu bez odskoków (`focus({ preventScroll: true })` i wywołaniem `scrollIntoView({ block: 'center' })` wyłącznie wtedy, gdy docelowy krok znajduje się poza viewportem).

   - Zbudowano kolumnę `.how-panel-column` z dynamicznymi chipami ról (`RoleChips`) i stosem `.how-panel-stack` mieszczącym wszystkie 4 panele `role="tabpanel"` (`id="how-panel-{id}"`, `aria-labelledby="how-tab-title-{id}"`, `tabIndex` `0/-1`, `data-active="true|false"`).

   - Podpięto przełączanie `HowStepper` (`'tabs'`) i `HowStageList` (`'list'`) w `src/components/HowItWorks.tsx` przez `useHowLayoutMode` oraz pokryto nową logikę testami jednostkowymi Vitest w `tests/how-stepper.test.tsx`.
