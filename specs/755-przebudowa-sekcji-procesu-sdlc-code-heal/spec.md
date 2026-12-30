# Spec — Przebudowa sekcji procesu SDLC, Code Health, kosztów, dowodów i porównania

Feature branch: `755-przebudowa-sekcji-procesu-sdlc-code-heal`

## 1. Kontekst i problem

Dolna część landing page'a (`#how` → `#contact`, kolejność z `src/App.tsx`) opisuje poszczególne funkcje osobno, ale nie opowiada jednej historii zamkniętego SDLC. Brakuje też jednego miejsca, w którym widać **Code Health** (pillar P5 z `docs/landing-page-brief.md`). Obecne problemy:

- `HowItWorks` pokazuje 4 etapy (Delegate → Spec → Implement → Merge). Nie widać pętli z briefu **Intake → Spec/UI → Implementation → Quality Gate → Preview → Merge → Maintenance** ani powrotu z telemetrii do intake. Filar „Specialist agents, routed by complexity” powtarza treść `#cost-control`, a filar „Optimised setup” powtarza tryby SpecKit i limit 2 pętli naprawczych z `#cost-control` i `#quality`.
- Code Graph / blast radius ma tylko krótki podblok w karcie kosztów (`ModeSelectionCard`, `CODE_GRAPH_POINTS`). Code Wiki występuje tylko jako wiersz porównania. Nie ma bloku Code Health.
- Hasło „multiple remotes from one place” pojawia się w Hero, `#vscode`, w leadzie `#comparison` oraz w H2 i leadzie `#contact`. To łamie kryterium „bez duplikowania tych samych haseł”.
- `#comparison` nie ma wiersza o zamkniętej pętli SDLC, czyli głównej przewadze nad copilotami.

## 2. Cel

Sekcje `#how`, `#quality`, `#cost-control`, `#telemetry`, `#proof`, `#comparison` i `#contact` mają tworzyć jedną opowieść:

1. `#how`: **pętla** (jak przebiega praca, od intake do utrzymania).
2. `#quality`: **bramki i Code Health** (jak pilnujemy jakości teraz i w kolejnych zmianach).
3. `#cost-control`: **koszt** (jak złożoność dobiera proces i modele).
4. `#telemetry`: **dowody z przebiegów**, które wracają do intake.
5. `#proof`: **realny case** (ta strona).
6. `#comparison`: **przewaga zamkniętego SDLC** nad copilotami, agentami i botami review.
7. `#contact`: **domknięcie** z jednym, niepowtórzonym hasłem.

Każde hasło ma jedno główne miejsce na stronie.

## 3. User stories

- **US1 (P1)**: Jako CTO lub lead chcę w `#how` zobaczyć cały zamknięty cykl SDLC, od intake po utrzymanie, żeby zrozumieć, że platforma nie kończy pracy na wygenerowaniu kodu.
  - Given strona główna, When przewinę do `#how`, Then widzę uporządkowaną listę 7 etapów pętli (Intake, Spec/UI, Implementation, Quality Gate, Preview, Merge, Maintenance). Ostatni etap wskazuje powrót do intake.
  - Given `#how`, Then 3 filary opisują szybkość (równoległe worktree i `depends_on`), multiprojektowość (GitHub/GitLab/local, izolacja, RBAC) i domknięcie pętli (Time Points, AI Telemetry Analyst → kolejny FR). Nie powtarzają routingu modeli ani trybów SpecKit z `#cost-control`.
- **US2 (P1)**: Jako engineering lead chcę w `#quality` zobaczyć dedykowany blok **Code Health**, żeby wiedzieć, jak platforma dba o kondycję bazy kodu w kolejnych zmianach.
  - Given `#quality`, Then pod bramkami jakości jest `article.code-health` z nagłówkiem H3 i 4 elementami: Code Graph & blast radius, Code Wiki, Factory Constitutions (reuse / DRY), Run evidence (Time Points + AI Telemetry Analyst) z linkiem `#telemetry`.
  - Given blok Code Health, Then nie obiecuje automatycznych skanów długu technicznego ani zaplanowanych refaktorów. Jest jawna informacja, że Code Health działa w każdym tickecie, a nie jako osobny skan.
- **US3 (P2)**: Jako odwiedzający porównujący narzędzia chcę, aby `#cost-control`, `#telemetry`, `#proof`, `#comparison` i `#contact` podkreślały szybkość, multiprojektowość, kontrolę kosztów i przewagę zamkniętego SDLC bez powtarzania haseł.
  - Given `#comparison`, Then tabela zawiera wiersz „Closed-loop SDLC (intake → merge → next ticket)”, a lead opisuje różnicę względem asystentów w IDE.
  - Given `#contact`, Then H2 i lead nie powtarzają frazy „multiple remotes from one place”.
  - Given `#proof`, Then wszystkie liczby pozostają bez zmian i pochodzą z `src/constants/realProof.ts`.

## 4. Wymagania funkcjonalne

- **FR-001** `src/constants/howItWorks.tsx` eksportuje `HOW_SDLC_LOOP` (7 pozycji, kolejność z briefu). Każda pozycja ma `id`, `label`, `description` (1 zdanie). `HowItWorks` renderuje ją jako `<ol class="how-loop" aria-label="Closed-loop SDLC">` między filarami a stepperem lub listą. Ostatnia pozycja (`maintenance`) ma `data-loops-back="true"` i opis powrotu do intake.
- **FR-002** Nagłówek `#how`: eyebrow `CLOSED-LOOP SDLC`, H2 `One closed loop, from intake to merge-and back into the next ticket.` Lead zachowuje frazę „remote repositories”, token `<code>Architect → Designer → Developer → Reviewer</code>` i ostatni `<strong>Factory Constitutions</strong>`.
- **FR-003** `HOW_PILLARS` zostaje zastąpione 3 filarami o id `parallel-delivery`, `multi-project`, `closed-loop` (treść w §6). 4 etapy `HOW_STAGES` i artefakt Factory Constitutions pozostają bez zmian.
- **FR-004** Nowy plik `src/constants/codeHealth.ts` eksportuje `CODE_HEALTH_HEADING`, `CODE_HEALTH_LEAD` i `CODE_HEALTH_ITEMS` (4 pozycje: `code-graph`, `code-wiki`, `constitutions`, `run-evidence`). Nowy komponent `src/components/quality/CodeHealthPanel.tsx` renderuje `<article class="code-health" aria-labelledby="code-health-heading">` z H3 i listą `ul.code-health-list`. Tytuły pozycji są w `<strong class="code-health-item-title">`, nie w nagłówkach h4. Globalna liczba `h4` (8) pozostaje bez zmian.
- **FR-005** `QualityGate` renderuje `<CodeHealthPanel />` po `.quality-layout`. Eyebrow zmienia się na `QUALITY GATE & CODE HEALTH`, H2 pozostaje bez zmian (cytowane w briefie), lead dopowiada Code Health. 4 kroki bramki, pętla review, audyt wizualny i Live Stream pozostają bez zmian.
- **FR-006** `CODE_GRAPH_POINTS` w `src/constants/costControl.tsx` zostaje przepisane na perspektywę kosztu i trybu (2 punkty, §6), żeby nie duplikować Code Health. Podnagłówek w `ModeSelectionCard` zmienia się na `Scope signals`. Element h4 zostaje. Lead `#cost-control` dopowiada, że limity modeli można ustawić per projekt.
- **FR-007** `ProductVisuals` (`#telemetry`): lead dopowiada powrót wniosków do intake (§6). Eyebrow, H2, metryki i `78–94%` pozostają bez zmian.
- **FR-008** `RealProof`: `.proof-credibility` zachowuje `Asyncode builds Asyncode.` i dopowiada, że strona przeszła przez tę samą pętlę. Liczby i fakty pozostają bez zmian.
- **FR-009** `Comparison`: nowy lead (§6), nowy pierwszy wiersz `Closed-loop SDLC (intake → merge → next ticket)`. Wiersz `Code Wiki & Interactive Codebase Q&A` zostaje przemianowany na `Code Health context (Code Graph blast radius + Code Wiki)` z nową wartością dla asyncode.ai. Tabela ma 13 wierszy. Kolumny, karty use-case i kody `<code>` pozostają bez zmian.
- **FR-010** `FinalCta`: H2 `Ready to close the loop on your next ticket?` oraz nowy lead (§6). `START_STEPS`, CTA i przyciski kontaktu pozostają bez zmian.
- **FR-011** `Pricing` pozostaje bez zmian treściowych. Multiprojektowość jest już pokazana przez limity projektów z `src/constants/pricing.ts`, a ceny zmieniamy wyłącznie w tym pliku.
- **FR-012** `docs/landing-page-brief.md` zostaje zaktualizowany (§4.5, §4.6, §4.10, §4.12) zgodnie z nową treścią, żeby pozostał kanoniczny.
- **FR-013** Nowy test regresyjny pilnuje braku duplikacji haseł i zakazanych obietnic (§7).

## 5. Wymagania niefunkcjonalne

- Brak nowych zależności npm, brak inline `style`, brak nowych sekcji `main > section` (kolejność 12 ID bez zmian), brak nowych linków `#` do nieistniejących ID.
- Paleta monochromatyczna. Nowe style wyłącznie w istniejących arkuszach (`src/styles/sections-flow.css`) z tokenami z `src/styles/tokens.css`. Brak poziomego overflow przy 375 px.
- Treści w języku angielskim, bez polskich znaków diakrytycznych.

## 6. Treść (copy, angielski)

**`#how` lead**: `Each ticket moves through the same loop across your remote repositories: <code>Architect → Designer → Developer → Reviewer</code>. You clarify scope, approve the plan and choose what to merge. Every agent follows <strong>Factory Constitutions</strong>.` (Uwaga: jedyny/ostatni `strong` to „Factory Constitutions”).

**`HOW_SDLC_LOOP`**:
1. `intake` — Intake: `Scope one Feature Request or approve a PR chain with the AI Intake Assistant.`
2. `spec` — Spec/UI: `Review spec.md, plan.md, tasks.md and, for UI work, ui-spec.md.`
3. `implementation` — Implementation: `Independent changes run in isolated git worktrees.`
4. `quality-gate` — Quality Gate: `Tests must pass before a reviewer from another model family audits the diff.`
5. `preview` — Preview: `Inspect the branch on a private *.asyncode.dev environment.`
6. `merge` — Merge: `Request changes or merge the reviewed pull request.`
7. `maintenance` — Maintenance: `Compare runs and turn an insight into the next Feature Request. The loop starts again.`

**`HOW_PILLARS`**:
- `parallel-delivery` · label `Isolated git worktrees` · title `Parallel waves, not one terminal` · desc: `Independent modules run side by side in <code>git worktree</code> sandboxes; dependent tickets wait on <code>depends_on</code> and start once their parent merges.`
- `multi-project` · label `GitHub · GitLab · local Git` · title `Many projects, one control plane` · desc: `Run tickets across client repositories in parallel within your plan limits. Organization and project isolation plus RBAC keep each codebase separate.`
- `closed-loop` · label `Time Points · AI Telemetry Analyst` · title `The loop continues after merge` · desc: `Evidence from each run flows back into intake: compare runs before and after a settings change and turn an insight into the next Feature Request.`

**Code Health** (`src/constants/codeHealth.ts`):
- heading (H3): `Code Health: keep the codebase maintainable with every change`
- lead: `Code Health is part of every ticket, not a separate scan. The same context and rules that shape one change protect the next one.`
- `code-graph` · `Code Graph & blast radius` · `Before planning, the Architect maps affected modules and their dependents. A wide blast radius routes the ticket to Full Spec and a deeper audit.`
- `code-wiki` · `Code Wiki` · `Ask how existing behavior works in the web app or the VS Code sidebar, then turn an insight into a Feature Request.`
- `constitutions` · `Factory Constitutions` · `Every role reuses canonical modules instead of duplicating helpers and leaves no placeholders behind.`
- `run-evidence` · `Run evidence` · `Time Points and the AI Telemetry Analyst show how a settings change affected cost, duration and review loops.` + link `<a href="#telemetry">See telemetry</a>`

**`#quality` lead**: `On every remote branch, you can steer agents and review changes before merging. Automated tests, independent model review, and a browser audit check each diff, and Code Health keeps the next change grounded in the same context.`

**`CODE_GRAPH_POINTS`** (cost card, subhead `Scope signals`):
- `A narrow, single-module change stays on Fast-Track at a lower tier.`
- `A wide blast radius moves the ticket to Full Spec with stronger models.`

**`#cost-control` lead**: `Drag the slider from 1 to 10 to see the spec track, artifacts, per-role model routing, and KV-cache savings adapt live in one view. Model ranges can be set per project or per ticket.`

**`#telemetry` lead**: `Inspect cost, cache efficiency, review iterations, and stage durations across every ticket from initial specification to merge, then feed what you learn into the next request.`

**`#proof` credibility**: `<em>Asyncode builds Asyncode.</em> This page is the case study: every section shipped through the same closed loop.`

**`#comparison` lead**: `IDE assistants help inside one editor session. asyncode.ai runs the whole loop (spec, tests, cross-model review, preview and merge) across several repositories in parallel, with the cost of every step on record.`

**Nowy wiersz porównania** (pierwszy): capability `Closed-loop SDLC (intake → merge → next ticket)` · ide `Per-session, in-editor` · agents `Task-scoped` · reviewBots `Review stage only` · asyncode `Yes (AI Intake → spec → test gate → cross-model review → preview → merge → Time Points → follow-up FR)`.

**Przemianowany wiersz**: capability `Code Health context (Code Graph blast radius + Code Wiki)` · ide `Chat context only` · agents `Web DeepWiki (Devin)` · reviewBots `No` · asyncode `Yes (blast radius before planning + Code Wiki in Web & VS Code + Insight → FR)`.

**`#contact`**: H2 `Ready to close the loop on your next ticket?` · lead: `Connect a repository, delegate a ticket and follow it through spec, tests, cross-model review and a live preview, then decide what to merge. Every step is logged with its cost.`

## 7. Inwarianty i zabezpieczenia faktów

- Zakaz nowych liczb lub metryk poza tymi, które już są w kodzie (`realProof.ts`, `pricing.ts`, `costControl.tsx`, `78–94%` w telemetrii).
- Zakaz fraz: `debt scan`, `scheduled refactor`, `guaranteed`, `conflict-free` w sekcjach `#how`–`#contact`.
- Fraza `multiple remotes from one place` (bez rozróżniania wielkości liter) może wystąpić najwyżej w `#hero` i `#vscode`.
- Wszystkie H2 w `main` są unikalne.

## 8. Ręczna checklista QA (dla człowieka, nie dla Developera)

- Desktop i 375 px: lista pętli `#how` zawija się bez poziomego scrolla. Blok Code Health jest czytelny w trybie jasnym i ciemnym.
- Link „See telemetry” przewija do `#telemetry`, a nawigacja podświetla „Telemetry & Proof”.
- Tabela porównania z 13 wierszami jest czytelna na mobile (etykiety `data-label`).
- Opowieść czytana od `#how` do `#contact` nie powtarza tych samych haseł.

## 9. Poza zakresem

Zmiany cen i planów, nowe sekcje lub ID, nowe zasoby graficzne i wideo, zmiany w Hero, `#shift`, `#vscode` i `#ai-assistant`, zmiany `HOW_STAGES`.
