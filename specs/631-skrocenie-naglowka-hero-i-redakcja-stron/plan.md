# Technical Implementation Plan

## Reuse-First & Blast Radius

- Brak nowych plików, komponentów, stylów ani zależności — wyłącznie celowane aktualizacje treści (copy) w istniejących komponentach i stałych landing page oraz synchronizacja testów regresyjnych.
- **Blast Radius**: `src/constants/vscodeWorkflow.tsx` (3 konsumentów), pozostałe komponenty sekcji są importowane wyłącznie przez `src/App.tsx`. Jedynym plikiem testowym z twardymi asercjami na modyfikowane nagłówki i leady jest `tests/landing-page-ui.test.tsx` (plus weryfikacja całego pakietu `npm test`).

## Zakres zmian (Before → After)

| Plik / Symbol | Before | After |
|---|---|---|
| `src/components/Hero.tsx` (`Hero`) | `h1#hero-heading`: `Add a ticket. Watch the entire engineering flow run live.` + lead bez wzmianki o wielu zdalnych repozytoriach | `h1`: `Stay in the engineering flow.` / `Multiple remotes, from one place.`; lead podkreśla udział inżyniera w procesie na wielu zdalnych repozytoriach z VS Code (zachowując `GitHub or GitLab repo`, `git worktree`, `git stash`). |
| `src/components/TheShift.tsx` (`SHIFT_COLUMNS`) | Punkty 1 i 4 kolumny `asynchronous` mówią o kolejkowaniu i pasywnej widoczności | Punkt 1: równoległe tickety na wielu zdalnych repozytoriach z jednego miejsca; Punkt 4: inżynierowie pozostają częścią procesu (live streams, mid-flight steering, Q&A checkpoints). |
| `src/constants/vscodeWorkflow.tsx` (`VSCODE_HEADING`) | `Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.` | `Product delegates from the browser. Engineers stay in the process across multiple remotes from VS Code.` |
| `src/components/HowItWorks.tsx` (`HowItWorks`) | Lead opisuje zespół agentów bez roli inżyniera | Lead łączy zespół `Architect → Designer → Developer → Reviewer` z inżynierem sterującym i akceptującym decyzje na wielu zdalnych repozytoriach. |
| `src/components/QualityGate.tsx` (`QualityGate`) | Lead: `watch and steer agents live`; krok 04: `without opening an IDE` | Lead: aktywny udział inżyniera na każdym zdalnym branchu; krok 04: review w Web lub VS Code dla dowolnego zdalnego repozytorium bez zmiany kontekstu. |
| `src/components/Comparison.tsx` (`Comparison`, `USE_CASE_CARDS`) | Lead: `Not one agent with one prompt...`; karta `02`: `Offload well-scoped backlog features...` | Lead: fabryka z inżynierem w pętli na wielu zdalnych repozytoriach; karty `01`/`02`: prowadzenie wielu repozytoriów/serwisów z jednego miejsca. |
| `src/components/FinalCta.tsx` (`START_STEPS`, `FinalCta`) | `h2`: `Ready to put your backlog on async autopilot?`; krok 3: `watch agents ship a previewed PR` | `h2`: `Ready to ship across multiple remotes from one place?`; krok 3: `Describe your first ticket, steer the flow & merge a previewed PR`; lead podkreśla wiele zdalnych repozytoriów z jednego miejsca. |
| `index.html` (`meta description`, `og:description`, `twitter:description`) | Ogólny opis delegowania ticketów | Zwięzły opis uwzględniający udział inżyniera w procesie Spec-to-PR na wielu zdalnych repozytoriach z jednego miejsca. |
| `tests/landing-page-ui.test.tsx` | Asercje na stare teksty `h1`, `h2` (`#vscode`, `#contact`), `START_STEPS[2]`, `#comparison` lead | Zaktualizowane asercje zgodne z nową redakcją przy zachowaniu wszystkich testów strukturalnych i a11y. |

## Role Complexity

- Architect: 2/10 — czysta redakcja copy w istniejących komponentach bez zmian kontraktów i architektury.
- Designer: 2/10 — weryfikacja łamania skróconego `h1#hero-heading` na desktopie i mobile (brak zmian CSS).
- Reviewer: 2/10 — niskie ryzyko regresji; weryfikacja spójności narracji, zachowania tokenów `<code>` i zielonych testów.
- Developer: 2/10 — lokalne edycje tekstów w 8 plikach oraz aktualizacja asercji w testach regresyjnych.
