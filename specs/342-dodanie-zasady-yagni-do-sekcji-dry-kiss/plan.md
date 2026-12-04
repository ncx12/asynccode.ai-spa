# Plan techniczny: Dodanie zasady YAGNI do sekcji DRY/KISS

## Analiza Code Graphu i Reuse-First
- **Centralne źródło danych**: `src/constants/howItWorks.tsx` (298 linii, `importedByCount: 9`) eksportuje `ConstitutionPrinciple` oraz `FACTORY_CONSTITUTION_PRINCIPLES`. Rozszerzamy istniejącą tablicę bez tworzenia nowych plików, typów ani abstrakcji.
- **Komponent prezentacyjny**: `src/components/HowItWorks.tsx` (69 linii) już mapuje `FACTORY_CONSTITUTION_PRINCIPLES` na `ul.how-constitutions-principles > li.how-constitutions-chip` z `StrokeIcon` i `<span>{principle.label}</span>` — nie wymaga modyfikacji.
- **Style**: `src/styles/differentiators.css` (`.how-constitutions-principles`, `.how-constitutions-chip`) już obsługuje zawijanie chipów (`flex-wrap: wrap`) — nie wymaga modyfikacji.
- **Testy**: `tests/how-it-works.test.tsx` (blok `HowItWorks Factory Constitutions panel (#337 T004)`, linie 501–575) sprawdza kolejność etykiet w `EXPECTED_PRINCIPLES`, strukturę chipów w trybach `tabs` i `list` oraz liczbę unikalnych `id`.

## Promień rażenia (Blast Radius)
- `FACTORY_CONSTITUTION_PRINCIPLES` ma dokładnie 2 konsumentów: `src/components/HowItWorks.tsx` oraz `tests/how-it-works.test.tsx`.
- Pozostali konsumenci `src/constants/howItWorks.tsx` korzystają wyłącznie z `HOW_STAGES` / `HOW_ROLES` i nie są dotknięci zmianą.
- Inne wystąpienia skrótu `DRY / KISS` poza panelem Factory Constitutions (np. `src/components/Comparison.tsx`) pozostają poza zakresem tego zgłoszenia.

## Kontrakt zmian (Before -> After)
- `src/constants/howItWorks.tsx`:
  - **Before**: 6 wpisów w `FACTORY_CONSTITUTION_PRINCIPLES` (`solid`, `dry`, `kiss`, `zero-placeholder`, `regression-tests`, `project-constitution`).
  - **After**: 7 wpisów — dodany `{ id: 'yagni', label: 'YAGNI' }` bezpośrednio po `{ id: 'kiss', label: 'KISS' }`.
- `tests/how-it-works.test.tsx`:
  - **Before**: `EXPECTED_PRINCIPLES` (6 etykiet) oraz `expect(new Set(FACTORY_CONSTITUTION_PRINCIPLES.map((p) => p.id)).size).toBe(6)`.
  - **After**: `EXPECTED_PRINCIPLES` (7 etykiet z `'YAGNI'` bezpośrednio po `'KISS'`) oraz oczekiwana liczba unikalnych `id` równa `7`.
