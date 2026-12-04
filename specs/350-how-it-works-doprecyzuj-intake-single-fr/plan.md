# Plan zmiany opisu Intake

## Kontrakt przed → po

- `src/constants/howItWorks.tsx` → `HOW_STAGES`, wpis `id: 'delegate'`, pole `contract.factory`. Zdanie o doprecyzowaniu zakresu, lukach i ocenie 1–10 zastąp pełnym zdaniem z FR-001, które dodaje oba warianty wyniku.
- `HowStepper` w `src/components/how-it-works/HowStepper.tsx` i `HowStageList` w `src/components/how-it-works/HowStageList.tsx` przekazują `stage.contract` do `StageContract` w `src/components/how-it-works/StageContract.tsx`. Oba widoki odczytują nowy tekst przez istniejące `contract.factory`. Pola `description` i `screenshot.caption` pełnią odrębne funkcje.

## Reużycie i wpływ zmiany

- Współdzielony moduł stałych ma 299 linii i według Code Graphu dziewięciu konsumentów. Lokalna podmiana tekstu zachowuje typ `HowStageContract`, strukturę danych i pozostałe wpisy. Istniejący przepływ React wystarcza, więc zakres implementacji obejmuje stałą i testy.
- `src/styles/sections-flow.css` zapewnia zawijanie przez `minmax(0, 1fr)` i `overflow-wrap: anywhere`. Zachowaj te reguły oraz przełączanie trybów przez `HOW_LAYOUT_MEDIA_QUERY` w `src/components/how-it-works/useHowLayoutMode.ts`.

## Weryfikacja

- Rozszerz istniejące testy kontraktu desktopowego i listy mobilnej w `tests/how-it-works.test.tsx` o dokładny tekst z FR-001, niezależny od importu `HOW_STAGES`. Sprawdzaj drugi element `dd` w kontrakcie pierwszego kroku w obu trybach.
- W repozytorium nie ma snapshotu obejmującego ten tekst. Pełny przebieg `npm test` sprawdza istniejące snapshoty, konsumentów stałej i regresje przełączania layoutu. Bramki końcowe uzupełniają `npm run typecheck` i `npm run build`.
- Scenariusz 2 w specyfikacji obejmuje wizualną ocenę zawijania. Testy DOM w Vitest sprawdzają tryb i treść, a nie geometrię tekstu.
