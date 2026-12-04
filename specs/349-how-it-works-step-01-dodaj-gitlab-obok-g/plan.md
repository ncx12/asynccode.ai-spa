# Plan zmiany treści workflow i CTA

## Kontrakt przed → po

| Plik i symbol | Przed | Po |
| --- | --- | --- |
| `src/constants/howItWorks.tsx` · `HOW_STAGES` · `delegate.description` | GitHub i lokalne repozytorium | Początek `Connect your GitHub, GitLab or local Git repository`, z dotychczasową końcówką |
| `src/components/FinalCta.tsx` · `START_STEPS[0]` | GitHub i lokalne repo | `Connect GitHub, GitLab or local repo` |

## Reużycie i wpływ

- `src/components/HowItWorks.tsx` wybiera `src/components/how-it-works/HowStepper.tsx` albo `src/components/how-it-works/HowStageList.tsx`. Oba renderują `stage.description` z istniejącego `HOW_STAGES`. Moduł stałych ma 299 linii i 9 konsumentów w Code Graphie. Zmiana wartości pola zachowuje jego kontrakt, a testy obejmują obie gałęzie renderowania.
- `src/App.tsx` renderuje `FinalCta` (60 linii). Wystarczy zmienić wartość w istniejącej tablicy. Zmiana nie wymaga nowych plików źródłowych, abstrakcji ani zależności.
- Ujednolicić treść w `docs/landing-page-brief.md` oraz cytat kroku 01 w `specs/338-p2-odchudzenie-architektury-strony-13-9/spec.md`. Skan znalazł również dwa oczekiwania CTA w testach wskazanych niżej.

## Weryfikacja CLI

- Zaktualizować oczekiwania CTA w `tests/landing-page-ui.test.tsx` i `tests/page-architecture.test.tsx`. Uzupełnić istniejące przypadki obu układów w `tests/how-it-works.test.tsx` o sprawdzenie stałego tekstu etapu 01 w DOM, niezależne od wartości `HOW_STAGES`.
- Uruchomić `git grep -inE 'GitHub[ ]+or[ ]+local' -- .` i oczekiwać kodu 1 (brak dopasowań). Kod 2 oznacza błąd.
- Uruchomić `npm test` i `npm run build`. Build obejmuje sprawdzenie typów.
