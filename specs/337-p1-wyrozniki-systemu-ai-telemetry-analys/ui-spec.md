# UI Spec — 337 P1: Wyróżniki systemu (AI Telemetry Analyst, Deterministic Code Test Gate, Factory Constitutions) + Real Proof

**Branch**: `337-p1-wyrozniki-systemu-ai-telemetry-analys`
**Źródła**: `spec.md` (US1–US5, NFR-1..5), `plan.md` (§1–§6), `tasks.md` (T001–T007)
**Design System**: `src/styles/tokens.css` (dark domyślny, `:root[data-theme='light']`), wzorce z `src/styles/sections.css` (`.review-card`, `.telemetry-checkpoints`, `.telemetry-breakdown-chip`, `.db-chip`, `.pricing-badge`, `.cta-btn`, `.section-header/-eyebrow/-heading/-lead`, `.multi-llm-grid`), globalny `code` z `src/styles/globals.css`, ikony `src/components/icons/StrokeIcon.tsx` (stroke `1.5`, `currentColor`).
**Styl**: Simple & Modern (prompt nie narzuca innego kierunku) — monochromatyczna baza, jeden akcent `--color-accent-brand`, statusy `--color-accent-success` / `--color-accent-warning`, ramki `1px`, siatka 4/8 px, zero ozdobników.

> **Zasady nadrzędne (dotyczą każdej sekcji poniżej)**
> 1. **Zero nowych kolorów** — tylko tokeny. Nowe style wyłącznie w `src/styles/differentiators.css` (import w `src/main.tsx` po `hero-product.css`). W `src/styles/sections.css` tylko: usunięcie `.showcase-credibility` + 1 reguła 5. karty `.multi-llm-grid`.
> 2. **Zero atrybutów `style`, zero `h4–h6`** (testy globalne). Tytuły pozycji list = `strong`.
> 3. **Zero udawanej interaktywności** — nowe bloki są statyczną treścią. Jedyny nowy element interaktywny to CTA w `#proof`. Karty nie dostają `:hover` z podniesieniem/cieniem ani `cursor: pointer`.
> 4. **Zero zmyślonych danych** — liczby tylko z `spec.md` US4 (1:1); makieta analityka bez wartości liczbowych (wyjątek: nazwa metryki `P95`).
> 5. **Brak nowych animacji** — tylko istniejący `section-fade`; transitions kolorów owinięte w `@media (prefers-reduced-motion: no-preference)` (wzorzec z `sections.css` ~l. 5143).

---

## 0. Inwentarz tokenów

| Rola | Token | Dark | Light | Kontrast (tekst vs tło) |
| --- | --- | --- | --- | --- |
| Tło sekcji `#telemetry` | `--color-bg-soft` | `#09090b` | `#f8fafc` | — |
| Tło sekcji `#proof` / `#review` / `#how` | `--color-bg` | `#000` | `#fff` | — |
| Tło karty | `--color-bg-card` | `#18181b` | `#ffffff` | — |
| Tło wewnętrznego panelu (transkrypt, gałąź outcome, wiersz osi czasu) | `--color-bg-soft` | `#09090b` | `#f8fafc` | — |
| Tekst główny | `--color-fg` | `#fff` | `#0f172a` | AAA |
| Tekst drugorzędny (opisy) | `--color-fg-muted` | `#e4e4e7` | `#334155` | ≥ 10:1 |
| Etykiety mono (`dt`, „You/Analyst”) — min. 11 px, weight 600 | `--color-fg-subtle` | 78% muted | 78% muted | ≥ 4.5:1 (istniejące użycie w `.multi-llm-label`) |
| Ramka | `--color-border` | `#27272a` | `#e5e7eb` | dekoracyjna |
| Akcent (`.plan-tag`, węzły osi czasu, `FR evidence`) | `--color-accent-brand` / `-soft` | `#8ea2ff` | `#2f5bff` | 7.39:1 / 4.94:1 (bg-soft) |
| `PASS` (tekst, ikona, obwódka) | `--color-accent-success` | `#4ade80` | `#15803d` | 10.17:1 / 4.79:1 (bg-soft) |
| `FAIL` (tekst, ikona, obwódka) | `--color-accent-warning` | `#fbbf24` | `#b45309` | 10.61:1 / 4.80:1 (bg-soft) |
| Liczby/koszty | `--font-mono` + `font-variant-numeric: tabular-nums` | | | |
| Promienie | `--radius-lg` (karty) / `--radius-md` (panele wewn.) / `--radius-pill` (chipy, tagi) | | | |

**Decyzja `FAIL`**: projekt nie ma tokenu „danger”. `FAIL` używa `--color-accent-warning` (amber) — w tej narracji short-circuit to *ochrona budżetu*, nie katastrofa; nie dodajemy czerwieni hex. Rozróżnienie FAIL/PASS **nigdy tylko kolorem**: tekst `FAIL`/`PASS` + ikona (`x` / `check`) + tytuł gałęzi.

**Decyzja kontrastu w Light**: pigułki werdyktu `FAIL`/`PASS` i `.plan-tag` **nie** dostają tła `*-soft` pod tekstem statusowym w Light (tint obniża kontrast `#b45309` do ~4.5:1 na granicy AA). Pigułki: tło przezroczyste, `border: 1px solid currentColor`. `.plan-tag` może używać `--color-accent-brand-soft` (brand na soft ≥ 4.7:1 — wzorzec `.pricing-badge`).

---

## 1. Wspólny element: `.plan-tag` (T001)

Wizualnie = `.pricing-badge` (spójność z cennikiem), osobna klasa bo żyje poza `#pricing`.

```
span.plan-tag  "Team+"
```
- `display: inline-flex; align-self: flex-start; padding: var(--space-4) var(--space-8); border-radius: var(--radius-pill);`
- `background: var(--color-accent-brand-soft); color: var(--color-accent-brand);`
- `font: 600 var(--text-eyebrow)/1.2 var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap;`
- DOM-tekst pozostaje `Team+` (wizualnie „TEAM+”). Nie jest linkiem.

---

## 2. AI Telemetry Analyst — `#telemetry` (`src/components/telemetry/TelemetryAnalyst.tsx`, T002)

### 2.1 Położenie i hierarchia
Kolejność w `#telemetry`: screenshot → `.telemetry-grid` → breakdowns → `.showcase-callouts` → `article.telemetry-checkpoints` (Time Points) → **`article.telemetry-analyst`** (nowy, `margin-top: var(--space-24)`). Notka `p.showcase-credibility` **usunięta** (zastępuje ją `#proof`).

Analyst jest logicznym „następnikiem” Time Points (Before vs. After → Post-Checkpoint Insights). Nie może przytłoczyć screenshotu: brak dużego tła gradientowego, brak cienia `--shadow-visual`; ta sama „waga” co `.telemetry-checkpoints` + akcent wyłącznie przez `.plan-tag`.

### 2.2 Wireframe

```
Desktop ≥ 1024 px (container 1104 px)
┌──────────────────────────────────────────────────────────────────────────┐
│ [TEAM+]                                                                  │
│ AI Telemetry Analyst                                   (h3, --text-h3)   │
│ Understand your factory's performance in plain language (EN/PL) — ask…   │
│                                                        (max 68ch, muted) │
│ ┌─ EXAMPLE EXCHANGE ───────────────┐  ┌───────────────────────────────┐  │
│ │ YOU                              │  │ Zero hallucinations           │  │
│ │ Why did P95 grow after the last  │  │ Answers come only from…       │  │
│ │ Time Point?                      │  ├───────────────────────────────┤  │
│ │ ──────────────────────────────── │  │ Post-Checkpoint Insights      │  │
│ │ ANALYST                          │  │ Automatic Before vs. After…   │  │
│ │ Based on [exact] step telemetry  │  ├───────────────────────────────┤  │
│ │ (sample size [n] shown per role) │  │ Saved Analysis Threads        │  │
│ │ … median vs. mean …              │  ├───────────────────────────────┤  │
│ │ (FR evidence ↗)                  │  │ 1-Click Recommendation → FR   │  │
│ └──────────────────────────────────┘  └───────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
      .telemetry-analyst-body: grid 2 kol. minmax(0,1fr) minmax(0,1fr), gap 24

Mobile 390 px: wszystko w 1 kolumnie: header → transkrypt → lista 4 cech.
```

### 2.3 DOM i style

```
article.telemetry-analyst[aria-labelledby="telemetry-analyst-heading"]
  header.telemetry-analyst-header
    span.plan-tag "Team+"
    h3#telemetry-analyst-heading.telemetry-analyst-title "AI Telemetry Analyst"
    p.telemetry-analyst-lead
  div.telemetry-analyst-body
    div.telemetry-analyst-exchange[role="group"][aria-label="Example AI Telemetry Analyst exchange"]
      span.analyst-exchange-caption[aria-hidden="true"] "Example exchange"
      p.analyst-msg.is-question > span.analyst-msg-role "You" + tekst pytania
      p.analyst-msg.is-answer   > span.analyst-msg-role "Analyst" + odpowiedź
    ul.telemetry-analyst-features[aria-label="AI Telemetry Analyst capabilities"]
      li.telemetry-analyst-feature > strong + p
```

| Element | Styl |
| --- | --- |
| `article.telemetry-analyst` | jak `.telemetry-checkpoints`: `padding: var(--space-24)` (≥ 768: `var(--space-32)`), `border: 1px solid var(--color-border)`, `border-radius: var(--radius-lg)`, `background: var(--color-bg-card)`, `display: flex; flex-direction: column; gap: var(--space-24); min-width: 0` |
| `.telemetry-analyst-header` | `flex column`, `gap: var(--space-8)` |
| `.telemetry-analyst-title` | = `.telemetry-checkpoints-title` (`--text-h3`, 600, `--lh-subhead`, `--color-fg`) |
| `.telemetry-analyst-lead` | `--text-body`, `--lh-body`, `--color-fg-muted`, `max-width: 68ch` |
| `.telemetry-analyst-body` | `display: grid; grid-template-columns: minmax(0,1fr); gap: var(--space-24)`; ≥ 1024: `repeat(2, minmax(0,1fr))`, `align-items: start` |
| `.telemetry-analyst-exchange` | panel transkryptu: `padding: var(--space-20)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-md)`, `background: var(--color-bg-soft)`, `flex column`, `gap: var(--space-16)`. **Bez** pola input, bez przycisku „Send”, bez awatarów i „dymków” czatu — wygląda jak cytowany log/transkrypt. |
| `.analyst-exchange-caption` | mono, `--text-eyebrow`, 600, `letter-spacing: 0.08em`, uppercase, `--color-fg-subtle`. Uczciwie sygnalizuje, że to przykład (redundantne dla SR z `aria-label` grupy → `aria-hidden`). |
| `.analyst-msg` | `--text-small`, `--lh-body`, `--color-fg-muted`, `overflow-wrap: anywhere`; `display: flex; flex-direction: column; gap: var(--space-4)` |
| `.analyst-msg.is-question` | tekst pytania `--color-fg`, weight 500 |
| `.analyst-msg.is-answer` | `padding-top: var(--space-16)`, `border-top: 1px solid var(--color-border)` |
| `.analyst-msg-role` | jak caption (mono 11 px uppercase `--color-fg-subtle`); „Analyst” w `--color-accent-brand` |
| znaczniki dowodów | `<code>exact</code>`, `<code>n</code>` — globalny styl `code`; „median vs. mean” jako `<strong>` (fg) |
| `span.analyst-evidence` | **nieklikalny** znacznik dowodu: `inline-flex`, `gap: var(--space-4)`, `padding: 0 var(--space-8)`, `border: 1px solid var(--color-accent-brand)`, `border-radius: var(--radius-pill)`, `color: var(--color-accent-brand)`, mono `--text-xs` 600, `white-space: nowrap`; strzałka `↗` w `span[aria-hidden="true"]`. **Bez** `text-decoration: underline` i bez `cursor: pointer` (nie udaje linku — makieta). |
| `.telemetry-analyst-features` | lista z separatorami: `display: flex; flex-direction: column`; każdy `li`: `padding-block: var(--space-16)`, `border-top: 1px solid var(--color-border)`, pierwszy `li` `padding-top: 0; border-top: 0`. 640–1023 px: `grid 2×2`, `gap: var(--space-16) var(--space-24)`, separatory jak wyżej (pierwszy wiersz bez `border-top`). ≥ 1024: znów 1 kolumna (prawa kolumna). |
| `li > strong` | `--text-body`, 600, `--color-fg`, `display: block`, `margin-bottom: var(--space-4)` |
| `li > p` | `--text-small`, `--lh-body`, `--color-fg-muted` |

### 2.4 Copy (1:1 ze `spec.md` 1.1–1.3)
- Pytanie: *„Why did P95 grow after the last Time Point?”*
- Odpowiedź (0 cyfr poza `P95`): *„Based on `exact` step telemetry (sample size `n` shown per role), P95 grew on the Reviewer stage; **median vs. mean** shows the median staying flat while the mean is skewed by two outliers. Open the* `FR evidence ↗` *to inspect them.”* — słowo „two” zapisane słownie (test `/\d/` poza `P95`).
- Kolejność cech: Zero hallucinations → Post-Checkpoint Insights → Saved Analysis Threads → 1-Click Recommendation → Feature Request.

### 2.5 Stany
| Stan | Zachowanie |
| --- | --- |
| Loading | n/d — treść statyczna; screenshot nad blokiem ma istniejące `loading="lazy"` + rezerwację `width/height` (brak CLS). |
| Empty | n/d — dane wbudowane w komponent (4 cechy zawsze). |
| Error | n/d — brak operacji asynchronicznych. |
| Overflow | Długie słowa (`Recommendation → Feature Request`) zawijane `overflow-wrap: anywhere`; `min-width: 0` na wszystkich dzieciach gridu; `.analyst-evidence` `nowrap`, ale krótkie (≤ 14 znaków) — mieści się przy 390 px. |
| Hover/Focus | brak — blok nie zawiera elementów fokusowalnych (`input/button/textarea/a` = 0). |

---

## 3. Deterministic Code Test Gate — `#review` (`src/components/ReviewAudit.tsx`, T003)

### 3.1 Położenie
`header.section-header` (eyebrow/H2 bez zmian; lead rozszerzony o „Deterministic build & test checks,”) → **`div.review-card.review-gate-card`** (`margin-bottom: var(--space-16)` — ten sam rytm co `gap` w `.review-grid`) → istniejąca `.review-grid` bez zmian.

Kolejność odczytu wizualnego = kolejność pipeline’u: *checki → werdykt → (dopiero wtedy) review loop poniżej*.

### 3.2 Wireframe

```
Desktop ≥ 768 px
┌────────────────────────────────────────────────────────────────────────┐
│ Deterministic Code Test Gate                         (h3 .review-subhead)│
│ Before the costly LLM Reviewer is invoked, the orchestrator runs your    │
│ stack's deterministic checks in an isolated worktree.     (max 72ch)     │
│ RUNS BEFORE LLM REVIEW                                (mono caption)     │
│ (typecheck) (i18n:check) (Vitest) (PHPUnit) (go test) (pytest)  ← chipy  │
│ ┌──────────────────────────────┐  ┌──────────────────────────────┐       │
│ ┃ [✕ FAIL]                     │  ┃ [✓ PASS]                     │       │
│ ┃ Short-circuit                │  ┃ Read-Only Reviewer           │       │
│ ┃ A broken build goes straight │  ┃ Proof of a passing build and │       │
│ ┃ back to the Developer — …    │  ┃ tests lands in the context…  │       │
│ └──────────────────────────────┘  └──────────────────────────────┘       │
│   ┃ = border-inline-start 2px warning      ┃ = 2px success               │
└────────────────────────────────────────────────────────────────────────┘
Mobile 390 px: chipy zawijają się (flex-wrap, 2–3 rzędy); outcomes w 1 kolumnie (FAIL nad PASS).
```

### 3.3 DOM i style

```
div.review-card.review-gate-card
  h3.review-subhead "Deterministic Code Test Gate"
  p.review-gate-desc
  span.review-gate-caption[aria-hidden="true"] "Runs before LLM review"
  ul.review-gate-checks[aria-label="Deterministic checks run before review"]
    li.review-gate-check > code  ×6
  ul.review-gate-outcomes[aria-label="Test gate outcomes"]
    li.review-gate-outcome.is-fail
      span.review-gate-verdict > StrokeIcon(size 14: <path d="M18 6 6 18M6 6l12 12"/>) + code "FAIL"
      strong.review-gate-outcome-title "Short-circuit"
      p.review-gate-outcome-desc
    li.review-gate-outcome.is-pass
      span.review-gate-verdict > StrokeIcon(size 14: <polyline points="20 6 9 17 4 12"/>) + code "PASS"
      strong.review-gate-outcome-title "Read-Only Reviewer"
      p.review-gate-outcome-desc
```

| Element | Styl |
| --- | --- |
| `.review-gate-card` | dziedziczy `.review-card` (padding 24, radius-lg, bg-card, gap 16) |
| `.review-gate-desc` | `--text-body`, `--lh-body`, `--color-fg-muted`, `max-width: 72ch` |
| `.review-gate-caption` | mono `--text-eyebrow` 600 uppercase `letter-spacing: 0.08em`, `--color-fg-subtle`; `margin-bottom: calc(-1 * var(--space-8))` (przykleja się do chipów) |
| `.review-gate-checks` | `display: flex; flex-wrap: wrap; gap: var(--space-8); min-width: 0` |
| `.review-gate-check > code` | neutralny chip = `.telemetry-breakdown-chip`: `padding: var(--space-4) var(--space-12)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-pill)`, `background: var(--color-bg-soft)`, `color: var(--color-fg)`, `--text-xs`, `white-space: nowrap`. **Celowo neutralne** (nie info/niebieskie jak `.db-chip`), by nie konkurować kolorystycznie z FAIL/PASS. |
| `.review-gate-outcomes` | `display: grid; grid-template-columns: minmax(0,1fr); gap: var(--space-16)`; ≥ 768: `repeat(2, minmax(0,1fr))` |
| `.review-gate-outcome` | `padding: var(--space-16) var(--space-20)`, `border: 1px solid var(--color-border)`, `border-inline-start-width: 2px`, `border-radius: var(--radius-md)`, `background: var(--color-bg-soft)`, `flex column`, `gap: var(--space-8)`, `min-width: 0` |
| `.is-fail` | `border-inline-start-color: var(--color-accent-warning)`; `.review-gate-verdict { color: var(--color-accent-warning) }` |
| `.is-pass` | `border-inline-start-color: var(--color-accent-success)`; `.review-gate-verdict { color: var(--color-accent-success) }` |
| `.review-gate-verdict` | `inline-flex; align-self: flex-start; align-items: center; gap: var(--space-4); padding: 2px var(--space-8); border: 1px solid currentColor; border-radius: var(--radius-pill); background: transparent` |
| `.review-gate-verdict code` | reset globalnego `code`: `padding: 0; border: 0; background: none; color: inherit; font-size: var(--text-xs); font-weight: 700; letter-spacing: 0.06em` |
| `.review-gate-outcome-title` | `--text-body`, 600, `--color-fg` |
| `.review-gate-outcome-desc` | `--text-small`, `--lh-body`, `--color-fg-muted`, `overflow-wrap: anywhere` |

### 3.4 Stany
| Stan | Zachowanie |
| --- | --- |
| Loading / Empty / Error | n/d — statyczna treść. |
| Overflow | chipy `nowrap` + `flex-wrap` kontenera (najdłuższy `i18n:check` ≈ 110 px ≪ 358 px); opisy gałęzi zawijane. |
| Rozróżnialność bez koloru | tekst `FAIL`/`PASS` + ikona ✕/✓ + tytuł gałęzi; tryb `forced-colors` — pigułka ma `border: currentColor`, więc pozostaje widoczna (P2, nie blokuje). |

### 3.5 5. mechanizm w `#cost-control` (`.multi-llm-grid`)
- Render bez zmian (`MultiLlmCostControl`). Nowa karta: label `DETERMINISTIC TEST GATE`, title `Zero Reviewer Tokens on Broken Builds`, opis z `plan.md` §2 (`typecheck`, `FAIL`, `PASS` w `code`).
- Jedyna zmiana CSS w `sections.css` (przy l. ~1158): `.multi-llm-card:last-child:nth-child(odd) { grid-column: 1 / -1; }` → na układzie 2-kolumnowym 5. karta zajmuje pełną szerokość, siatka „1px gap” nie zostawia pustej komórki w kolorze `--color-border`. W układzie 1-kolumnowym (mobile) reguła neutralna.
- Opis 5. karty przy pełnej szerokości: `.multi-llm-card:last-child:nth-child(odd) .multi-llm-description { max-width: 72ch; }` (czytelność linii 60–75 znaków) — druga reguła w tym samym lokalnym bloku `sections.css`, dopuszczalna jako część tej samej poprawki.

---

## 4. Battle-tested Factory Constitutions — `#how` (`src/components/HowItWorks.tsx`, T004)

### 4.1 Położenie
Pod `HowStepper` / `HowStageList` (niezależnie od `layoutMode`), wewnątrz `.container`. `margin-top: var(--space-48)` (≤ 767: `var(--space-32)`). Karta nieprzezroczysta (`--color-bg-card`) — kropkowany `.how-backdrop` (z-index −1) nie przebija przez treść.

### 4.2 Wireframe

```
Desktop ≥ 1024 px
┌──────────────────────────────────────────────────────────────────────────┐
│ Battle-tested Factory Constitutions —          │ (✓ SOLID) (✓ DRY) (✓ KISS)│
│ start building immediately           (h3)      │ (✓ Zero Placeholder Policy)│
│ Every role ships with built-in engineering     │ (✓ Regression tests)       │
│ constitutions from minute one — zero tedious…  │ (✓ .specify/memory/constitution.md)│
│ ─────────────────────────────────────────────────────────────────────── │
│ [TEAM+]  Team and above: fully edit constitutions per role and per       │
│          project, and tune complexity bands 1–10.                        │
└──────────────────────────────────────────────────────────────────────────┘
 grid-template-areas: "title chips" "lead chips" "plan plan"; kolumny minmax(0,1fr) minmax(0,1fr); gap 16/32

Mobile 390 px: h3 → lead → chipy (flex-wrap) → separator → [TEAM+] nad tekstem planu.
```

### 4.3 DOM i style

```
article.how-constitutions[aria-labelledby="how-constitutions-heading"]
  h3#how-constitutions-heading.how-constitutions-title
  p.how-constitutions-lead
  ul.how-constitutions-principles[aria-label="Built-in engineering principles"]
    li.how-constitutions-chip > StrokeIcon(size 14, check, aria-hidden) + tekst | <code>.specify/memory/constitution.md</code>
  p.how-constitutions-plan > span.plan-tag "Team+" + span (tekst spec 3.3)
```

| Element | Styl |
| --- | --- |
| `.how-constitutions` | `display: grid; grid-template-columns: minmax(0,1fr); gap: var(--space-16)`; `padding: var(--space-24)` (≥ 768: `var(--space-32)`); `border: 1px solid var(--color-border)`; `border-radius: var(--radius-lg)`; `background: var(--color-bg-card)`; ≥ 1024: obszary jak w wireframe, `column-gap: var(--space-32)`, chipy `align-self: center` |
| `.how-constitutions-title` | `--text-h3`, 600, `--lh-subhead`, `--color-fg`, `text-wrap: balance` |
| `.how-constitutions-lead` | `--text-body`, `--lh-body`, `--color-fg-muted`, `max-width: 60ch` |
| `.how-constitutions-principles` | `display: flex; flex-wrap: wrap; gap: var(--space-8); min-width: 0` |
| `.how-constitutions-chip` | `inline-flex; align-items: center; gap: var(--space-8)`; `padding: var(--space-4) var(--space-12)`; `border: 1px solid var(--color-border)`; `border-radius: var(--radius-pill)`; `background: var(--color-bg-soft)`; `color: var(--color-fg)`; `--text-small` 500; ikona w `--color-accent-success` (✓ = „wbudowane, aktywne”). Chip z `code`: reset tła/ramki globalnego `code` (`padding:0;border:0;background:none`), `--text-xs`, `overflow-wrap: anywhere` (ścieżka ~32 znaki może się złamać na 390 px). |
| `.how-constitutions-plan` | `grid-area: plan`; `display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-8) var(--space-12)`; `padding-top: var(--space-16)`; `border-top: 1px solid var(--color-border)`; tekst `--text-small`, `--color-fg-muted` |

### 4.4 Stany
| Stan | Zachowanie |
| --- | --- |
| Loading / Empty / Error | n/d — statyczna treść z `FACTORY_CONSTITUTION_PRINCIPLES` (6 pozycji). |
| Overflow | chipy zawijane; ścieżka `.specify/memory/constitution.md` łamana `anywhere` wyłącznie gdy nie mieści się w rzędzie. |
| Tryb `tabs` vs `list` | identyczny panel — nie zależy od `layoutMode`, nie wpływa na `useStageScroll`/stepper (poza obserwowanymi elementami). |

---

## 5. Real Proof — `section#proof` (`src/components/RealProof.tsx`, T005)

### 5.1 Położenie i tło
`App.tsx`: `<ProductVisuals />` (`#telemetry`, tło `--color-bg-soft`) → **`<RealProof />`** → `<LiveAgentStream />`. `#proof` ma tło `--color-bg` + `border-top: 1px solid var(--color-border)` — naturalny kontrast warstw z sąsiednim `#telemetry`. Bez glow/gradientów (dowód = surowe dane). Nie dodajemy do `NAV_LINKS`.

### 5.2 Wireframe

```
Desktop ≥ 1024 px
REAL PROOF                                                  (eyebrow, brand)
asyncode.ai built itself in 1 day.                          (h2)
From an empty repository to a production-ready SPA — this very website…   (lead)

┌────────────────────┬────────────────────┬────────────────────┐   ul.proof-stats
│ 8                  │ 68                 │ 177                │   (1px-gap grid,
│ merged PRs in 1 day│ subtasks           │ agent runs         │    jak .multi-llm-grid)
└────────────────────┴────────────────────┴────────────────────┘

ol.proof-timeline  (rail 1px po lewej, węzeł ● brand przy każdym wpisie)
●  #242  First working SPA from scratch              SUBTASKS TIME    API COST KV-CACHE
│                                                    4        56 min  $10.49   79.1%
●  #250  Animated Canvas dot grid with `prefers-…`   6        24 min  $3.41
│  …                                                 (KV-Cache nie renderowany — pusta kolumna)
●  #255  Symmetric grid + group wave motion          9        58 min  $9.14    89.6%

A typical UI iteration costs $3.41–$6.89 in 24–33 minutes, running in the background
without opening an IDE. The whole site from scratch plus 7 rounds of UX polish ≈ $105
in raw API tokens.                                              (max 70ch)

[ Start building your first PR → ]                         (jedyny primary CTA)
```

```
Mobile 390 px
REAL PROOF / h2 / lead
┌──────────────────────────────┐   staty: 1 kolumna, wiersz = wartość (lewo) + etykieta
│ 8      merged PRs in 1 day   │
│ 68     subtasks              │
│ 177    agent runs            │
└──────────────────────────────┘
●  #242
│  First working SPA from scratch
│  ┌────────────┬────────────┐     dl 2×2
│  │SUBTASKS 4  │TIME 56 min │
│  │API $10.49  │KV 79.1%    │
│  └────────────┴────────────┘
●  #250 … (dl: 3 komórki; KV-Cache nieobecny)
…
summary
[ Start building your first PR → ]   (pełna szerokość kontenera)
```

**Odejście od `plan.md` §6 (świadome)**: `plan.md` sugerował `.proof-timeline` jako `auto-fit minmax(14rem,1fr)`. Przy 5 wpisach i szerokości treści ~1104 px daje to 4 + 1 sierotę w drugim rzędzie (złamany rytm). Kontrakt UI: **pionowa oś czasu z wyrównanymi kolumnami metryk** na wszystkich szerokościach — czytelna jak tabela, porównanie kosztów wzrokiem w pionie (`tabular-nums`), naturalna metafora „timeline”. Struktura DOM z `plan.md` §4 bez zmian.

### 5.3 DOM i style

```
section#proof.section-proof.section-pad.section-fade[aria-labelledby="proof-heading"]
  div.container
    header.section-header
      span.section-eyebrow.proof-eyebrow "REAL PROOF"
      h2#proof-heading.section-heading "asyncode.ai built itself in 1 day."
      p.section-lead
    ul.proof-stats[aria-label="Build statistics"]
      li.proof-stat > strong.proof-stat-value "8" + span.proof-stat-label "merged PRs in 1 day"
    ol.proof-timeline[aria-label="Selected pull requests"]
      li.proof-entry
        span.proof-entry-pr > code "#242"
        h3.proof-entry-title
        dl.proof-entry-metrics
          div.proof-metric > dt "Subtasks" + dd "4"
          div.proof-metric > dt "Time"     + dd "56 min"
          div.proof-metric > dt "API cost" + dd "$10.49"
          div.proof-metric.is-kv > dt "KV-Cache" + dd "79.1%"   ← tylko gdy kvCachePct
    p.proof-summary
    div.proof-cta > a.cta-btn[href=PANEL_REGISTER_URL] "Start building your first PR " + span[aria-hidden="true"] "→"
```
Uwaga a11y CTA: tekst dostępny = „Start building your first PR →” wymagany przez test; strzałkę owinąć w `span` **bez** `aria-hidden`, jeśli test porównuje `textContent` — `aria-hidden` nie zmienia `textContent`, więc oba warianty przechodzą; zalecane `aria-hidden="true"` na strzałce (czytnik nie odczytuje „right arrow”).

`#242` **nie jest linkiem** (brak zweryfikowanego publicznego URL repozytorium) — mono etykieta.

| Element | Styl |
| --- | --- |
| `.section-proof` | `background: var(--color-bg)`; `border-top: 1px solid var(--color-border)` |
| `.proof-eyebrow` | `color: var(--color-accent-brand)` (wzorzec `.review-eyebrow`) |
| `.proof-stats` | `display: grid; grid-template-columns: minmax(0,1fr); gap: 1px; overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-border); margin-bottom: var(--space-48)` (≤ 767: `var(--space-32)`); ≥ 640: `repeat(3, minmax(0,1fr))` |
| `.proof-stat` | `background: var(--color-bg-card)`; `padding: var(--space-16) var(--space-20)`; < 640: `display: flex; align-items: baseline; gap: var(--space-16)`; ≥ 640: `flex-direction: column; gap: var(--space-4); padding: var(--space-24)` |
| `.proof-stat-value` | `font-size: var(--text-h1)` (< 640: `var(--text-h2)`, `min-width: 3ch`); 600; `line-height: 1`; `--color-fg`; `font-variant-numeric: tabular-nums`; `letter-spacing: -0.02em` |
| `.proof-stat-label` | `--text-small`, `--color-fg-muted` |
| `.proof-timeline` | `display: flex; flex-direction: column; gap: var(--space-12)`; `position: relative`; `padding-inline-start: var(--space-24)`; rail: `::before` — `position:absolute; inset-block: var(--space-24); inset-inline-start: 5px; width: 1px; background: var(--color-border)` |
| `.proof-entry` | `position: relative`; `display: grid; gap: var(--space-8) var(--space-24)`; `padding: var(--space-16) var(--space-20)`; `border: 1px solid var(--color-border)`; `border-radius: var(--radius-md)`; `background: var(--color-bg-card)`; `min-width: 0`. Węzeł: `::before` — `11×11 px` (`inset-inline-start: calc(-1 * var(--space-24))`, wyśrodkowany na rail), `border-radius: 50%`, `background: var(--color-bg)`, `border: 2px solid var(--color-accent-brand)`, `top: var(--space-20)`. Dekoracja (pseudo-element) — brak treści dla SR. |
| układ wpisu | < 768: `grid-template-columns: minmax(0,1fr)` (PR → tytuł → metryki). 768–1023: `grid-template-columns: auto minmax(0,1fr)`; `grid-template-areas: "pr title" "metrics metrics"`. ≥ 1024: `grid-template-columns: 4.5rem minmax(0,1fr) auto`; `"pr title metrics"`, `align-items: center` |
| `.proof-entry-pr code` | mono `--text-small` 600, `--color-accent-brand`, reset tła/ramki globalnego `code`, `tabular-nums` |
| `.proof-entry-title` | `--text-body`, 600, `--lh-subhead`, `--color-fg`, `overflow-wrap: anywhere` (zawiera `code` `prefers-reduced-motion` — ~22 znaki, musi się łamać na 390 px) |
| `.proof-entry-metrics` | `display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: var(--space-8) var(--space-16)`; ≥ 768: `grid-template-columns: repeat(4, 6.5rem)` — **stała szerokość kolumn = wyrównanie metryk w pionie między wierszami**; brak `.is-kv` zostawia pustą 4. kolumnę (nie wpisujemy „—”/„n/a”) |
| `dt` | mono `--text-eyebrow` 600 uppercase `letter-spacing: 0.08em`, `--color-fg-subtle` |
| `dd` | mono `--text-small` 500, `--color-fg`, `font-variant-numeric: tabular-nums`, `white-space: nowrap`; koszt (`API cost`) weight 600 |
| `.proof-summary` | `margin-top: var(--space-32)`; `--text-lead`, `--lh-lead`, `--color-fg-muted`, `max-width: 70ch`; `strong` → `--color-fg`, 600, `tabular-nums`, `white-space: nowrap` (kwoty i zakres `$3.41–$6.89` nie łamią się w środku) |
| `.proof-cta` | `margin-top: var(--space-32)`; `display: flex`; < 640: `a.cta-btn { width: 100% }` |

### 5.4 Hierarchia i CTA
- Jeden primary w sekcji: `a.cta-btn` (istniejący styl: pełne `--color-fg`, hover → outline). Brak akcji drugorzędnych.
- Wizualna waga: H2 > staty (największe cyfry na stronie poza Hero — to „hak” dowodowy) > oś czasu > summary > CTA.
- Koszty pogrubione (`dd` API cost 600) — żadnych dodatkowych kolorów (np. zielony „tanio”) — dane mówią same.

### 5.5 Stany
| Stan | Zachowanie |
| --- | --- |
| Loading | n/d — dane statyczne z `src/constants/realProof.ts`. |
| Empty / brak pola | `kvCachePct` nieobecne → `div.proof-metric.is-kv` **nie jest renderowany** (#250, #251). Pusta komórka siatki ≥ 768 jest celowa (wyrównanie). |
| Error | n/d. |
| Overflow | tytuły PR zawijane; `dd` `nowrap` (max „56 min” / „$10.49” ≈ 6 znaków < 6.5rem); przy 390 px dl 2×2 mieści się (komórka ≈ 140 px). |
| Focus | CTA — globalny `:focus-visible` ring; `Enter` = nawigacja (natywny link). |
| Reduced motion | tylko `section-fade` (respektowany przez `App.tsx`); brak innych animacji. |

---

## 6. Tabela porównawcza — `#comparison` (`src/components/Comparison.tsx`, T006)

- Wyłącznie dane (`COMPARISON_ROWS`, 9 wierszy) — render, klasy i układ mobilny `data-label` bez zmian.
- Wiersze 5.1–5.3 mają dłuższe wartości w kolumnie `asyncode` (do ~95 znaków). Wymóg: komórki zawijają tekst (sprawdzić, że `.comparison-table td` / `.comparison-asyncode` nie mają `white-space: nowrap`; jeśli mają — to blokuje P1, ale istniejący CSS go nie stosuje). Nie skracamy copy.
- Kolumna `asyncode` zachowuje istniejące wyróżnienie `.comparison-asyncode`. `code` w komórkach — globalny styl.

## 7. Cennik — `#pricing` (`src/components/Pricing.tsx`, T006)

- Wyłącznie dane. Nowe punkty kart (Starter: „Deterministic Code Test Gate + Cross-Model Code Review…”, Team: „AI Telemetry Analyst — …”) korzystają z istniejących `.pricing-point` (ikona + tekst, zawijanie). Punkt Team ma ~120 znaków — na 390 px zawinie się do 4–5 linii; akceptowalne, nie wprowadzamy truncate (treść sprzedażowa musi być pełna).
- Nowe wiersze tabeli porównania planów (`test-gate`, `ai-telemetry-analyst`) — istniejące renderowanie Yes/brak.

---

## 8. Responsywność — macierz kontrolna (390×844 / 1440×900)

| Blok | 390 px | 768 px | 1440 px |
| --- | --- | --- | --- |
| Telemetry Analyst | 1 kol.; cechy listą | 1 kol.; cechy 2×2 | 2 kol. (transkrypt │ cechy) |
| Test Gate | chipy w 2–3 rzędach; outcomes 1 kol. | outcomes 2 kol. | outcomes 2 kol. |
| `.multi-llm-grid` | 1 kol. ×5 | 2 kol., 5. karta full-width | 2 kol., 5. karta full-width |
| Constitutions | stos | stos | 2 kol. + pas planu |
| `#proof` staty | 3 wiersze | 3 kolumny | 3 kolumny |
| `#proof` oś czasu | karta: PR/tytuł/dl 2×2 | PR+tytuł / dl 4 kol. | PR │ tytuł │ dl 4 kol. w 1 rzędzie |
| CTA `#proof` | 100% szerokości | auto | auto |

Brak stałych szerokości w px poza `6.5rem` kolumn metryk (mieszczą się od 768 px: 4×104 + 3×16 = 464 px).

## 9. Dostępność — checklista

- [ ] Każdy nowy `article`/`section` z `aria-labelledby`; każda nowa lista z `aria-label` (nazwy jak w DOM powyżej).
- [ ] Hierarchia nagłówków: `h2` sekcji → `h3` bloków/wpisów osi czasu; brak `h4–h6`.
- [ ] Ikony `StrokeIcon` dekoracyjne (`aria-hidden` wbudowane); strzałki `↗`/`→` w `span[aria-hidden="true"]`.
- [ ] FAIL/PASS rozróżnialne tekstem + ikoną, nie tylko kolorem.
- [ ] Makieta analityka bez elementów fokusowalnych; nie wygląda na interaktywny czat (brak inputu, przycisku, kursora pointer).
- [ ] `dl` z parami `dt/dd` w `div` (HTML-poprawne), SR odczyta „Subtasks 4, Time 56 min…”.
- [ ] Kontrast: wszystkie pary tekst/tło z tabeli §0 ≥ 4.5:1 w Dark i Light.

## 10. Kryteria wizualnego odbioru (`visual_ui_review`) — blokery P0/P1

1. `#proof` widoczny między `#telemetry` a `#live-stream`, w obu motywach, bez overflow na 390 px; 5 wpisów osi czasu z wartościami 1:1 ze `spec.md` 4.4; brak „—/n/a” dla #250/#251.
2. Karta Test Gate nad `.review-grid`; 6 chipów; FAIL (amber) i PASS (zielony) z etykietą tekstową i ikoną.
3. `.multi-llm-grid` z 5 kartami bez pustej komórki na desktopie.
4. Blok AI Telemetry Analyst pod Time Points, z `TEAM+`, nie wygląda na działający czat, nie przytłacza screenshotu.
5. Panel Constitutions pod stepperem/listą w `#how`, czytelny na tle kropkowanego backdropu.
6. Brak notki „Asyncode builds Asyncode.” w `#telemetry`.

P2 (nie blokują): `forced-colors`, mikro-odstępy ±4 px, łamanie ścieżki `constitution.md` na skrajnie wąskich ekranach < 360 px.
