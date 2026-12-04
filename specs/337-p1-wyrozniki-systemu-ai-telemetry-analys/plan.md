# Plan: 337 — Wyróżniki systemu + Case Study „asyncode.ai built itself in 1 day”

## Stack i ograniczenia

- React 18 + TypeScript + Vite 5, testy Vitest + jsdom (`createRoot` + `act`), brak bibliotek UI/animacji — **żadnych nowych zależności**.
- Style: tokeny `src/styles/tokens.css`; `src/styles/sections.css` ma **5329 linii** (God-file CSS) → zgodnie z Filarem 8 **nie dopisujemy tam nowych bloków**. Nowe style trafiają do nowego pliku `src/styles/differentiators.css` (import w `src/main.tsx` po `hero-product.css`, wzorem FR #336). W `sections.css` dozwolone wyłącznie: usunięcie martwego `.showcase-credibility` oraz 1 drobna reguła dla 5. karty `.multi-llm-grid` (lokalna poprawka istniejącego bloku).
- `src/components/Pricing.tsx` ma **935 linii** (blisko progu). Zmiana jest wyłącznie danymi (2 wiersze + edycja 2 punktów kart) w istniejących tablicach `PRICING_PLANS` / `PRICING_COMPARISON_GROUPS` — bez nowej logiki/renderu, więc proporcjonalnie dopuszczalna; nie refaktoryzujemy pliku.
- Copy strony w EN; brak `h4–h6`, brak atrybutów `style` (testy globalne w `tests/landing-page-ui.test.tsx`).

## Drabinka reuse (Filar 2)

| Potrzeba | Decyzja |
|---|---|
| Blok AI Telemetry Analyst | Nowy mały komponent prezentacyjny `src/components/telemetry/TelemetryAnalyst.tsx` (dane + render), wpięty w `ProductVisuals.tsx` — utrzymuje `ProductVisuals` (161 l.) skupiony na dashboardzie. |
| Test Gate w `#review` | Rozszerzenie `ReviewAudit.tsx` o stałą `TEST_GATE_CHECKS` + `TEST_GATE_OUTCOMES` i kartę `.review-gate-card` (130 l. → ~190 l.). Bez nowego pliku — jedno użycie. |
| Test Gate w cost control | Dopisanie 5. elementu do istniejącego `COST_CONTROL_MECHANISMS` (render w `MultiLlmCostControl.tsx` bez zmian). |
| Constitutions w narracji | Dane `FACTORY_CONSTITUTION_PRINCIPLES` w `src/constants/howItWorks.tsx` (213 l.) + panel renderowany bezpośrednio w `HowItWorks.tsx` (40 l.) pod `HowStepper`/`HowStageList`. |
| Case study | Dane `src/constants/realProof.ts` (typowane, testowalne) + komponent `src/components/RealProof.tsx`; CTA z istniejącej stałej `PANEL_REGISTER_URL` (`src/constants/navigation.ts`); klasy `cta-btn`, `section-header`, `section-eyebrow`, `section-lead` reużyte. |
| Comparison | Edycja tablicy `COMPARISON_ROWS` w `Comparison.tsx` (render bez zmian). |
| Ikony | Istniejący `src/components/icons/StrokeIcon.tsx` (check / x w gałęziach PASS/FAIL). |

## Projekt zmian

### 1. AI Telemetry Analyst (US1)

`src/components/telemetry/TelemetryAnalyst.tsx`:

```ts
interface AnalystFeature { readonly id: string; readonly title: string; readonly description: ReactNode }
export const TELEMETRY_ANALYST_FEATURES: readonly AnalystFeature[] // 4 pozycje ze spec 1.3 (kolejność: zero-hallucinations, post-checkpoint-insights, saved-threads, recommendation-to-fr)
export default function TelemetryAnalyst(): JSX.Element
```

Struktura DOM:
```
article.telemetry-analyst[aria-labelledby="telemetry-analyst-heading"]
  header.telemetry-analyst-header
    span.plan-tag "Team+"
    h3#telemetry-analyst-heading "AI Telemetry Analyst"
    p.telemetry-analyst-lead
  div.telemetry-analyst-body
    div.telemetry-analyst-exchange[aria-label="Example AI Telemetry Analyst exchange"]
      p.analyst-msg.is-question  (label "You" + pytanie)
      p.analyst-msg.is-answer    (label "Analyst" + odpowiedź z <code>exact</code>, <code>n</code>, "median vs. mean", span.analyst-evidence "FR evidence ↗")
    ul.telemetry-analyst-features[aria-label="AI Telemetry Analyst capabilities"] > li > strong + p
```
Odpowiedź analityka — tekst bez liczb, np.: „Based on `exact` step telemetry (sample size `n` shown per role), P95 grew on the Reviewer stage; median stays flat while mean is skewed by two outliers. Open the FR evidence to inspect them.” — 0 liczb (test: regex `/\d/` w `.is-answer` poza `P95` → zezwolić wyłącznie na `P95`).

Wpięcie w `ProductVisuals.tsx`: po `article.telemetry-checkpoints` (logiczne następstwo Time Points → Post-Checkpoint Insights). Usunąć `p.showcase-credibility`.

`Pricing.tsx`: punkt w karcie Team (po punkcie „Full Agent Telemetry & Config Checkpoints…”), wiersz `ai-telemetry-analyst` w grupie `telemetry` po `time-points`.

### 2. Deterministic Code Test Gate (US2)

`ReviewAudit.tsx`:
```ts
const TEST_GATE_CHECKS = ['typecheck', 'i18n:check', 'Vitest', 'PHPUnit', 'go test', 'pytest'] as const;
interface GateOutcome { readonly id: 'fail' | 'pass'; readonly verdict: 'FAIL' | 'PASS'; readonly title: string; readonly description: ReactNode }
const TEST_GATE_OUTCOMES: readonly GateOutcome[]
```
DOM (przed `.review-grid`):
```
div.review-card.review-gate-card
  h3.review-subhead "Deterministic Code Test Gate"
  p.review-gate-desc
  ul.review-gate-checks[aria-label="Deterministic checks run before review"] > li.review-gate-check > code
  ul.review-gate-outcomes[aria-label="Test gate outcomes"]
    li.review-gate-outcome.is-fail  > span.review-gate-verdict <code>FAIL</code> + StrokeIcon(x) + strong "Short-circuit" + p
    li.review-gate-outcome.is-pass  > span.review-gate-verdict <code>PASS</code> + StrokeIcon(check) + strong "Read-Only Reviewer" + p
```
Lead sekcji: dopisać „Deterministic build & test checks,” na początek zdania (H2/eyebrow bez zmian).

`costControl.tsx` — 5. pozycja `COST_CONTROL_MECHANISMS`:
- label `DETERMINISTIC TEST GATE`, title `Zero Reviewer Tokens on Broken Builds`,
- description (ReactNode): „Before any LLM review, `typecheck` and your stack's test suites run in an isolated worktree. A `FAIL` short-circuits straight back to the Developer; only a `PASS` — with its proof — reaches the cross-model Reviewer.”

`sections.css` (lokalnie przy `.multi-llm-grid`, ~l. 1158): `.multi-llm-card:last-child:nth-child(odd) { grid-column: 1 / -1; }` — w media 1-kolumnowym (~l. 4385) reguła jest neutralna.

`Pricing.tsx`: wiersz `test-gate` w grupie `verification` po `cross-model-review`; Starter punkt cross-model review → `Deterministic Code Test Gate + Cross-Model Code Review with automated fix loops & 2-iteration cap`.

### 3. Factory Constitutions (US3)

`src/constants/howItWorks.tsx`:
```ts
export interface ConstitutionPrinciple { readonly id: string; readonly label: string; readonly isCode?: boolean }
export const FACTORY_CONSTITUTION_PRINCIPLES: readonly ConstitutionPrinciple[] // 6 pozycji ze spec 3.2
```
`HowItWorks.tsx` — po `{layoutMode === 'tabs' ? … }`:
```
article.how-constitutions[aria-labelledby="how-constitutions-heading"]
  h3#how-constitutions-heading
  p.how-constitutions-lead
  ul.how-constitutions-principles[aria-label="Built-in engineering principles"] > li.how-constitutions-chip (code dla isCode)
  p.how-constitutions-plan > span.plan-tag "Team+" + tekst ze spec 3.3
```

### 4. Real Proof (US4)

`src/constants/realProof.ts`:
```ts
export interface ProofStat { readonly id: string; readonly value: string; readonly label: string }
export interface ProofTimelineEntry {
  readonly pr: string;            // '#242'
  readonly title: string;
  readonly subtasks: number;
  readonly durationMin: number;
  readonly costUsd: string;       // '$10.49' — string, by uniknąć formatowania zmiennoprzecinkowego
  readonly kvCachePct?: string;   // '79.1%' — opcjonalne; brak = nie renderować
}
export const PROOF_STATS: readonly ProofStat[]            // 8 / 68 / 177
export const PROOF_TIMELINE: readonly ProofTimelineEntry[] // 5 wpisów ze spec 4.4
export const PROOF_TYPICAL_ITERATION_COST = '$3.41–$6.89';
export const PROOF_TYPICAL_ITERATION_TIME = '24–33 minutes';
export const PROOF_TOTAL_COST = '$105';
export const PROOF_POLISH_ROUNDS = 7;
```
Plik `.ts` (bez JSX). Dane jako stringi = dosłowna zgodność z FR.

`src/components/RealProof.tsx` — `section#proof.section-proof.section-pad.section-fade[aria-labelledby="proof-heading"]`:
```
div.container
  header.section-header (eyebrow "REAL PROOF", h2#proof-heading, p.section-lead)
  ul.proof-stats[aria-label="Build statistics"] > li.proof-stat > strong.proof-stat-value + span.proof-stat-label
  ol.proof-timeline[aria-label="Selected pull requests"] > li.proof-entry
     span.proof-entry-pr (code "#242") · h3.proof-entry-title · dl.proof-entry-metrics (Subtasks / Time / API cost / KV-Cache — ostatnie tylko gdy kvCachePct)
  p.proof-summary (strong dla kwot)
  div.proof-cta > a.cta-btn[href=PANEL_REGISTER_URL] "Start building your first PR →"
```
`App.tsx`: import i `<RealProof />` między `<ProductVisuals />` a `<LiveAgentStream />`. `section-fade` automatycznie objęte istniejącym observerem (querySelectorAll `.section-fade`).

### 5. Comparison (US5)

`COMPARISON_ROWS`: zastąpić wiersz cross-model review (pozycja 3) wierszem z spec 5.1; dopisać spec 5.2 po „Cost optimization …”; spec 5.3 po nim, przed „Built for POs…”. Łącznie 9 wierszy.

### 6. Style — `src/styles/differentiators.css` (nowy)

Bloki: `.telemetry-analyst*` + `.analyst-msg*`, `.review-gate-*`, `.how-constitutions*`, `.plan-tag`, `.section-proof` + `.proof-*`. Wymogi:
- wyłącznie tokeny (`--color-*`, `--space-*`, `--text-*`, `--radius-*`) — działa w Dark i Light bez osobnych reguł; tam gdzie potrzebny akcent FAIL/PASS użyć istniejących tokenów statusowych z `tokens.css` (jeśli brak — `--color-accent` + etykieta tekstowa, bez nowych kolorów hard-coded),
- grid: `.proof-timeline` 1 kol. mobile → `repeat(auto-fit, minmax(14rem, 1fr))` od 768 px; `.telemetry-analyst-body` 2 kol. od 1024 px; `.review-gate-outcomes` 2 kol. od 768 px,
- brak animacji (tylko `transition` kolorów zgodnie z `--transition-mid`); w `@media (prefers-reduced-motion: reduce)` wyłączyć transitions nowych elementów.
Import w `src/main.tsx` po `./styles/hero-product.css`.

## Blast radius i regresja (Filar 4)

| Zmieniany plik | Konsumenci / testy do aktualizacji |
|---|---|
| `src/constants/costControl.tsx` (używany przez 10) | Zmiana addytywna tablicy; `tests/multi-llm-cost-control.test.tsx` (lista labeli → 5). Pozostali konsumenci używają innych eksportów. |
| `src/components/Pricing.tsx` | `tests/sales-sections.test.tsx` (`groupRowCounts` → `[4, 6, 4, 4, 7, 6, 7]`, `featureRows` → 38, `rowMap` nowe wiersze, punkt Starter), `tests/landing-page-ui.test.tsx` (oczekiwane `points` kart Starter/Team ~l. 660–710), `tests/pricing-glow.test.tsx` (tylko sprawdzić — nie odwołuje się do treści). |
| `src/components/ProductVisuals.tsx` | `tests/sales-sections.test.tsx` `#telemetry` (usunięcie asercji `showcase-credibility`, nowy blok analyst), `tests/landing-page-ui.test.tsx` ~l. 453. |
| `src/components/ReviewAudit.tsx` | `tests/sales-sections.test.tsx` `#review` (pętla 4 kroków musi zostać; nowa karta gate). |
| `src/components/Comparison.tsx` | `tests/landing-page-ui.test.tsx` ~l. 480–550 (`expectedRows`, 7 → 9). |
| `src/components/HowItWorks.tsx` | `tests/how-it-works.test.tsx` (nagłówek/stepper — sprawdzić, że selektory nie łapią nowego `h3`/listy). |
| `src/App.tsx` | `tests/landing-page-ui.test.tsx` (kolejność/liczba sekcji, jeśli asertowana), `tests/topbar-navigation.test.tsx` (NAV bez zmian; `useActiveSection` ignoruje `#proof`). |
| `src/styles/sections.css` | testy CSS czytające plik — usunięcie `.showcase-credibility` sprawdzić grepem w `tests/`. |

## Testy

- Rozszerzyć `tests/sales-sections.test.tsx` o bloki: `#telemetry` analyst (nagłówek, 4 features, brak cyfr w odpowiedzi poza `P95`, `Team+`), `#review` gate (6 checków w kolejności, 2 outcomes FAIL/PASS, „different model family”), `#how` constitutions (6 zasad, `Team+`), oraz nowy `describe('#proof')` w nowym pliku `tests/real-proof.test.tsx`: stałe `PROOF_TIMELINE` (deep-equal z tabelą spec 4.4), render (3 staty, 5 wpisów, brak KV-Cache dla #250/#251, summary z `$3.41–$6.89` i `$105`, CTA href/tekst), pozycja sekcji w `App` (po `#telemetry`, przed `#live-stream`), import `differentiators.css` w `src/main.tsx`.
- Bramki: `npm test`, `npm run typecheck`, `npm run build`.
