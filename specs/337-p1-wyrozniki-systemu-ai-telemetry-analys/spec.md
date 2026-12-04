# Spec: 337 — P1: Wyróżniki systemu (AI Telemetry Analyst, Deterministic Code Test Gate, Factory Constitutions) + Case Study „asyncode.ai built itself in 1 day”

**Branch**: `337-p1-wyrozniki-systemu-ai-telemetry-analys`
**Typ**: zmiana treści i sekcji strony sprzedażowej (SPA React + Vite, copy w języku EN)
**Źródło prawdy faktów**: treść Feature Requestu (dane produkcyjne PR-ów #242–#255 oraz opis wdrożonych funkcji). Dokumenty `docs/go-to-market/system-capabilities-and-core-features.md` i `pricing-and-marketing-insights-2026-11-30.md` nie znajdują się w tym repozytorium — wszystkie liczby i nazwy funkcji kopiujemy **dosłownie** z Feature Requestu; nie wolno dodawać innych metryk, cytatów ani opinii klientów.

## Kontekst

Strona już prezentuje: cross-model review (`#review`), telemetrię i Time Points (`#telemetry`), Multi-LLM cost control (`#cost-control` w `MultiLlmCostControl`), tabelę porównawczą (`#comparison`) i cennik z tabelą porównania planów (`#pricing`). Brakuje w niej:

1. **AI Telemetry Analyst** (asystent AI do analizy telemetrii fabryki),
2. **Deterministic Code Test Gate** (bramka testów deterministycznych przed LLM Reviewerem),
3. **Factory Constitutions** w głównej narracji (dziś wyłącznie w cenniku i jako 1 pozycja w Hero),
4. dowodu w postaci case study — dziś tylko jednozdaniowa notka „Asyncode builds Asyncode.” w `#telemetry`,
5. tych wyróżników w tabeli porównawczej.

## User Stories

### US1 — AI Telemetry Analyst w sekcji Telemetry i w cenniku (P1)

Jako CTO/PO oceniający narzędzie chcę zobaczyć, że mogę pytać fabrykę o jej wydajność w języku naturalnym i dostawać odpowiedzi oparte na twardych danych, aby uwierzyć, że optymalizacja kosztów nie wymaga ręcznego grzebania w dashboardach.

**Kryteria akceptacji**

1.1. W `section#telemetry` (`src/components/ProductVisuals.tsx`) renderuje się dedykowany blok `article.telemetry-analyst` z nagłówkiem `h3` **„AI Telemetry Analyst”**, etykietą planu `Team+` oraz leadem: *„Understand your factory's performance in plain language (EN/PL) — ask about costs, P95, errors, KV-Cache, model & role effectiveness, and outliers.”*
1.2. Blok zawiera statyczną, nieinteraktywną makietę (bez `input`/`button`, czytelną dla czytników ekranu jako zwykła treść) wymiany Q/A: pytanie użytkownika (np. *„Why did P95 grow after the last Time Point?”*) i odpowiedź analityka z wyróżnionymi znacznikami dowodów: `exact` data, `n = …` (sample size), `median` obok `mean`, link-tekst „FR evidence”. Makieta **nie może zawierać konkretnych liczb udających dane klientów** — używamy wyłącznie opisowych etykiet (np. `n`, `median vs. mean`, `exact`), bez wartości liczbowych.
1.3. Blok zawiera listę 4 możliwości (`ul.telemetry-analyst-features > li`; tytuł pozycji w `strong`, nie w `h4` — strona nie używa `h4–h6`):
   - **Zero hallucinations** — „Answers come only from deterministic, read-only tools over `exact` telemetry, respecting RBAC, with sample size `n`, median next to mean, and clickable FR evidence.”
   - **Post-Checkpoint Insights** — „Automatic Before vs. After summaries for the Time Points you select.”
   - **Saved Analysis Threads** — „Keep investigations as saved threads and pick them up later.”
   - **1-Click Recommendation → Feature Request** — „Turn an optimization recommendation into a ready Feature Request with one click.”
1.4. W `src/components/Pricing.tsx`:
   - karta planu **Team** zawiera nowy punkt: `AI Telemetry Analyst — plain-language (EN/PL) answers on exact telemetry, Post-Checkpoint Insights & 1-click Recommendation → Feature Request` (Agency i Enterprise dziedziczą przez „Everything in Team”),
   - grupa `Telemetry & Full Optimization (AI FinOps)` zawiera nowy wiersz `id: 'ai-telemetry-analyst'`, label `AI Telemetry Analyst (natural-language EN/PL, read-only tools, Post-Checkpoint Insights)`, wartości: Starter = brak, Team / Agency / Enterprise = Yes (zgodnie z bramką `hasFullTelemetry`).

### US2 — Deterministic Code Test Gate (P1)

Jako Tech Lead chcę widzieć, że zanim drogi LLM Reviewer obejrzy kod, system deterministycznie sprawdza build i testy, aby mieć pewność, że nie płacę za recenzję niedziałającego kodu, a Reviewer skupia się na logice.

**Kryteria akceptacji**

2.1. `section#review` (`src/components/ReviewAudit.tsx`) renderuje kartę `div.review-gate-card` (przed istniejącą siatką `.review-grid`) z `h3` **„Deterministic Code Test Gate”** i opisem: *„Before the costly LLM Reviewer is invoked, the orchestrator runs your stack's deterministic checks in an isolated worktree.”*
2.2. Karta zawiera listę chipów `ul.review-gate-checks` (aria-label „Deterministic checks run before review”) z dokładnie 6 pozycjami w `code`: `typecheck`, `i18n:check`, `Vitest`, `PHPUnit`, `go test`, `pytest`.
2.3. Karta zawiera dwie gałęzie wyniku (`ul.review-gate-outcomes`, 2 × `li`, z modyfikatorami `.is-fail` / `.is-pass`):
   - **`FAIL` → Short-circuit** — „A broken build goes straight back to the Developer — without burning a single Reviewer token.”
   - **`PASS` → Read-Only Reviewer** — „Proof of a passing build and tests lands in the context of an independent Reviewer from a different model family, which spends 100% of its window on logic, architecture, and regressions.”
2.4. Istniejąca 4-krokowa pętla review, nagłówek H2 i eyebrow sekcji pozostają bez zmian (regresja testów `#review`). Lead sekcji może zostać rozszerzony o wzmiankę o bramce testów.
2.5. `COST_CONTROL_MECHANISMS` w `src/constants/costControl.tsx` ma 5. pozycję: label `DETERMINISTIC TEST GATE`, title `Zero Reviewer Tokens on Broken Builds`, opis o short-circuit przy `FAIL` i przekazaniu dowodu `PASS` Reviewerowi. Siatka `.multi-llm-grid` (2 kolumny) pozostaje wizualnie domknięta — nieparzysty ostatni element zajmuje pełną szerokość na układzie 2-kolumnowym.
2.6. W `src/components/Pricing.tsx` grupa `Verification & Preview Environments` zawiera nowy wiersz `id: 'test-gate'`, label `Deterministic Code Test Gate (typecheck & tests before LLM review, short-circuit on FAIL)`, wszystkie 4 plany = Yes; punkt w karcie **Starter** (bazowy plan) rozszerza istniejący punkt cross-model review: `Deterministic Code Test Gate + Cross-Model Code Review with automated fix loops & 2-iteration cap`.

### US3 — Factory Constitutions w głównej narracji (P1)

Jako nowy użytkownik chcę zobaczyć, że mogę zacząć od razu, bez pisania promptów systemowych, bo system ma wbudowane, sprawdzone reguły inżynierskie.

**Kryteria akceptacji**

3.1. `section#how` (`src/components/HowItWorks.tsx`) — pod stepperem/listą etapów — renderuje panel `article.how-constitutions` z `h3` **„Battle-tested Factory Constitutions — start building immediately”** i leadem: *„Every role ships with built-in engineering constitutions from minute one — zero tedious system-prompt writing before your first ticket.”*
3.2. Panel zawiera listę zasad (`ul.how-constitutions-principles`, chipy) dokładnie: `SOLID`, `DRY`, `KISS`, `Zero Placeholder Policy`, `Regression tests`, `.specify/memory/constitution.md` (ostatnia w `code`).
3.3. Panel zawiera notkę planu: *„Team and above: fully edit constitutions per role and per project, and tune complexity bands 1–10.”* z etykietą `Team+`.
3.4. Panel jest widoczny niezależnie od trybu layoutu (`tabs` / `list`) i nie zmienia istniejących testów `#how` (nagłówek, stepper).

### US4 — Sekcja dowodowa „Real Proof — asyncode.ai built itself in 1 day” (P1)

Jako sceptyczny kupujący chcę zobaczyć prawdziwe dane z produkcji (koszt, czas, KV-Cache), aby ocenić realny koszt iteracji.

**Kryteria akceptacji**

4.1. Nowa sekcja `section#proof` (`aria-labelledby="proof-heading"`, klasy `section-proof section-pad section-fade`) renderowana w `src/App.tsx` bezpośrednio po `<ProductVisuals />` (Telemetry), przed `<LiveAgentStream />`.
4.2. Eyebrow `REAL PROOF`, H2 **„asyncode.ai built itself in 1 day.”**, lead: *„From an empty repository to a production-ready SPA — this very website was specified, built, reviewed, and merged by the asyncode.ai factory.”*
4.3. Pasek statystyk (`dl.proof-stats` lub `ul.proof-stats`) z dokładnie trzema wartościami: **8** merged PRs in 1 day, **68** subtasks, **177** agent runs.
4.4. Oś czasu `ol.proof-timeline` z dokładnie 5 pozycjami w tej kolejności i z tymi danymi (wszystkie wartości dosłownie):

| PR | Opis (EN) | Podzadania | Czas | Koszt API | KV-Cache |
|---|---|---|---|---|---|
| `#242` | First working SPA from scratch | 4 | 56 min | `$10.49` | `79.1%` |
| `#250` | Animated Canvas dot grid with `prefers-reduced-motion` | 6 | 24 min | `$3.41` | — (nie wyświetlać) |
| `#251` | Parallax & subtle 3D transforms | 8 | 29 min | `$3.85` | — |
| `#254` | Full Light Mode with zero-FOUC toggle & WCAG AA | 3 | 33 min | `$6.51` | `87.5%` |
| `#255` | Symmetric grid + group wave motion | 9 | 58 min | `$9.14` | `89.6%` |

   Brak wartości KV-Cache = pole nie jest renderowane (nie wolno wpisywać „—”, „n/a” ani szacunków).
4.5. Podsumowanie (`p.proof-summary`): *„A typical UI iteration costs **$3.41–$6.89** in 24–33 minutes, running in the background without opening an IDE. The whole site from scratch plus 7 rounds of UX polish ≈ **$105** in raw API tokens.”*
4.6. CTA na końcu sekcji: link `a.cta-btn` z tekstem **„Start building your first PR →”** i `href="https://panel.asyncode.ai/register"` (stała `PANEL_REGISTER_URL`).
4.7. Notka `p.showcase-credibility` („Asyncode builds Asyncode.”) w `#telemetry` zostaje **usunięta** (zastąpiona sekcją `#proof`); jej klasy CSS usunięte, jeśli nieużywane.
4.8. Sekcja nie jest dodawana do `NAV_LINKS` (topbar bez zmian).

### US5 — Rozszerzenie tabeli porównawczej (P1)

**Kryteria akceptacji**

5.1. Istniejący wiersz `Independent cross-model Code Review` zostaje zastąpiony (bez duplikowania) wierszem **„Deterministic Code Test Gate + Cross-Model Review”**: IDE `No`, Agents `Single-stack`, Review Bots `Comments only`, asyncode `Yes (typecheck & tests first, short-circuit on FAIL, then cross-model review + fix loops)`.
5.2. Nowy wiersz **„Controlled Telemetry, Time Points & AI Telemetry Analyst”**: IDE `No`, Agents `Opaque credits`, Review Bots `No`, asyncode `Yes (per-step cost & KV-Cache, Before vs. After Time Points, plain-language analyst)`.
5.3. Nowy wiersz **„Built-in Factory Constitutions (start immediately without prompt engineering)”**: IDE `Manual rules files`, Agents `Opaque`, Review Bots `Manual review instructions`, asyncode `Yes (SOLID / DRY / KISS / Zero Placeholder, editable on Team+)`.
5.4. Tabela ma 9 wierszy, każdy z 4 komórkami `td` z zachowanymi `data-label`.

## Wymagania niefunkcjonalne

- **NFR-1 (prawdziwość)**: zero wymyślonych liczb, opinii, logotypów klientów; wartości z US4 1:1 z Feature Requestu.
- **NFR-2 (a11y)**: brak `h4–h6` na stronie (istniejący test), brak atrybutów `style`, każda nowa sekcja/lista z etykietą (`aria-labelledby`/`aria-label`), kontrast WCAG AA w Dark i Light (tokeny z `src/styles/tokens.css`).
- **NFR-3 (motion)**: nowe elementy nie dodają animacji poza istniejącym `section-fade`; respektują `prefers-reduced-motion`.
- **NFR-4 (RWD)**: oś czasu i karty łamią się do 1 kolumny ≤ 640 px; tabela porównawcza korzysta z istniejącego mobilnego układu `data-label`.
- **NFR-5 (jakość)**: `npm test`, `npm run typecheck`, `npm run build` przechodzą czysto.

## Poza zakresem

- Zmiany w panelu `panel.asyncode.ai`, backendzie, analytics.
- Nowe pozycje w nawigacji topbaru.
- Zmiana cen planów.

## Checklista ręcznego QA (dla człowieka / etap `visual_ui_review`, NIE dla Developera)

- [ ] `#proof` czytelny w Dark i Light, oś czasu poprawnie łamie się na mobile (≤ 640 px).
- [ ] Karta Deterministic Code Test Gate: kolory gałęzi `FAIL`/`PASS` rozróżnialne nie tylko kolorem (etykieta tekstowa).
- [ ] `.multi-llm-grid` z 5 kartami nie zostawia pustej komórki na desktopie.
- [ ] Blok AI Telemetry Analyst nie przytłacza screenshotu telemetrii i nie wygląda na interaktywny czat.
