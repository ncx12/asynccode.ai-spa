# Zadania — Adaptive Cost Engine

Źródła wymagań i projektu: `spec.md` i `plan.md`.

## US1 — Porównanie trzech wyników (P1)

Niezależny test historii obejmuje poziom domyślny, przejścia przez wszystkie poziomy, statusy pominiętych ról, etykietę i powiązania dostępności suwaka oraz kolejność suwak–wyniki w drzewie dokumentu.

- [X] T001 [P] [US1] [C:3] **Skrócić kontrolkę poziomu.** W `src/components/cost-control/TierControl.tsx` zachować kontrolowany natywny suwak, zakres 1–10, krok 1, etykietę, `clampTier`, opis aktualnego poziomu i trybu oraz pojedynczy powiązany komunikat live. Przenieść obszerne objaśnienia trybów do szczegółów realizowanych w T004. Zachować kontrakt wejściowy kontrolki. FR-001, FR-004.
- [X] T002 [P] [US1] [C:3] **Uprościć dwa wyniki zależne od profilu.** W `src/components/cost-control/RoleRoutingList.tsx` wyrenderować pięć stabilnych wierszy w kolejności otrzymanych danych, z nazwą klasy modelu lub statusem `Skipped`. W `src/components/cost-control/KvCacheMeter.tsx` pokazać procent `inputSavingsPct` z angielską etykietą i dopiskiem o ekwiwalencie wejścia bez cache. Zachować odrębną etykietę dla trafień do cache, jeśli są widoczne. Zachować kontrakty wejściowe i przekazać objaśnienia modelu oraz warunkowe notatki do T004. FR-002, FR-003.
- [X] T003 [US1] [C:4] **Złożyć demonstrację.** W `src/components/AdaptiveCostEngine.tsx` użyć jednego stanu i istniejącego `resolveTierProfile` dla suwaka i panelu. Umieścić w panelu `profile.track.label`, listę routingu i metrykę KV. Uporządkować DOM jako suwak, panel, treść uzupełniająca. Skrócić angielskie wprowadzenie i dostosować pojedynczy komunikat suwaka do aktualnego trybu, routingu i oszczędności. Zachować kotwicę, nazwę dostępną sekcji i domyślny poziom. FR-001–FR-005.

## US2 — Raport i mechanizmy na żądanie (P2)

Niezależny test historii sprawdza dwa domyślnie zamknięte rozwinięcia po wynikach. Po otwarciu raportu i zmianie poziomu raport zachowuje stan otwarcia oraz pokazuje aktualne dane.

- [X] T004 [US2] [C:3] **Przenieść raport i objaśnienia pod wyniki.** W `src/components/AdaptiveCostEngine.tsx` złożyć dwa niezależne natywne `details/summary`. Wykorzystać `src/components/cost-control/AgentsReportPreview.tsx` z bieżącym profilem, `src/components/cost-control/IntakeAssistantCard.tsx`, `src/components/cost-control/ModeSelectionCard.tsx`, `src/components/cost-control/ModelRangeCard.tsx` i istniejące `SPEC_TRACKS` oraz `COST_CONTROL_MECHANISMS`. Zachować merytoryczne objaśnienia w tym założenie 10% i warunkowe notatki z `profile.routes[].note`, usunąć zbędne powtórzenia angielskich opisów. FR-003, FR-005.

## Układ i regresja

- [X] T005 [US1] [C:4] **Zastosować responsywny, stabilny układ sekcji.** W `src/styles/cost-engine.css` wdrożyć układ jednokolumnowy oraz wariant obok siebie od 768 px, stałą geometrię treści zależnych od poziomu i dostępny styl suwaka. Podpiąć arkusz w `src/components/AdaptiveCostEngine.tsx`. W `src/styles/sections.css` i `src/styles/sections-flow.css` usunąć wyłącznie zastąpione reguły sekcji, zachowując style współdzielone oraz zachowanie przy wymuszonych kolorach i ograniczonym ruchu. Uwzględnić pięć wierszy ról, długie etykiety i brak poziomego przepełnienia. FR-004, SC-001, SC-002.
- [ ] T006 [US1] [C:4] **Zaktualizować i uruchomić regresję CLI obu historii.** W `tests/multi-llm-cost-control.test.tsx` zachować czyste testy resolvera i zweryfikować zgodność DOM wszystkich dziesięciu poziomów z profilem, pięć wierszy wraz z pominiętymi rolami, osobne oznaczenie oszczędności, natywne atrybuty i pojedynczy live region suwaka, kolejność suwak–wyniki–szczegóły, stan rozwinięć i aktualizację raportu. Dostosować asercje lokalnego CSS do `src/styles/cost-engine.css` i reguł dostępności. W `tests/landing-page-ui.test.tsx` zachować regresję kotwicy i zaktualizować asercje treści sekcji pod kątem rozwinięć. Uruchomić `npm run typecheck`, `npm test` i `npm run build`. FR-001–FR-005, US2.

## Zależności i odbiór

T001 i T002 są równoległe. Po nich wykonać T003, następnie T004, T005 i T006. T001–T003 dostarczają interakcję i wyniki, a T005 domyka układ odbiorowy US1. T004 dostarcza US2, a T006 weryfikuje integrację obu historii. Przypadki zrzutów i potwierdzenie geometrii w rzeczywistym oknie (FR-006) należą do `visual_ui_review` opisanego w specyfikacji.
