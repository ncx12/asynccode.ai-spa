Wdrożyłem rozwiązanie dla zadania „Sekcja Multi-LLM Cost Control: interaktywny AI Cost & Routing Control Plane z Intake AI Assistant”:

### Co zostało naprawione i dodane

1. **Źródło prawdy dla copy sekcji 4B** (`docs/landing-page-brief.md`)
   - Usunięto niezweryfikowaną wartość `60–75%` z subheadingu sekcji 4B.
   - Dopisano pełne copy dla etapu `00 · Before the pipeline starts` (**Intake AI Assistant** z 3 krokami, tezą o eliminacji reworku oraz ilustracyjnym mockiem pytania/odpowiedzi i przypisaniem Complexity Tier).
   - Dodano specyfikację ścieżek **Fast Track** (`1–3`), **Lite** (`4–6`) i **Full Spec** (`7–10`) wraz z artefaktami, tabelę routingu modeli dla 5 ról (**Intake**, **Architect**, **Designer**, **Developer**, **Reviewer**) i adnotacją Reviewera.
   - Udokumentowano wskaźnik **KV Cache Efficiency** (`85–90%`, oszczędność `≈ −77%` do `−81%` przy założeniu cached read `≈ 10%`), podgląd **Full Agents Report** (7 wierszy + decision cues) oraz notkę o prezentacji (suwak `1–10`, 2 kolumny `≥1024px` / 1 kolumna, `prefers-reduced-motion: reduce`).

2. **Dane, typy i czyste funkcje mapowania Complexity Tier** (`src/constants/costControl.tsx`, `tests/multi-llm-cost-control.test.tsx`)
   - Utworzono moduł `src/constants/costControl.tsx` z typami (`ComplexityTier`, `SpecTrack`, `CostRole`, `ModelClass`, `RoleRoute`, `TierProfile`) i stałymi (`SPEC_TRACKS`, `COST_ROLES` reużywające `HowRole`/`HOW_ROLES` z `src/constants/howItWorks.tsx`, `INTAKE_STEPS`, `INTAKE_EXCHANGE` oraz 4 karty `COST_CONTROL_MECHANISMS` przeniesione 1:1 z `src/components/MultiLlmCostControl.tsx`).
   - Zaimplementowano deklaratywną tabelę routingu modeli per rola oraz czyste funkcje deterministyczne: `clampTier`, `resolveSpecTrack`, `resolveRoleRoutes`, `resolveKvCachePct`, `resolveInputSavingsPct` i `resolveTierProfile` (z decision cues, w tym Epic split dla tierów `9–10`).
   - Dodano testy jednostkowe w `tests/multi-llm-cost-control.test.tsx` pokrywające walidację zakresu (`0`, `11`, `4.6`, `NaN`), granice ścieżek (`3/4`, `6/7`), krzywą KV cache `85–90%` (`[85, 86, 86, 87, 87, 88, 88, 89, 89, 90]`), oszczędność tokenów (`77–81%`), pełną tabelę routingu FR-008 dla wszystkich 10 tierów oraz kompozycję `resolveTierProfile`.
   - Zweryfikowano poprawność za pomocą `npm run typecheck` oraz `npm test` (13/13 plików testowych, 173/173 testy zakończone sukcesem).

3. **Komponent kontrolki Complexity Tier i ścieżek specyfikacji** (`src/components/cost-control/TierControl.tsx`)
   - Utworzono prezentacyjny komponent `TierControl` (FR-004–FR-007) wykorzystujący `useId()` do powiązania `<label>` oraz opisu `aria-describedby` z natywnym suwakiem `<input type="range" min={1} max={10} step={1}>`.
   - Dodano atrybut `aria-valuetext` w formacie `Tier {N} of 10 — {Track}`, obsługę `onChange` z normalizacją przez `clampTier(event.currentTarget.valueAsNumber)` oraz dekoracyjny odczyt `Tier {N}`, podziałki `1–10` (`.cost-ticks`) i etykiety pasm (`.cost-bands`) oznaczone `aria-hidden="true"`.
   - Zaimplementowano opcjonalny slot podsumowania `<output className="cost-summary" htmlFor={rangeId} aria-live="polite">` oraz listę 3 ścieżek (`ul.cost-tracks`, `aria-label="Spec tracks"`) z atrybutem `data-active`, tekstem `(active)` w `.visually-hidden`, zakresami tierów i artefaktami w `<code>` (oraz `inline task list` dla Fast Track).
