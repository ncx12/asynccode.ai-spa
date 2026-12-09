# Spec 475: Aktualizacja treści sekcji #vscode (lead oraz karta MULTI-PROJECT COCKPIT)

## Cel
Podkreślić w sekcji `#vscode` pracę nad wieloma projektami chmurowymi i lokalnymi z jednego okna VS Code, bez klonowania repozytoriów lokalnie.

## Zakres (FR)
- **FR-001** Lead `VSCODE_LEAD` (`src/constants/vscodeWorkflow.tsx`): fraza `monitor multiple projects side by side` zastępowana frazą `work across multiple cloud and local projects from one window`. Reszta treści i `<code>git stash</code>` bez zmian.
- **FR-002** Karta `id: 'multi-project-cockpit'` w `VSCODE_CARDS`: `title` = `Work Across Multiple Projects in One Window`.
- **FR-003** Karta `multi-project-cockpit`: `description` = `Code locally in one repo while actively delegating FRs, inspecting Virtual Diffs, switching Code Wiki, and merging PRs across multiple projects—even repos not cloned on your machine.`
- **FR-004** Karta `multi-project-cockpit`: `chips` uzupełnione o `Multi-project select` oraz `No local clone needed` (renderowane jako `.assistant-mode-chip` w `.vscode-card-chips`, spójnie z kartą `five-second-delegation`).
- **FR-005** `tests/vscode-workflow.test.tsx` zaktualizowany pod nowe copy (fraza leadu, tytuł karty, liczba chipów = `[0, 2, 0, 2, 1, 5]`).

## Poza zakresem
- Zmiany layoutu, CSS, ikon, eyebrow karty oraz pozostałych kart i kroków sekcji.
- Zmiany w innych sekcjach landingu.

## Kryteria akceptacji
- AC-1: Lead zawiera nową frazę; `<code>git stash</code>` nadal renderowany jako `<code>`.
- AC-2: Karta MULTI-PROJECT COCKPIT pokazuje nowy tytuł, nowy opis i dwa chipy w tym samym stylu co pozostałe karty.
- AC-3: `npx vitest run tests/vscode-workflow.test.tsx` przechodzi; `npm run typecheck` bez błędów.

## Ręczna checklista QA (dla człowieka, poza tasks.md)
- Sprawdzić wizualnie, że nowy tytuł i opis mieszczą się w karcie na mobile i desktop, a chipy zawijają się poprawnie.

[UI_SCOPE: MINOR]
