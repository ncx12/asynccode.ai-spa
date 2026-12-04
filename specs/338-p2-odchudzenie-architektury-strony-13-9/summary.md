Wdrożyłem rozwiązanie dla zadania „P2: Odchudzenie architektury strony (13 → ~9 sekcji bez powtórzeń), czystszy Topbar i blok „Start in 2 minutes””:

### Co zostało naprawione i dodane

1. **Scalenie `USP` + `HowItWorks` w sekcję 0-to-PR Workflow (`#how`)** (`src/constants/howItWorks.tsx`, `src/components/how-it-works/StageContract.tsx`, `src/components/how-it-works/HowStepper.tsx`, `src/components/how-it-works/HowStageList.tsx`, `src/components/HowItWorks.tsx`)

   - Rozszerzono model `HowStage` o interfejs `HowStageContract` (`you`, `factory`, `artifacts`) z pełną treścią dla wszystkich 4 etapów procesu 0-to-PR (z inline `<code>git worktree</code>` w etapie 03 i kompletem artefaktów).
   - Dodano komponent `StageContract` renderujący listę definicji `dl.how-contract` (`You`, `Factory`, `Artifacts` z artefaktami w chipach `<code>` i atrybutem `data-tone="success"` dla `APPROVED`) w każdym `tabpanel` komponentu `HowStepper` oraz w każdym etapie `HowStageList`.
   - Zaktualizowano nagłówek sekcji `#how` (eyebrow `0-TO-PR WORKFLOW`, H2 `From plain-language ticket to a previewed, reviewed PR in four steps.` oraz lead ze wzmianką `Architect → Designer → Developer → Reviewer` i **Factory Constitutions**).

2. **Nowa sekcja Quality Gate & Live Control (`#quality`)** (`src/components/QualityGate.tsx`, `src/App.tsx`)

   - Scalono zawartość dotychczasowych sekcji `ReviewAudit` i `LiveAgentStream` w jedną dwukolumnową sekcję `section#quality.section-quality.section-pad.section-fade` (`aria-labelledby="quality-heading"`).
   - Po lewej stronie dodano 3-etapową listę `ol.quality-gate` w kanonicznej kolejności: `01 Deterministic Code Test Gate` (z chipami `typecheck`, `lint`, `unit & integration tests`), `02 Cross-Model Review` (4-krokowa pętla self-healing z `awaiting_user_input` i `Cross-Model Verdict`) oraz `03 Visual UI Audit & Multi-DB Previews` (4 checki UI, 4 chipy baz danych i `*.asyncode.dev`).
   - Po prawej stronie umieszczono blok `.quality-live` z H3 `Live Agent Stream & Mid-Flight Steering`, 3 punktami w H4 (w tym `awaiting_user_input`) oraz ilustracyjnym oknem logu (6 wpisów bez kontrolek interaktywnych, z linią `You → Developer: reuse the existing validator` i podpisem `Illustrative stream`).
   - Zaktualizowano `src/App.tsx`, zastępując usunięte komponenty `USP`, `ReviewAudit` i `LiveAgentStream` sekcją `QualityGate`.

3. **Usunięcie martwego kodu i aktualizacja testów** (`src/lib/parallax.ts`, `tests/how-it-works.test.tsx`, `tests/how-stepper.test.tsx`, `tests/scroll-parallax.test.tsx`, `tests/parallax.test.ts`, `tests/sales-sections.test.tsx`)

   - Usunięto zbędne pliki po konsolidacji: `src/components/USP.tsx`, `src/components/audit-pipeline/`, `src/constants/auditPipeline.tsx`, `src/components/ReviewAudit.tsx`, `src/components/LiveAgentStream.tsx`, `tests/audit-pipeline.test.tsx` oraz stałą `AUDIT_GRID_SCROLL_PARALLAX_PX` z `src/lib/parallax.ts`.
   - Zaktualizowano testy jednostkowe i integracyjne dla `#how`, `#quality` oraz paralaksy (`tests/how-it-works.test.tsx`, `tests/how-stepper.test.tsx`, `tests/scroll-parallax.test.tsx`, `tests/parallax.test.ts`, `tests/sales-sections.test.tsx`).
