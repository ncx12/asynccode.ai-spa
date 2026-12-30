Wdrożyłem rozwiązanie dla zadania „Przebudowa sekcji procesu SDLC, Code Health, kosztów, dowodów i porównania” (etap T001–T002):

### Co zostało naprawione i dodane
1. **Zamknięta pętla SDLC w sekcji `#how` (T001)** (`src/constants/howItWorks.tsx`, `src/components/HowItWorks.tsx`, `src/styles/sections-flow.css`, `tests/how-it-works.test.tsx`, `tests/landing-page-ui.test.tsx`)
   - Dodano typy `HowLoopStepId` i `HowLoopStep` oraz stałą `HOW_SDLC_LOOP` z 7 etapami zamkniętego cyklu (`intake`, `spec`, `implementation`, `quality-gate`, `preview`, `merge`, `maintenance`).
   - Zastąpiono `HOW_PILLARS` trzema niepowielającymi się filarami (`parallel-delivery`, `multi-project`, `closed-loop`) z dedykowanymi ikonami `StrokeIcon`, zachowując bez zmian `HOW_STAGES` i `FACTORY_CONSTITUTION_PRINCIPLES`.
   - Zaktualizowano nagłówek `#how` (`CLOSED-LOOP SDLC`, nowe H2 i lead) oraz wyrenderowano listę `ol.how-loop[aria-label="Closed-loop SDLC"]` między filarami a stepperem/listą etapów, z oznaczeniem powrotu do intake (`data-loops-back="true"` i ikoną powrotu) na ostatnim kroku oraz stylami `.how-loop*` opartymi wyłącznie na tokenach CSS (1 kolumna na mobile bez poziomego overflow).
   - Zaktualizowano asercje w `tests/how-it-works.test.tsx` i `tests/landing-page-ui.test.tsx` oraz dodano testy pętli SDLC i nowych filarów.

2. **Blok Code Health w sekcji `#quality` (T002)** (`src/constants/codeHealth.ts`, `src/components/quality/CodeHealthPanel.tsx`, `src/components/QualityGate.tsx`, `src/styles/sections-flow.css`, `tests/code-health.test.tsx`, `tests/sales-sections.test.tsx`)
   - Utworzono moduł stałych `src/constants/codeHealth.ts` (`CODE_HEALTH_HEADING`, `CODE_HEALTH_LEAD`, `CODE_HEALTH_ITEMS` dla `code-graph`, `code-wiki`, `constitutions`, `run-evidence` z linkiem `#telemetry` wyłącznie w `run-evidence`).
   - Utworzono komponent `CodeHealthPanel` (`article.code-health[aria-labelledby="code-health-heading"]` z H3, leadem, listą `ul.code-health-list`, tytułami w `strong`, ikonami `StrokeIcon` z `aria-hidden="true"` i bez `h4` oraz inline `style`).
   - Zintegrowano `<CodeHealthPanel />` w `QualityGate` bezpośrednio po `.quality-layout`, zaktualizowano eyebrow na `QUALITY GATE & CODE HEALTH` oraz lead (H2 bez zmian) i dodano responsywne style `.code-health*` do `src/styles/sections-flow.css`.
   - Zaktualizowano `tests/sales-sections.test.tsx` i dodano testy jednostkowe oraz komponentowe w `tests/code-health.test.tsx`.
