# Plan — Przebudowa sekcji procesu SDLC, Code Health, kosztów, dowodów i porównania

Źródła: `spec.md` (FR-001…FR-013, copy §6, inwarianty §7), `docs/landing-page-brief.md` (pętla dostarczania, P1–P5, Factual Guardrails).

## 1. Analiza Code Graph

| Moduł | Rola | Konsumenci / testy |
|---|---|---|
| `src/constants/howItWorks.tsx` (HUB, 8 konsumentów, 404 linie) | `HOW_STAGES`, `HOW_PILLARS`, `FACTORY_CONSTITUTION_PRINCIPLES` | `HowItWorks.tsx`, `how-it-works/*` (`ArtifactMock`, `ArtifactPanel`, `HowStageList`, `HowStepper`, `StageContract`, `RoleChips`); `tests/how-it-works.test.tsx`, `tests/how-stepper.test.tsx`, `tests/landing-page-ui.test.tsx` |
| `src/components/QualityGate.tsx` (≈330 linii) | `#quality` | `tests/sales-sections.test.tsx`, `tests/scroll-parallax.test.tsx`, `tests/page-architecture.test.tsx` |
| `src/constants/costControl.tsx` (8 konsumentów) → `CODE_GRAPH_POINTS` | tylko `cost-control/ModeSelectionCard.tsx` | brak asercji na treść |
| `src/components/ProductVisuals.tsx`, `RealProof.tsx`, `Comparison.tsx`, `FinalCta.tsx` | sekcje 8–12 | `tests/sales-sections.test.tsx`, `tests/real-proof.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx` |
| `docs/landing-page-brief.md` | kanoniczny brief | `tests/page-architecture.test.tsx` (ID sekcji + tabela nav) |

**Blast radius:**
- `howItWorks.tsx`: zmiany są addytywne (`HOW_SDLC_LOOP`, nowy typ `HowLoopStep`) plus podmiana treści `HOW_PILLARS`, z rozszerzeniem unii `HowPillar['id']`. `HOW_STAGES` i typy artefaktów pozostają bez zmian, więc komponenty `how-it-works/*` nie wymagają zmian. Testy pobierają tytuły filarów z `HOW_PILLARS`, dlatego aktualizacja obejmuje tylko asercje eyebrow i H2.
- `costControl.tsx`: zmiana dotyczy wyłącznie danych `CODE_GRAPH_POINTS`. Typy i funkcje tieru zostają bez zmian, a jedynym konsumentem jest `ModeSelectionCard`.
- Plik 404 linii, poniżej progu 800, więc filar 8 nie wymaga wydzielenia. Code Health trafia jednak do osobnego pliku, bo stanowi samodzielną odpowiedzialność, której nie należy dopisywać do `QualityGate.tsx` ani do huba.

## 2. Drabinka reuse

1. Każda zmiana wynika z FR-001…FR-013.
2. **Reuse**:
   - wzorzec `article` + chipów z `how-constitutions` i `review-card`,
   - `StrokeIcon` (ikony check),
   - istniejące tokeny CSS,
   - wzorzec stałych `*_ITEMS` (jak `STREAM_FEATURE_POINTS`).

   Pętla SDLC trafia do `howItWorks.tsx` obok `HOW_STAGES`, bo to ta sama domena. Code Health dostaje własny plik stałych, bo jest to nowa domena treści.
3. Natywny HTML: `<ol>` dla pętli, `<a href="#telemetry">` jako link kotwicowy. Bez JS i bez nowych hooków.
4. Bez nowych zależności.
5. Nowe pliki ograniczone do minimum: `src/constants/codeHealth.ts` i `src/components/quality/CodeHealthPanel.tsx`. Panel jest wydzielony, żeby `QualityGate.tsx` nie urósł o kolejną odpowiedzialność, a test komponentowy był izolowany. Katalog `src/components/quality/` jest nowy i zachowuje konwencję podkatalogów per sekcja (`how-it-works/`, `cost-control/`, `telemetry/`).

## 3. Projekt techniczny

### 3.1 `#how` (FR-001…FR-003)
```ts
// src/constants/howItWorks.tsx
export type HowLoopStepId = 'intake' | 'spec' | 'implementation' | 'quality-gate' | 'preview' | 'merge' | 'maintenance';
export interface HowLoopStep { readonly id: HowLoopStepId; readonly label: string; readonly description: ReactNode; }
export const HOW_SDLC_LOOP: readonly HowLoopStep[] = [...7 pozycji z spec §6];
export interface HowPillar { readonly id: 'parallel-delivery' | 'multi-project' | 'closed-loop'; ... }
```
W opisach `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md`, `git worktree`, `*.asyncode.dev` i `depends_on` są owinięte w `<code>`. Test `landing-page-ui` wymaga tokenów `spec.md`, `ui-spec.md`, `tasks.md`, `git worktree`, `*.asyncode.dev` i `APPROVED` w `#how`. Wszystkie pozostają dostępne z `HOW_STAGES`.

`HowItWorks.tsx`:
- zmiana eyebrow, H2 i leadu,
- po `ul.how-pillars`, a przed stepperem lub listą: `<ol className="how-loop" aria-label="Closed-loop SDLC">`, gdzie każde `li.how-loop-step` ma atrybut `data-step={id}` i zawiera `span.how-loop-num` (`01`…`07`, `aria-hidden`), `strong.how-loop-label` oraz `span.how-loop-desc`,
- ostatnie `li` ma `data-loops-back="true"` i ikonę powrotu `StrokeIcon` (`aria-hidden`).

Elementy listy nie są nagłówkami, więc globalny licznik h4 = 8 pozostaje nienaruszony.

CSS (`src/styles/sections-flow.css`, sekcja „HOW LOOP”):
- `.how-loop` jako grid z `repeat(auto-fit, minmax(…))`, na mobile 1 kolumna, od 1024 px 7 kolumn albo `auto-fit`,
- cienkie obramowania `var(--color-border)`, tło `var(--color-bg-card)`, numer w `var(--font-mono)`,
- `[data-loops-back='true']` z przerywanym obramowaniem jako wizualny sygnał pętli,
- `overflow-wrap: anywhere`, `min-width: 0`.

### 3.2 Code Health (FR-004, FR-005)
```ts
// src/constants/codeHealth.ts
export interface CodeHealthItem {
  readonly id: 'code-graph' | 'code-wiki' | 'constitutions' | 'run-evidence';
  readonly title: string;
  readonly description: string;
  readonly link?: { readonly href: '#telemetry'; readonly label: string };
}
export const CODE_HEALTH_HEADING = '...'; export const CODE_HEALTH_LEAD = '...';
export const CODE_HEALTH_ITEMS: readonly CodeHealthItem[] = [...]; // spec §6
```
`CodeHealthPanel.tsx`:
```
<article className="code-health" aria-labelledby="code-health-heading">
  <h3 id="code-health-heading" className="code-health-title">
  <p className="code-health-lead">
  <ul className="code-health-list"> li.code-health-item[data-item=id] > span.code-health-icon(StrokeIcon check, aria-hidden) + div > strong.code-health-item-title + p.code-health-item-desc [+ a.code-health-link]
```
`QualityGate.tsx`:
- import panelu i render po `div.quality-layout` wewnątrz `.container`,
- zmiana eyebrow na `QUALITY GATE & CODE HEALTH` i leadu.

Style `.code-health*` trafiają do `sections-flow.css`, gdzie są już style `.quality-layout`. Wzorują się na `.how-constitutions`: karta, grid 1 kolumna, od 768 px 2 kolumny, a link podkreślony z widocznym `:focus-visible`.

ID `code-health-heading` musi być unikalne. Test `page-architecture` sprawdza unikalność ID, a link `#telemetry` wskazuje istniejącą sekcję.

### 3.3 Koszt, telemetria, proof, porównanie, CTA (FR-006…FR-010)
Zmiany wyłącznie treściowe (copy ze spec §6):
- `costControl.tsx` (`CODE_GRAPH_POINTS`): 2 punkty,
- `ModeSelectionCard.tsx`: subhead `Scope signals`, element `h4` zostaje,
- `AdaptiveCostEngine.tsx`: lead. Bez nowych procentów, bo whitelist w `landing-page-ui` jest restrykcyjny,
- `ProductVisuals.tsx`: lead,
- `RealProof.tsx`: `.proof-credibility`,
- `Comparison.tsx`: lead, nowy pierwszy wiersz i przemianowany wiersz Code Wiki. Tokeny `<code>` (`spec.md`, `plan.md`, `tasks.md`, `awaiting_user_input`, `ui-spec.md`, `*.asyncode.dev`) zostają w niezmienionych wierszach,
- `FinalCta.tsx`: H2 i lead.

`Pricing` pozostaje bez zmian (FR-011).

### 3.4 Brief (FR-012)
`docs/landing-page-brief.md`:
- §4.5: dopisać pętlę 7 etapów i 3 nowe filary,
- §4.6: blok Code Health i nowy eyebrow,
- §4.10: wiersz Closed-loop SDLC,
- §4.12: nowe H2.

Tabele nav i ID sekcji pozostają bez zmian, bo pilnuje ich `tests/page-architecture.test.tsx`.

## 4. Testy

Aktualizacje istniejących asercji:
- `tests/landing-page-ui.test.tsx`:
  - lista H2: `#how` i `#contact`,
  - wiersze porównania: 13, nowy pierwszy wiersz i przemianowany wiersz Code Wiki,
  - lead porównania,
  - licznik h4 = 8 zostaje bez zmian i jest pilnowany,
- `tests/how-it-works.test.tsx`: eyebrow `CLOSED-LOOP SDLC` i nowe H2,
- `tests/sales-sections.test.tsx`: eyebrow `#quality` `QUALITY GATE & CODE HEALTH`; fakty `#proof` bez zmian,
- `tests/real-proof.test.tsx`: bez zmian; credibility nadal zawiera `Asyncode builds Asyncode.`.

Nowe asercje:
- `tests/how-it-works.test.tsx`:
  - `HOW_SDLC_LOOP` ma 7 id w kolejności briefu,
  - `ol.how-loop` renderuje 7 `li` przed stepperem lub listą (desktop i mobile),
  - ostatni element ma `data-loops-back="true"`,
  - filary `parallel-delivery`, `multi-project`, `closed-loop`.
- Nowy plik `tests/code-health.test.tsx`:
  - stałe (4 id, brak fraz zakazanych),
  - render `CodeHealthPanel` (H3, 4 `li`, `strong` zamiast h4, link `#telemetry`, ikony `aria-hidden`, brak `[style]`),
  - `QualityGate` zawiera `article.code-health` po `.quality-layout`,
  - **strażnik narracji** na `<App />`:
    - H2 w `main` są unikalne,
    - `multiple remotes from one place` (case-insensitive) występuje tylko w `#hero` i `#vscode`,
    - sekcje `#how`…`#contact` nie zawierają `debt scan`, `scheduled refactor`, `guaranteed` ani `conflict-free`,
    - `#comparison` zawiera `Closed-loop SDLC`.

Bramki: `npm run typecheck`, `npm test`, `npm run build`. Repo nie ma skryptu `lint`.

## 5. Ryzyka

- Kruche asercje dokładnego copy w testach. Mitygacja: aktualizacja w tym samym zadaniu co zmiana copy.
- Whitelist procentów w `#cost-control`. Mitygacja: nowe copy bez liczb.
- Duplikaty ID lub martwe kotwice. Mitygacja: istniejący test `page-architecture` plus link wyłącznie do `#telemetry`.

## Role Complexity
- Architect: 4/10. Głównie praca nad narracją i deduplikacją haseł na wielu sekcjach, przy niewielkiej architekturze (2 nowe pliki).
- Designer: 5/10. Nowa wizualizacja pętli 7 etapów i karta Code Health w istniejącym języku wizualnym, z RWD na 375 px.
- Reviewer: 4/10. Wiele kruchych testów copy, weryfikacja braku zmyślonych metryk i obietnic.
- Developer: 4/10. Zmiany treściowe plus prosty komponent prezentacyjny i aktualizacja testów.
