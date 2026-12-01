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

6. **Style układu sekcji 4, sticky panelu, listy mobile, chipów ról, mocków oraz motion w `prefers-reduced-motion: no-preference`** (`src/styles/sections.css`, `tests/how-stepper.test.tsx`)

   - Usunięto z `src/styles/sections.css` przestarzałe reguły `.how-grid`, `.how-card`, `.how-card-title` oraz `.how-card-desc` (również z zapytań medialnych `@media (max-width: 1023px)` i `@media (max-width: 639px)`) oraz stary styl `.how-step-num` oparty na `--color-border-hover` o niskim kontraście w jasnym motywie.

   - Dodano styl kontenera `.section-how` z `position: relative; isolation: isolate; overflow: clip;` (zachowujący działanie `position: sticky` i obcinający nadmiar poziomy), dwukolumnową siatkę `.how-layout` (`minmax(0, 5fr) minmax(0, 7fr)`), oś postępu `.how-track` / `.how-track-fill` (`transform: scaleY(var(--how-progress, 0))`, bez `transition`), kroki `.how-tab` (`min-height: 40vh`, kwadratowe węzły `.how-node` `40×40px` zakrywające oś, stany hover/active bez przygaszania przez `opacity`) oraz widoczne pierścienie fokusu `.how-tab:focus-visible` i `.how-panel:focus-visible` (`outline-offset: -2px`).

   - Ostylowano kolumnę `.how-panel-column` (`position: sticky; top: calc(var(--topbar-h) + var(--space-24)); height: min(560px, calc(100vh - var(--topbar-h) - var(--space-48)))`), stos `.how-panel-stack`, pionową listę `.how-list` / `.how-stage` dla trybu mobile/fallback, chipy ról `.how-role` (przerywana ramka nieaktywna vs pełne wypełnienie `--color-fg` i waga `700` dla `[data-active='true']`), ramkę okna `.how-window` oraz wszystkie 4 warianty mocków (`.how-ticket` z responsywnym przejściem poniżej `480px`, `.how-docs-grid`, zawijany `.how-log` oraz `.how-verdict` z badge'em `APPROVED` i ilustrującym `.how-mock-merge`) wyłącznie na istniejących tokenach `--color-*` gwarantujących kontrast ≥5.1:1 w obu motywach, bez nowych hexów, gradientów i literału `monospace`.

   - Odizolowano wszystkie przejścia (`transition` kroków, chipów i crossfade paneli `240ms ease-out` z opóźnionym ukryciem `visibility`) oraz animację typingu `@keyframes howType` (`500ms steps(24, end) both` z kaskadowym `animation-delay` `:nth-child(1..8)` dla `.how-panel[data-active='true'] .how-log-line`) wyłącznie wewnątrz `@media (prefers-reduced-motion: no-preference)`, dodano obsługę `@media (forced-colors: active)` oraz rozszerzono `tests/how-stepper.test.tsx` o testy kontraktu CSS.
