Wdrożyłem rozwiązanie dla zadania „Aktualizacja treści sekcji #vscode (lead oraz karta MULTI-PROJECT COCKPIT)”:

### Co zostało naprawione i dodane

1. **Treść sekcji `#vscode`** (`src/constants/vscodeWorkflow.tsx`)

   - Zaktualizowano `VSCODE_LEAD`, zastępując frazę `monitor multiple projects side by side` frazą `work across multiple cloud and local projects from one window` przy zachowaniu elementu `<code>git stash</code>`.
   - Zaktualizowano kartę `multi-project-cockpit` w `VSCODE_CARDS`: ustawiono `title` na `Work Across Multiple Projects in One Window`, `description` na opis pracy nad wieloma projektami bez lokalnego klonowania oraz `chips` na `['Multi-project select', 'No local clone needed']`.

2. **Testy jednostkowe sekcji `#vscode`** (`tests/vscode-workflow.test.tsx`)

   - Zaktualizowano asercję leadu (`'multiple cloud and local projects'`), oczekiwany tytuł karty `h3` (`'Work Across Multiple Projects in One Window'`) oraz oczekiwaną liczbę chipów (`[0, 2, 0, 2, 1, 5]`) wraz z weryfikacją tekstu obu chipów karty `MULTI-PROJECT COCKPIT`.
   - Zweryfikowano zmiany za pomocą `npx vitest run tests/vscode-workflow.test.tsx` (10/10 testów zaliczonych) oraz `npm run typecheck`.
