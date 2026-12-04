# Zadania — GitLab w workflow i końcowym CTA

## US1 (P1) — Spójna lista opcji repozytorium

- [X] T001 [US1] [C:2] **Ujednolić treść**. W `src/constants/howItWorks.tsx` zaktualizować początek `HOW_STAGES` → `delegate.description` na `Connect your GitHub, GitLab or local Git repository`. W `src/components/FinalCta.tsx` ustawić `START_STEPS[0]` na `Connect GitHub, GitLab or local repo`. Zastosować odpowiedni tekst także w `docs/landing-page-brief.md` i `specs/338-p2-odchudzenie-architektury-strony-13-9/spec.md` (FR-001–FR-004).
- [X] T002 [US1] [C:3] **Zaktualizować testy i sprawdzić regresje**. Po T001 zmienić oczekiwania tekstu CTA w `tests/landing-page-ui.test.tsx` i `tests/page-architecture.test.tsx`. W `tests/how-it-works.test.tsx` uzupełnić istniejące przypadki wariantu z zakładkami i wariantu listy o asercję nowego początku opisu etapu 01 w DOM. Potwierdzić brak dopasowań w `git grep -inE 'GitHub[ ]+or[ ]+local' -- .` (kod 1), następnie uruchomić `npm test` i `npm run build` (FR-001–FR-004).
