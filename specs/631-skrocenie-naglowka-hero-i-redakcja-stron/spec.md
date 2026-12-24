# Feature Specification: Skrócenie nagłówka Hero i redakcja strony pod kątem udziału inżyniera na wielu zdalnych repozytoriach

- **Branch**: `631-skrocenie-naglowka-hero-i-redakcja-stron`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem

Obecny nagłówek `h1#hero-heading` na stronie głównej `/` (oraz powiązana redakcja w wariancie z preview brancha `629`) jest zbyt długi, słabo się łamie w viewporcie `1229×595` i komunikuje pasywną rolę użytkownika („Watch the entire engineering flow run live”, „put your backlog on async autopilot”). Kluczowy przekaz produktu to aktywny udział inżyniera w procesie inżynierskim na wielu zdalnych projektach/repozytoriach z jednego miejsca (*engineer is part of the process across multiple remotes from one place*).

## Wymagania funkcjonalne i redakcyjne

- **FR-001 (Krótki nagłówek Hero)**: Skrócić `h1#hero-heading` w `src/components/Hero.tsx` do zwięzłych 2 linii (~10 słów, ~60 znaków), które jednoznacznie komunikują udział inżyniera w procesie oraz pracę na wielu zdalnych repozytoriach z jednego miejsca:
  - Linia 1: `Stay in the engineering flow.`
  - Linia 2 (`.hero-title-line`): `Multiple remotes, from one place.`
- **FR-002 (Spójna redakcja Hero i metadanych)**: Przeredagować `.hero-lead` w `src/components/Hero.tsx` oraz meta opisy w `index.html`, aby zastąpić pasywne komunikaty aktywną rolą inżyniera na wielu zdalnych repozytoriach (z zachowaniem wzmianki o `GitHub or GitLab repo`, `git worktree`, `Claude, OpenAI, and Gemini` oraz `zero git stash`).
- **FR-003 (Redakcja sekcji na stronie głównej)**: Przejrzeć i przeredagować wybrane nagłówki, leady oraz punkty w sekcjach `TheShift`, `VsCodeWorkflow` (`src/constants/vscodeWorkflow.tsx`), `HowItWorks`, `QualityGate`, `Comparison` i `FinalCta`, eliminując pasywne sformułowania typu „watch agents” / „async autopilot” na rzecz aktywnego udziału inżyniera (sterowanie, review, merge) na wielu zdalnych repozytoriach z jednego miejsca.
- **FR-004 (Brak zmian w układzie, stylach i linkach)**: Zachować istniejącą strukturę DOM, identyfikatory sekcji, liczbę kart/punktów, linki CTA, tokeny `<code>` oraz dostępność (WCAG, landmarki, jedno `h1`).

## Niezmienniki i przypadki brzegowe

- Na stronie głównej musi pozostać dokładnie jedno `h1` (`#hero-heading`), a jego długość musi mieścić się w 2 liniach na desktopie (`1229×595`) bez ucinania i bez nachodzenia na okno produktu.
- Zachować wymagane frazy techniczne weryfikowane przez testy regresyjne: `GitHub or GitLab repo`, `native extension and MCP Server`, `Virtual Diffs`, `Collision Radar`, `Architect → Designer → Developer → Reviewer`, tokeny `<code>` (`git worktree`, `spec.md`, `ui-spec.md`, `tasks.md`, `*.asyncode.dev`, `awaiting_user_input`, `APPROVED`).
- Nie zmieniać liczby elementów list (`HERO_VALUE_ITEMS`: 5, `SHIFT_COLUMNS[1].points`: 5, `START_STEPS`: 3, `COMPARISON_ROWS`: 12, `USE_CASE_CARDS`: 4) ani etykiet nawigacji/CTA.
- Wszystkie istniejące testy w `tests/` muszą przechodzić po zaktualizowaniu asercji tekstowych odzwierciedlających nową redakcję.

## Scenariusze QA

1. **Hero viewport check (manual/visual QA)**: Otwórz `/` w `1229×595` (desktop) oraz na mobile — sprawdź, że `#hero-heading` zajmuje 2 zwięzłe linie, jest czytelny i nie wypycha CTA poniżej folda.
2. **Spójność narracji (manual/automated)**: Przejrzyj sekcje `#hero`, `#shift`, `#vscode`, `#how`, `#quality`, `#comparison`, `#contact` — brak sformułowań „async autopilot” i pasywnego „watch agents ship”; konsekwentny przekaz: inżynier w procesie + wiele zdalnych repozytoriów z jednego miejsca.
3. **Regresja testów i buildu (CLI)**: Uruchom `npm test` oraz `npm run build` (i `typecheck`, jeśli skonfigurowany) — 0 błędów i 100% zielonych testów.
