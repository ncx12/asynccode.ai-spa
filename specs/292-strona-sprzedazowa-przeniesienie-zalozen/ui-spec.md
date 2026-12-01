# UI Spec #292: Sales landing — Tiered SpecKit, Review/Audit, Telemetry, Live Stream, document-aligned tiers

Kontrakt interfejsu dla `spec.md` (FR-001…FR-026) i `plan.md`. Copy na stronie: **English**. Ścieżki względem worktree.

## 1. Design System First (zasady wiążące)

Źródło prawdy: `src/styles/tokens.css`, `src/styles/sections.css`, `src/styles/globals.css`. Brak nowych bibliotek, brak inline `style`, brak hex w nowych regułach `sections.css`.

| Obszar | Reguła |
| :--- | :--- |
| Powłoka sekcji | `section-pad section-fade` + `.container` + `.section-header` (max 640px) + `.section-eyebrow` + `.section-heading` (H2) + `.section-lead` (max 60ch). |
| Karty | Wzorzec `.cost-card` / `.multi-llm-card`: `1px solid var(--color-border)`, `--radius-lg`, `--color-bg-card`, padding `--space-24`/`--space-32`, `min-width: 0`. |
| Siatka | Tylko tokeny `--space-*` (4/8). Brak pikseli spoza skali. |
| Typografia | H2 `--text-h2`, H3 `--text-h3`, treść `--text-small`/`--text-body`, etykiety `--font-mono` + `--text-eyebrow`. Liczby/zakresy: `font-variant-numeric: tabular-nums`. |
| CTA | Istniejące `.cta-btn` (primary) i `.cta-btn-secondary`. Nowe sekcje **nie dodają CTA** (jeden primary na ekran zostaje w Hero/Pricing/FinalCta). |
| Ikony | Opcjonalnie `StrokeIcon` (24 viewBox, stroke 1.5, `aria-hidden`). Bez nowych rodzin ikon. |
| Mock okna | Reuse `.how-window*` / `.how-mock-block` (jak `AgentsReportPreview`). |

### 1.1 Tokeny akcentów (znoszenie ścisłego monochromu) — `tokens.css`, oba motywy

Definiowane w `:root` (Dark) **i** `:root[data-theme='light']`:

| Token | Dark | Light | Zastosowanie |
| :--- | :--- | :--- | :--- |
| `--color-accent-brand` | `#8ea2ff` | `#2f5bff` | Full Spec, eyebrows nowych sekcji, `.cost-kv-fill`, numery kroków review |
| `--color-accent-success` | `#4ade80` | `#15803d` | Fast-Track, status „OK" |
| `--color-accent-warning` | `#fbbf24` | `#b45309` | `.roadmap-badge` |
| `--color-accent-info` | `#38bdf8` | `#0369a1` | Spec Lite, chipy DB, etykiety ról w streamie |
| `--color-accent-*-soft` | foreground @ ~14% alfa na tle | foreground @ ~10% alfa | tło badge/chipów |

Zweryfikowany kontrast tekstu (WCAG AA ≥ 4.5:1):
- Dark vs `#000` / `#18181b`: brand 8.76/7.39, success 12.05/10.17, warning 12.58/10.61, info 9.80/8.27.
- Light vs `#fff` / `#f8fafc` / `#f1f5f9`: brand 5.17/4.94/4.72, success 5.02/4.79/4.58, warning 5.02/4.80/4.58, info 5.93/5.67/5.42.
- Wariant `*-soft` używany jako tło badge musi być półprzezroczysty, żeby kontrast tekstu pozostał ≥ 4.5:1 (w light najgorszy przypadek: 4.58). Nie przyciemniać tła `-soft` ponad ~10% alfa w Light.

Zasada 60-30-10: tło/powierzchnie neutralne (90%), akcenty tylko na badge, markerach, numerach, pasku KV. Nie używać gradientów ani kolorowych tła sekcji.

**Stan aktywny nigdy tylko kolorem**: zachować obramowanie `data-active='true'`, pogrubienie nazwy oraz tekst `visually-hidden` „(active)".

## 2. Kolejność sekcji i nawigacja

`<main>`: `hero → shift → capabilities → how → speckit → multi-llm → review → telemetry → live-stream → comparison → use-cases → pricing → contact`. Jeden H1, po jednym H2 na sekcję (12 H2), najniższy poziom nagłówka w nowych sekcjach = H3.

Topbar/Footer (`NAV_LINKS`, 7 pozycji): How it works · SpecKit · Review · Telemetry · Live stream · Comparison · Pricing.
- Desktop ≥ 1280px: jeden rząd. 1024–1279px: kompaktowy tryb (mniejszy gap i `font-size`) — rozszerzyć istniejące zapytanie `1024–1199px` do `1279px`. Linki bez zawijania (`white-space: nowrap`), CTA „Book a live demo" bez nakładania się.
- < 1024px: istniejące menu hamburger bez zmian (Escape zamyka, focus wraca na toggle).
- Każde `href` wskazuje istniejące id; `#showcase` nie istnieje.

## 3. Układ responsywny (wspólny dla nowych sekcji)

| Viewport | Układ |
| :--- | :--- |
| 320–767px (w tym Mobile 390×844) | 1 kolumna, karty jedna pod drugą, `gap: var(--space-16)`, padding sekcji `--space-64` góra/dół |
| 768–1023px | 2 kolumny tam, gdzie wymieniono poniżej |
| ≥ 1024px (Desktop 1440×900) | 3 kolumny dla kart trybów; 2–3 kolumny dla pozostałych siatek; `--container-max` 1200px |

Obowiązkowo: `min-width: 0` na elementach grid/flex, `overflow-wrap: anywhere` na `<code>` i długich tokenach (`awaiting_user_input`, `fix_review_issues`, `*.asyncode.dev`), brak poziomego scrolla przy 320px. Tabela Comparison zachowuje istniejący wrapper przewijania.

## 4. Specyfikacje sekcji

### 4.1 `#speckit` — Tiered SpecKit (`src/components/TieredSpecKit.tsx`)

Kompozycja (od góry): header → 3 karty trybów → lista „How the mode is chosen" → blok Code Graph.

- Eyebrow `TIERED SPECKIT` (kolor `--color-accent-brand`). H2: „Process sized to the change—not one heavyweight ritual for every ticket." Lead: jedno zdanie o wyborze trybu wg zakresu zmian.
- **Karty** `ul.speckit-grid > li.speckit-card[data-track]`, generowane z `SPEC_TRACKS` (bez duplikacji danych). Struktura karty:
  1. H3 z etykietą (`Fast-Track` / `Spec Lite` / `Full Spec`);
  2. badge `.speckit-scope` z zakresem plików (`1–4 files` / `2–8 files` / `9+ files`) i tekstem, nie samym kolorem: Fast-Track = success, Spec Lite = info, Full Spec = brand (kolor tła `-soft`, tekst akcent, border 1px akcent);
  3. `scopeExamples` (akapit);
  4. artefakty jako `<code>` (wrap, `gap: --space-8`);
  5. `summary` (mały tekst `--color-fg-muted`).
  Karty równej wysokości (`align-items: stretch`), bez hover-lift poza istniejącą zmianą tła; zmiana tła dozwolona tylko w `prefers-reduced-motion: no-preference` jako transition.
- **How the mode is chosen** (H3, `ul.speckit-modes`, 3 elementy): Auto classifier · Step 0 Escape Hatch · Manual override. Każdy: pogrubiony tytuł + jedno zdanie. Układ: 1 kolumna → 3 kolumny od 1024px.
- **Code Graph & blast radius** (H3, `.speckit-graph`, 3 punkty): architecture map before coding · reuse of canonical modules (DRY) · wide blast radius → Full Spec + deeper audit. Punkty z markerem `StrokeIcon` check (`aria-hidden`).
- Stany: statyczna treść → brak loading/error. **Empty**: niedotyczy (dane stałe, `SPEC_TRACKS` ma zawsze 3 elementy). **Overflow**: długie nazwy artefaktów łamią się (`overflow-wrap: anywhere`).

### 4.2 `#multi-llm` — Suwak i zakres modeli (zmiany)

**Suwak (`TierControl.tsx`)**
- `<label>` „Complexity Tier" zostaje, readout `Tier N`. Natywny `<input type="range" min=1 max=10 step=1>` (klawiatura: strzałki, Home/End; `:focus-visible` istnieje).
- `aria-valuetext` = `Tier N of 10 — <label> (<fileScope>)`, np. `Tier 5 of 10 — Spec Lite (2–8 files)`.
- Mapowanie: 1–4 Fast-Track, 5–8 Spec Lite, 9–10 Full Spec. Domyślnie tier 5 (Spec Lite).
- **Pasek band** (`.cost-band`): tekst `<label> · <fileScope>` (`Fast-Track · 1–4 files`, `Spec Lite · 2–8 files`, `Full Spec · 9+ files`). Aktywny: `data-active='true'` = border akcent + `font-weight: 600` (nie tylko kolor). Na mobile pasek zawija (`flex-wrap`), nie przycina tekstu.
- **Adnotacja** `p.cost-annotation` bezpośrednio pod tickami/bandami (przed `output`): „Illustrative demo. In production, a fast classifier picks the mode from the scope of changes; the Architect can escalate and you can force a mode manually." Styl: `--text-xs`, `--color-fg-subtle`, kursywa niedozwolona, brak ikon. Kontrast `--color-fg-subtle` na karcie ≥ 4.5:1 (sprawdzić w obu motywach; jeśli niższy → `--color-fg-muted`).
- **Wiersze tracków** (`.cost-track`): nazwa + „(active)" visually-hidden, `Tiers 1–4` (tabular-nums), zakres plików, `<code>` artefaktów, summary. Marker aktywny: kolor akcent + wypełnienie.
- `output.cost-summary` format bez zmian: `Tier N: <label> · KV cache X% · Architect <status>` (`aria-live="polite"`).
- Artefakty: Fast-Track `spec.md, plan.md, tasks.md` (summary „concise spec & plan · single T001 · no ui-spec unless a Designer is pinned"); Spec Lite `spec.md, tasks.md` („delta-spec · 1–3 sequential subtasks in one worktree"); Full Spec `spec.md, plan.md, tasks.md, ui-spec.md` („Plan Gate · Epic split for multi-module scope").
- Tabela routingu modeli do ról: **bez zmian** (wizualnie i danych).

**KV cache (`KvCacheMeter.tsx`)**
- Wartość `NN%` (tabular-nums) z zakresu 78–94 (krzywa tierów 1–10: 78, 80, 82, 83, 85, 87, 89, 90, 92, 94). Etykieta skali: „Typical range: 78–94%". `.cost-kv-fill` = `--color-accent-brand`; `.cost-kv-band` start `78%`, szerokość `16%` (`inset-inline-start`/`inline-size`). Szerokość wypełnienia wyłącznie przez reguły `[data-kv='78'…'94']` (17 reguł, bez inline style). Zmiana szerokości animowana tylko w `no-preference`.
- Brak „85%+" i „85–90" gdziekolwiek. Wyliczona wartość „≈ −N% input token cost" i przypis „Illustrative…" bez zmian.

**Model range guardrails (`cost-control/ModelRangeCard.tsx`, nowy)** — `.cost-card`, w `.cost-plane-metrics` po `AgentsReportPreview`.
- H3 „Model range guardrails".
- Skala `ol.model-scale`, 3 kroki `Lightweight → Mid-tier → Flagship` (`ModelClass` bez `Skipped`), połączone linią; pierwszy z tagiem `<code>minModel</code>` (`data-bound="min"`), ostatni z `<code>maxModel</code>` (`data-bound="max"`). Znaczniki to tekst + kształt, nie wyłącznie kolor. Mobile: skala pionowa lub 3 kolumny z zawijaniem tekstu, bez poziomego scrolla.
- Tekst: „Set per project or per ticket. Routing never goes below `minModel` or above `maxModel`."
- Lista `ul.model-facts` (4 punkty): Providers: Anthropic · OpenAI · Google; CLI-first with HTTP API fallback; Warm-batching for Fast-Track and Spec Lite; Fallback on quotas, rate limits and retired model aliases.
- Statyczna; interakcji brak (nie dodawać pickera).

Pozostałe 4 karty `COST_CONTROL_MECHANISMS` bez zmian układu; zmienia się tylko opis „10-LEVEL COMPLEXITY SCALE" (wzmianka 1–4 / 5–8 / 9–10 → Fast-Track / Spec Lite / Full Spec).

### 4.3 `#review` — Cross-Model Review & Visual UI Audit (`ReviewAudit.tsx`)

- Eyebrow `CROSS-MODEL REVIEW & VISUAL AUDIT`. H2: „A second model hunts defects. A real browser checks the UI."
- Układ desktop (≥1024px): 2 kolumny (lewa: self-healing loop, prawa: Visual UI Audit + Previews); < 1024px: 1 kolumna w tej kolejności.
- **Self-healing review loop** (H3) — `ol.review-loop`, 4 kroki, każdy: numer `01–04` (mono, tabular-nums, `--color-accent-brand`) + tekst; linia łącząca w pionie (`border-inline-start 1px`):
  1. Developer implements; a Reviewer from a different LLM family audits the diff for defects, not nitpicks.
  2. The first fix runs on a fast, low-cost model.
  3. Only unresolved findings escalate to a stronger model.
  4. After 2 failed fix loops the task pauses in `awaiting_user_input`.
- **Cross-Model Verdict** — `.review-verdict` (notatka pod pętlą, border-left 2px accent-brand): structured findings, severity and verification status before merge.
- **Visual UI Audit** (H3) — `ul.audit-checklist`, 4 elementy z ikoną check: Layout · Responsiveness · Light / Dark themes · Console errors.
- **Ephemeral previews** (H3) — chipy DB `ul.db-chips > li.db-chip`: MySQL, PostgreSQL, SQLite, MongoDB (tło `info-soft`, tekst `info`, border 1px; `flex-wrap`). Pod nimi tekst: private preview per branch on `<code>*.asyncode.dev</code>`.
- Brak zrzutów ekranu, brak wymyślonych liczb.

### 4.4 `#telemetry` — Controlled Telemetry (`ProductVisuals.tsx`, repurposed)

- `id="telemetry"`, klasa `section-visuals`. Eyebrow `CONTROLLED TELEMETRY`, H2 bez zmian „Every decision, diff, and cent accounted for."
- Usunąć `<figure>` brand-board. Notka „Asyncode builds Asyncode." zostaje (bez zmian treści).
- **Siatka metryk** `ul.telemetry-grid` — 6 kafli `.telemetry-metric` (tylko etykiety i opis, **żadnych przykładowych wartości**): Gross & net cost · Tokens & KV-Cache hit ratio („typically 78–94%") · Success rate · `fix_review_issues` rounds · Median & P95 duration · Lifecycle timeline. Układ: 1 kol. (<768) → 2 kol. (768–1023) → 3 kol. (≥1024).
- **Breakdown**: 4 chipy w `ul` z `flex-wrap`: per role · per stage · per model · per agent (neutralne, bez akcentu).
- **Callouty** `.showcase-callout-card` pozostają 2: Lifecycle Timeline i Token & Cost Ledger (Live Agent Stream → `#live-stream`, Cross-Model Verdict → `#review`).
- **Time Points (Roadmap)** — `.telemetry-roadmap`, wizualnie odróżniona karta (border `dashed` 1px `--color-border-hover`, bez cienia — sygnał „nie jest jeszcze dostępne"):
  - H3 „Time Points" + `<span class="roadmap-badge">Roadmap</span>` (tło `warning-soft`, tekst `warning`, border 1px `warning`, uppercase mono, `padding: 2px 8px`, `border-radius: --radius-pill`);
  - opis: „Compare telemetry before and after a settings change — e.g. a new model range or spec mode.";
  - `aria-describedby` → visually-hidden „Planned feature, not yet available.";
  - badge zawsze tekstowy „Roadmap" (nie ikona/kolor), widoczny w obu motywach; karta nie zawiera CTA.

### 4.5 `#live-stream` — Live Agent Stream (`LiveAgentStream.tsx`)

- Eyebrow `LIVE AGENT STREAM`. H2: „Watch agents work—and step in mid-flight."
- Układ desktop: 2 kolumny (3 punkty | mock streamu); mobile: punkty, potem mock.
- **3 punkty** `ul.stream-points`: real-time stream of reasoning, tool calls and test runs · contact a running agent — send guidance mid-flight without restarting the ticket · Q&A checkpoints: agents pause on `<code>awaiting_user_input</code>` instead of guessing.
- **Mock** `<figure class="how-window stream-window">` + `<figcaption>Illustrative stream</figcaption>` (widoczny, `--text-xs`):
  - `ol.stream-log` 5–6 linii; każda: `span.stream-role[data-role]` (Architect / Developer / You / Reviewer; mono, tekst + kolor `info` lub `brand` dla „You") + tekst. Jedna linia to guidance: „You → Developer: reuse the existing validator".
  - **Zakazane**: timestampy, czasy, koszty, nazwy klientów, elementy interaktywne (`a`, `button`, `form`, `input`). Mock ma `role="img"`? **Nie** — to treść tekstowa czytana normalnie jako lista.
  - Linie `overflow-wrap: anywhere`; kontener `min-width: 0`.
  - Animacja (np. subtelne pojawianie linii) tylko w `@media (prefers-reduced-motion: no-preference)`; domyślnie statycznie.

### 4.6 Hero, Comparison, UseCases, TheShift, USP (copy-only)

- Hero: eyebrow `CONTROLLED, AUDITABLE SPEC-TO-PR FACTORY`; element architektury „Tiered SpecKit: Fast-Track · Spec Lite · Full Spec" zastępuje „Complexity-based cost optimization" (nadal 5 elementów, zawijanie na mobile bez obcięcia). Brak innych zmian, animacje dot-field/parallax bez zmian.
- Comparison: 4 kolumny × 7 wierszy bez zmian struktury; kolumna asyncode.ai: „Tiered SpecKit + minModel–maxModel routing (Claude/OpenAI/Gemini)" oraz „Yes (MySQL/PostgreSQL/SQLite/MongoDB + private `*.asyncode.dev` previews)" (zachować `<code>`). Tabela dalej w kontenerze z przewijaniem poziomym na wąskich ekranach (nie łamie strony).
- UseCases/TheShift/USP: bez zmian układu; skorygować copy tylko jeśli sprzecza się z nowymi tierami / KV 78–94%.

### 4.7 `#pricing` — Platform Fee + BYOK / Managed AI (`Pricing.tsx`)

- Lead: „Every plan combines a Platform Fee with your choice of AI billing. Final pricing will be announced."
- Nad `.pricing-grid` blok `ul.pricing-model` (`aria-label="Pricing model"`), 3 elementy: **Platform Fee** (pipeline, reviews, previews, telemetry) · **BYOK** (własne klucze/CLI, AI rozliczane przez providera) · **Managed AI** (AI udostępniane i rozliczane przez asyncode.ai). Układ: 1 kol. → 3 kol. od 768px; spójne z `.multi-llm-card` (nie `.pricing-card`, by nie mylić z planem).
- Karty planów bez zmian układu; ceny `Price TBA` / `Custom`; **brak kwot, `$`, `€`**. Zmiany punktów: Starter → „Cost, token and KV-Cache telemetry per step"; Pro → „Tiered SpecKit with minModel–maxModel routing". Primary CTA tylko jeden na kartę (jak dziś; Pro ma jeden). Featured plan zachowuje istniejący wyróżnik.

## 5. Kompletność 4 stanów (strona statyczna)

| Stan | Decyzja |
| :--- | :--- |
| Loading | Brak danych asynchronicznych → brak skeletonów. Jedyny „pending" to reveal `.section-fade` (respektuje reduced motion; bez JS/IO treść jest widoczna). |
| Empty | Wszystkie listy pochodzą ze stałych o niepustej zawartości; testy pilnują liczności (3 karty, 4 kroki, 6 metryk, 4 chipy DB, 3 punkty modelu cenowego). |
| Error | Brak formularzy i wywołań sieciowych w nowych sekcjach; suwak jest sprzężony przez `clampTier` (NaN → domyślny tier 5). |
| Populated / Overflow | `min-width: 0`, `overflow-wrap: anywhere` na `<code>`/chipach/etykietach, `flex-wrap` na chipach i bandach, brak sztywnych szerokości w px. |

## 6. Dostępność (A11y)

- Każda sekcja: `aria-labelledby` wskazujące H2; listy jako `ul`/`ol` (semantyka krokowa dla review loop i stream log).
- Suwak: istniejący `<label htmlFor>`, `aria-describedby`, nowy `aria-valuetext`; widoczny `:focus-visible` (nie wyłączać `outline`).
- Dekoracyjne ikony `aria-hidden="true"`; badge „Roadmap" to tekst w DOM, nie pseudo-element.
- Kontrast: patrz §1.1 (≥ 4.5:1 tekst, ≥ 3:1 obramowania/markery aktywne w obu motywach).
- Linki nawigacji: kolejność DOM = kolejność wizualna; skip-link „Skip to content" bez zmian.
- Brak H4–H6; brak duplikatów id; brak atrybutów `style`.

## 7. Ruch (`prefers-reduced-motion`)

Każdy nowy `transition`/`animation` (hover kart, wypełnienie `.cost-kv-fill`, pojawianie linii streamu) w `@media (prefers-reduced-motion: no-preference)`. Domyślny (reduce) wariant statyczny. Dozwolone czasy: `--transition-fast` / `--transition-mid`. Brak autoplay, parallax w nowych sekcjach.

## 8. Reguły claimów (copy)

Bez wymyślonych metryk, logotypów klientów, opinii, kwot i timestampów. Dozwolone liczby: 1–10 (skala), zakresy plików `1–4 / 2–8 / 9+`, KV-Cache `78–94%`, istniejące wartości pochodne KV (spec #287), limit „2 failed fix loops". Roadmap = wyłącznie Time Points, zawsze z plakietką „Roadmap". Zabronione: „85%+", „85–90%".

## 9. Kryteria weryfikacji wizualnej (`visual_ui_review`, Desktop 1440×900 i Mobile 390×844, Light i Dark)

P0/P1 (blokery):
1. Kolejność sekcji i 7 linków nav zgodne z §2; topbar 1024/1180/1280px w jednym rzędzie, bez nakładania.
2. Suwak: Home → „Fast-Track · 1–4 files", End → „Full Spec · 9+ files"; zakresy 1–4/5–8/9–10; widoczna adnotacja „Illustrative demo…".
3. KV: 78–94% wszędzie; pasek i `Typical range: 78–94%` poprawne w obu motywach.
4. Plakietka „Roadmap" przy Time Points widoczna i czytelna (Light + Dark).
5. Brak poziomego scrolla w `#speckit`, `#review`, `#telemetry`, `#live-stream`, `#pricing` przy 320/390/768/1440px.
6. Kontrast akcentów ≥ AA, aktywny stan rozróżnialny bez koloru.
7. Pricing: Platform Fee + BYOK / Managed AI, brak kwot.
8. Brak błędów w konsoli.

P2 (nie blokują): drobne różnice odstępów, rytm typograficzny, mikro-animacje.

## 10. Mapowanie na pliki

| Plik | Zakres |
| :--- | :--- |
| `src/styles/tokens.css` | tokeny `--color-accent-*` (+ `-soft`) w obu motywach |
| `src/styles/sections.css` | bloki: `#speckit`, model range, `#review`, `#telemetry`, `#live-stream`, pricing model, `.cost-annotation`, `.cost-kv-*` 78–94, kompaktowy topbar do 1279px |
| `src/components/TieredSpecKit.tsx`, `ReviewAudit.tsx`, `LiveAgentStream.tsx`, `cost-control/ModelRangeCard.tsx` | nowe |
| `src/components/ProductVisuals.tsx`, `Pricing.tsx`, `Hero.tsx`, `Comparison.tsx`, `cost-control/TierControl.tsx`, `KvCacheMeter.tsx` | zmiany wg §4 |
| `src/constants/costControl.tsx`, `navigation.ts`, `App.tsx` | dane / nawigacja / kolejność |
