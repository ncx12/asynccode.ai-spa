# Feature Specification: P2 — Odchudzenie architektury strony (13 → 9 bloków), czystszy Topbar i blok „Start in 2 minutes”

**Feature Branch**: `338-p2-odchudzenie-architektury-strony-13-9`
**Status**: Ready for implementation
**Input**: Feature Request #338 (P2: architektura informacji, rytm przewijania, nawigacja `asyncode.ai`)

## Cel biznesowy

Strona ma dziś 13 sekcji, z których kilka opisuje te same rzeczy dwukrotnie (3 tryby SpecKit w `#speckit` i ponownie w `#multi-llm`; pipeline w `#capabilities` i ponownie w `#how`; review w `#review` i ponownie jako log w `#live-stream`). Celem jest 9 ostrych, niepowtarzających się bloków, prostsza nawigacja (5 pozycji zrozumiałych dla nie-inżyniera) i mikro-onboarding „Start in 2 minutes”, który wzmacnia komunikat „siądź i twórz oprogramowanie od zaraz”. Zero utraty merytorycznych wyróżników z P0/P1.

## Stan wyjściowy (z Code Graph / repozytorium)

`src/App.tsx` → `<main>` renderuje 13 sekcji: `hero`, `shift`, `capabilities` (`USP.tsx` + `audit-pipeline/*`), `how` (`HowItWorks.tsx` + `how-it-works/*`), `speckit` (`TieredSpecKit.tsx`), `multi-llm` (`MultiLlmCostControl.tsx` + `cost-control/*`), `review` (`ReviewAudit.tsx`), `telemetry` (`ProductVisuals.tsx`), `live-stream` (`LiveAgentStream.tsx`), `comparison`, `use-cases` (`UseCases.tsx`), `pricing`, `contact` (`FinalCta.tsx`).
`src/constants/navigation.ts` → `NAV_LINKS` ma 7 pozycji; Topbar (`App.tsx`) i stopka (`Footer.tsx`) renderują je 1:1; `useActiveSection` obserwuje `NAV_LINKS.map(href.slice(1))`.

Elementy z P1 nieobecne w tej gałęzi: „Deterministic Code Test Gate”, „AI Telemetry Analyst”, sekcja dowodowa „Asyncode built asyncode.ai in 1 day / 8 PRs in 1 day”. Ten feature je **dostarcza w docelowym miejscu nowej architektury** (patrz Założenia).

## Kanoniczna architektura (9 bloków)

| # | Blok | DOM (`main > section`) | Komponent |
|---|------|------------------------|-----------|
| 1 | Hero | `#hero` | `Hero.tsx` (bez zmian) |
| 2 | The Shift | `#shift` | `TheShift.tsx` (bez zmian) |
| 3 | How It Works — 0-to-PR w 4 krokach | `#how` | `HowItWorks.tsx` (scalone USP) |
| 4 | Quality Gate & Live Control | `#quality` | `QualityGate.tsx` (scalone ReviewAudit + LiveAgentStream) |
| 5 | Adaptive Cost Engine | `#cost-control` | `AdaptiveCostEngine.tsx` (scalone TieredSpecKit + MultiLlmCostControl) |
| 6 | Controlled Telemetry, Time Points & AI Telemetry Analyst | `#telemetry` | `ProductVisuals.tsx` |
| 7 | Real Proof | `#proof` | `RealProof.tsx` (nowy) |
| 8 | Comparison + Who It's For | `#comparison` | `Comparison.tsx` (wchłania UseCases) |
| 9 | Pricing + Start in 2 minutes + Final CTA + Footer | `#pricing`, `#contact` + `footer` | `Pricing.tsx` (bez zmian), `FinalCta.tsx` (z paskiem Start), `Footer.tsx` |

Kolejność `main > section` id: `['hero','shift','how','quality','cost-control','telemetry','proof','comparison','pricing','contact']` (blok 9 = dwa landmarki `section`: cennik oraz CTA z kotwicą `#contact`, wymaganą przez CTA „Book a live demo”).

## User Stories

### US1 — Strona bez powtórzeń (P2)
Jako odwiedzający chcę przewinąć stronę i każdą rzecz zobaczyć raz, w jednym ostrym bloku, aby szybko zrozumieć produkt.

**Acceptance scenarios**
1. **How It Works (`#how`)** — eyebrow `0-TO-PR WORKFLOW`, H2 `From plain-language ticket to a previewed, reviewed PR in four steps.`, lead wspomina `Architect → Designer → Developer → Reviewer` oraz wbudowane **Factory Constitutions**. Każdy z 4 etapów (`HOW_STAGES`) — zarówno w układzie `tabs` (`HowStepper`, panel aktywnego etapu), jak i `list` (`HowStageList`) — renderuje blok kontraktu etapu `.how-contract` (lista `dl`) z trzema pozycjami: `You` (co robisz Ty), `Factory` (co robi fabryka), `Artifacts` (artefakty w `<code>`). Treść:
   - 01 Connect Repo & Delegate — You: „Describe the ticket in plain language, attach a screenshot, and set model & budget guardrails.” · Factory: „AI Intake clarifies scope, flags gaps, and scores complexity 1–10.” · Artifacts: `scoped ticket`.
   - 02 Architecture, Spec & UI Contract — You: „Read and accept the plan before any code exists.” · Factory: „The Architect reads your Code Graph and applies built-in Factory Constitutions (SOLID, DRY, zero placeholders); the Designer writes the UI contract.” · Artifacts: `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md`.
   - 03 Parallel Implementation — You: „Optional: watch the live stream or steer an agent mid-flight.” · Factory: „Developers run subtasks in parallel `git worktree` sandboxes; typecheck and tests must pass.” · Artifacts: `git worktree`, `tested commits`.
   - 04 Visual Audit, Review & Merge — You: „Open the preview and merge with one click.” · Factory: „Visual UI audit plus cross-model review with automated fix loops.” · Artifacts: `APPROVED`, `*.asyncode.dev`, `per-step cost log`.
   Sekcja `#capabilities`, komponent `USP`, `AuditRail`/`AuditStep`/`AuditArtifactChip` i `AUDIT_PIPELINE_STEPS` nie istnieją.
2. **Quality Gate & Live Control (`#quality`)** — eyebrow `QUALITY GATE & LIVE CONTROL`, H2 `Deterministic tests first. A second model next. You stay in control throughout.` Układ dwukolumnowy od 1024 px (lewa: bramka, prawa: stream), poniżej jedna kolumna (bramka nad streamem):
   - Lewa część: uporządkowana lista `ol.quality-gate` z 3 krokami w tej kolejności i z H3: `Deterministic Code Test Gate` (opis: „Typecheck, linters, and unit & integration tests must exit green before any model reviews the diff—no LLM opinion can override a failing test.”), `Cross-Model Review` (dotychczasowe 4 kroki pętli self-healing z `awaiting_user_input` + werdykt „Cross-Model Verdict”), `Visual UI Audit & Multi-DB Previews` (4 checki: Layout, Responsiveness, Light / Dark themes, Console errors; chipy MySQL, PostgreSQL, SQLite, MongoDB; `*.asyncode.dev`).
   - Prawa część: H3 `Live Agent Stream & Mid-Flight Steering`, 3 punkty (Real-time stream, Contact a running agent, Q&A checkpoints z `awaiting_user_input`) i ilustracyjne okno logu (5–6 wpisów, linia `You → Developer: reuse the existing validator`, podpis `Illustrative stream`, bez kontrolek interaktywnych).
   Sekcje `#review` i `#live-stream` nie istnieją.
3. **Adaptive Cost Engine (`#cost-control`)** — eyebrow `ADAPTIVE COST ENGINE`, H2 `One complexity slider sizes the process, the models, and the spend.` Zachowany interaktywny plane (`.cost-plane`): Intake AI Assistant, suwak `1–10` (`input[type=range]`), 3 tryby (`Fast-Track · 1–4 files`, `Spec Lite · 2–8 files`, `Full Spec · 9+ files`) z artefaktami, podsumowaniami i przykładami zakresu (`scopeExamples`), routing ról, miernik KV-Cache (78–94%), `full-agents-report.md`, zakres modeli, 4 mechanizmy kosztowe. Nowa karta `How the mode is chosen` w kolumnie intake pod suwakiem: 3 reguły (`Auto classifier`, `Step 0 Escape Hatch`, `Manual override`) + podsekcja `Code Graph & blast radius` (3 punkty). 3 tryby opisane są **tylko raz** na stronie (brak `.speckit-card`, brak sekcji `#speckit` i `#multi-llm`).
4. **Telemetry (`#telemetry`)** — bez zmian treści P0 (zrzut, 6 metryk, breakdowny, 2 callouty, karta `Config Checkpoints (Time Points)` bez „Roadmap”) + nowa karta `article.telemetry-analyst` z H3 `AI Telemetry Analyst` i opisem „Ask plain-language questions about cost, latency, and review loops—the analyst answers from your own telemetry and Time Points and points to the config change that moved the numbers.” Akapit `Asyncode builds Asyncode.` przeniesiony do `#proof` (nie występuje w `#telemetry`).
5. **Real Proof (`#proof`)** — eyebrow `REAL PROOF`, H2 `Asyncode built asyncode.ai in 1 day.`, wyróżniona statystyka `8 PRs in 1 day`, lista 3 faktów: „Every PR went through spec → deterministic tests → cross-model review → `*.asyncode.dev` preview.”, „Hero, pricing, legal pages, and this page’s layout were all shipped as reviewed tickets.”, „The same pipeline runs daily on production Next.js/TypeScript and Laravel/PHP repositories—not toy demos.”; akapit `Asyncode builds Asyncode.` Brak zmyślonych logotypów, cytatów ani innych liczb.
6. **Comparison + Who It's For (`#comparison`)** — tabela bez zmian + pod nią blok `.use-cases` (`role="group"`, `aria-labelledby`) z eyebrow `WHO IT'S FOR`, H3 `Designed for teams shipping across real production backlogs.` i 3 kartami ICP (tytuły w H4, treść z dotychczasowego `USE_CASE_CARDS`). Sekcja `#use-cases` nie istnieje.
7. Brak martwego kodu: usunięte pliki `src/components/USP.tsx`, `src/components/audit-pipeline/*`, `src/constants/auditPipeline.tsx`, `src/components/TieredSpecKit.tsx`, `src/components/ReviewAudit.tsx`, `src/components/LiveAgentStream.tsx`, `src/components/MultiLlmCostControl.tsx`, `src/components/UseCases.tsx`, `tests/audit-pipeline.test.tsx`; stała `AUDIT_GRID_SCROLL_PARALLAX_PX` usunięta; reguły CSS wyłącznie dla usuniętego markup'u (`.section-audit`, `.audit-grid-backdrop`, `.audit-rail*`, `.audit-step*`, `.audit-artifact*`, `.section-speckit`, `.speckit-*`, `.section-review`, `.section-live-stream`, `.section-multi-llm`, `.section-use-cases`, `.use-cases-header`) usunięte z `src/styles/sections.css` (reguły nadal używane — np. `.audit-checklist*`, `.review-*`, `.stream-*`, `.cost-*`, `.multi-llm-grid/card*`, `.use-case-*` — zostają).

### US2 — Prosta nawigacja (P2)
Jako odbiorca nietechniczny chcę 5 zrozumiałych pozycji menu, które zawsze trafiają w istniejącą sekcję i podświetlają się podczas przewijania.

**Acceptance scenarios**
1. `NAV_LINKS` (w tej kolejności): `How it works` → `#how`; `Quality & Cost` → `#quality`; `Telemetry & Proof` → `#telemetry`; `Comparison` → `#comparison`; `Pricing` → `#pricing`. Każda pozycja ma `sectionIds` (sekcje, dla których link jest aktywny): `['how']`, `['quality','cost-control']`, `['telemetry','proof']`, `['comparison']`, `['pricing']`.
2. Topbar (desktop i menu mobilne) oraz stopka renderują dokładnie 5 linków; po prawej Topbaru bez zmian: `ThemeToggle`, `Log in` → `https://panel.asyncode.ai/login`, primary `Start building` → `https://panel.asyncode.ai/register` (ta sama karta).
3. Scroll-spy obserwuje 7 sekcji (`how, quality, cost-control, telemetry, proof, comparison, pricing`); gdy przecina się `#cost-control`, aktywny (`.is-active`, `aria-current="location"`) jest `Quality & Cost`; gdy `#proof` — `Telemetry & Proof`; przy wielu przecięciach wygrywa sekcja wcześniejsza w dokumencie; zawsze maks. 1 aktywny link.
4. Każdy `a[href^="#"]` na stronie (Topbar, stopka, Hero, Pricing, Final CTA) wskazuje istniejące `id`; na `/terms` i `/privacy` linki stopki mają prefiks `/` (bez zmian w `Footer`).

### US3 — „Start in 2 minutes” (P2)
Jako zdecydowany odwiedzający chcę zobaczyć 3 kroki startu i od razu założyć workspace.

**Acceptance scenarios**
1. Sekcja `#contact` (`FinalCta`) zawiera przed panelem Final CTA poziomy pasek `.start-steps` (`role="group"`, `aria-labelledby` → H3 `Start in 2 minutes`) z listą `ol` 3 kroków: `01 · Connect GitHub, GitLab or local repo`, `02 · Pick BYOK (0% markup) or Managed AI (ready in 60s)`, `03 · Describe your first ticket & watch agents ship a previewed PR` (numer w osobnym `span`, separator `·` dekoracyjny) oraz przyciskiem `a.cta-btn` `Create your workspace →` (strzałka `aria-hidden`) → `https://panel.asyncode.ai/register` w tej samej karcie.
2. ≥ 1024 px: 3 kroki w jednym rzędzie + przycisk; < 1024 px: kroki pionowo, przycisk pełnej szerokości; brak poziomego scrolla od 320 px; kontrast AA w Dark i Light.
3. Panel Final CTA bez zmian (H2, `Start building now`, `Book a live demo` mailto).

### US4 — Regresja P0/P1 (P2)
1. Zachowane: Hero produktowy z `Start building now`, `Deterministic Code Test Gate`, `Config Checkpoints (Time Points)`, `AI Telemetry Analyst`, `8 PRs in 1 day`, Factory Constitutions (How It Works + Pricing), Pricing $49 / $149 / $399 / from $999 z `?plan=starter|team|agency`, linki `/terms` i `/privacy` w stopce.
2. Dokładnie 1 H1; H2 w kolejności: The Shift, How, Quality, Cost, Telemetry, Proof, Comparison, Pricing, Final CTA (9 H2); brak zduplikowanych `id`; zero atrybutów `style`.
3. `npm test`, `npm run typecheck`, `npm run build` — zielone.

## Wymagania funkcjonalne

- **FR-001**: Scalenie USP + HowItWorks w `#how` z kontraktem etapu You/Factory/Artifacts (US1.1).
- **FR-002**: Scalenie ReviewAudit + LiveAgentStream w `#quality` z Deterministic Code Test Gate (US1.2).
- **FR-003**: Scalenie TieredSpecKit + MultiLlmCostControl w `#cost-control` (US1.3).
- **FR-004**: AI Telemetry Analyst w `#telemetry` (US1.4).
- **FR-005**: Sekcja `#proof` (US1.5).
- **FR-006**: UseCases wchłonięte przez `#comparison` (US1.6).
- **FR-007**: Usunięcie martwego kodu, testów i CSS (US1.7).
- **FR-008**: 5-pozycyjna nawigacja z grupowym podświetlaniem (US2).
- **FR-009**: Pasek „Start in 2 minutes” w `#contact` (US3).
- **FR-010**: Kanoniczna kolejność bloków w `App.tsx` (tabela wyżej, US4.2).

## Wymagania niefunkcjonalne

- WCAG AA w obu motywach; hierarchia nagłówków H2 → H3 → H4 bez przeskoków; elementy dekoracyjne `aria-hidden`.
- `prefers-reduced-motion: reduce` — nowe bloki bez animacji/transition; `forced-colors` — czytelne obramowania.
- Brak nowych zależności npm i zapytań sieciowych; zmiany cen i treści Pricing poza zakresem.
- Nowe style w nowym pliku `src/styles/sections-flow.css` (`sections.css` ma > 5000 linii — tylko usuwanie martwych reguł).

## Założenia

- Ceny pozostają $49 / $149 / $399 / from $999 (kryteria akceptacji); wzmianka „9/49/99” w opisie bloku 9 traktowana jako pomyłka.
- Elementy P1 nieobecne w gałęzi są dostarczane tutaj w docelowym miejscu; jeśli P1 zostanie scalone wcześniej, Developer reużywa istniejących komponentów/treści zamiast je duplikować.
- „Dokładnie 9 sekcji” = 9 bloków; blok 9 to `section#pricing` + `section#contact` (kotwica `#contact` musi przetrwać) + `footer`.

## Poza zakresem

- Zmiany Hero, The Shift, Pricing (treść, ceny, tabela), stron prawnych, `docs/landing-page-brief.md`.
- Zmiana logiki `useActiveSection` (tylko inne wejście z App).

## Checklist ręcznego QA (dla człowieka — nie dla Developera)

- [ ] Przewinięcie całej strony w Dark i Light na 375 / 768 / 1440 px: brak powtórzeń, rytm 9 bloków, brak poziomego scrolla.
- [ ] Menu mobilne: 5 linków, zamknięcie po kliknięciu i `Escape`, focus wraca na przycisk.
- [ ] Podświetlenie `Quality & Cost` przy `#quality` i `#cost-control`, `Telemetry & Proof` przy `#telemetry` i `#proof`.
- [ ] Suwak 1–10 w Adaptive Cost Engine aktualizuje tryb, routing, KV-Cache i raport.
- [ ] `Create your workspace →` otwiera rejestrację w panelu.
- [ ] Copy `#proof` (8 PRs in 1 day) zatwierdzone przez właściciela produktu jako zgodne z faktami.
