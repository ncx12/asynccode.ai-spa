# Plan 475: Aktualizacja treści sekcji #vscode

## Analiza (Code Graph)
- Hub danych sekcji: `src/constants/vscodeWorkflow.tsx` (używany przez `VsCodeWorkflow.tsx` i `vscode/DualSurfaceWalkthrough.tsx`). Zmieniamy wyłącznie wartości stałych/copy — brak zmiany sygnatur eksportów.
- Renderer kart `src/components/VsCodeWorkflow.tsx` już obsługuje `card.chips` (klasa `assistant-mode-chips vscode-card-chips`) — reuse, bez zmian w komponencie i CSS.
- Test: `tests/vscode-workflow.test.tsx` (asercje frazy leadu linia ~46, tytułu karty ~130, liczby chipów ~134).

## Decyzje (drabinka reuse-first)
1. Nie dodajemy nowych plików, pól ani abstrakcji — wystarczy edycja istniejących stałych.
2. Renderer i style chipów istnieją (`.vscode-card-chips .assistant-mode-chip`) — brak nowego CSS.
3. Plik `vscodeWorkflow.tsx` ma ~268 linii (poniżej progu ~800), brak potrzeby wydzielania modułu.
4. Blast radius: tylko konsument `VsCodeWorkflow.tsx` i `DualSurfaceWalkthrough.tsx` — brak zmiany typów; regresja objęta testem sekcji.

## Pliki
- `src/constants/vscodeWorkflow.tsx`: `VSCODE_LEAD` (L8–13) — podmiana frazy; `VSCODE_CARDS` `multi-project-cockpit` (L214–230) — title, description, chips.
- `tests/vscode-workflow.test.tsx`: asercja leadu (`'multiple projects'` → `'multiple cloud and local projects'`), tytuł karty w tablicy `h3`, tablica liczby chipów `[0, 2, 0, 2, 1, 5]`.

## Weryfikacja
- `npx vitest run tests/vscode-workflow.test.tsx`, `npm run typecheck`.
