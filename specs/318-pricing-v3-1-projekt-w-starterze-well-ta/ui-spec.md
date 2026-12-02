# UI Spec #318: Pricing v3 — 1 projekt w Starterze, Well-Tailored Agents, Full Telemetry, pogrupowana tabela per tier

Kontrakt wizualny i interakcyjny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu (English US) jest kanoniczne w `spec.md` (FR-001…FR-006); ten dokument go nie zmienia, tylko opisuje wygląd i zachowanie. Bazą jest `specs/314-pricing-v2-model-flat-team-fee-starter-t/ui-spec.md` (a przez niego #313): przełącznik, odblask, pasek AI, język wizualny kart — **bez zmian**. Gdy ten dokument doprecyzowuje `plan.md` / `tasks.md`, obowiązuje ten dokument; każde takie miejsce jest wypisane w §12.

**Ceny:** w zgłoszeniu znaki `$` zostały utracone (patrz `spec.md`, „Uwaga interpretacyjna”). Kanoniczne wartości w UI: `$49`, `$149`, `$399`, `from $999`; kolumny tabeli `Starter ($49)`, `Team ($149)`, `Agency / Scale ($399)`, `Enterprise (Custom)`. Ceny i pakiety doładowań się nie zmieniają.

## 1. Kierunek

- **Prosto, nowocześnie, monochromatycznie (editorial).** Te same tokeny co reszta strony: `--color-bg-card`, obramowania `1px`, `--radius-lg`, siatka 4/8 px, mono eyebrow. Jedyny kolorowy akcent to `--color-accent-brand`, w tych samych miejscach co w #314 (badge/ramka/poświata karty Team, pasek `inset` nad nagłówkiem kolumny Team). Żadnych nowych kolorów.
- **Hierarchia czytania:** lead → przełącznik AI → 4 ceny z notką flat fee → opis → punkty → CTA → pasek AI → tabela „Compare plans” → pasek „All plans include”.
- **Karta jest streszczeniem, tabela jest pełną odpowiedzią.** Karty pokazują 4–8 punktów (przyrost planu), tabela 36 wierszy w 7 grupach. Żadna informacja z karty nie może być sprzeczna z tabelą (np. Starter = `1 project` w obu).
- **Karty są teraz lżejsze:** blok `AI Usage` znika z kart. Informację o rozliczeniu AI niesie wyłącznie przełącznik + `pricing-ai-bar`. Przełącznik nadal zmienia tylko pasek; karty i tabela są statyczne.
- **Zakazy (jak w #313/#314):** nowe hexy i tokeny, gradienty poza istniejącą allowlistą, atrybut `style`, H4–H6, nowe zależności (także do tabel/ikon), kolorowe tła kart, publiczny procent narzutu Managed AI.

## 2. Układ

### 2.1 Desktop ≥1200px (`1440x900`)

```
PRICING
Plans for every stage of your backlog.
**Flat fee per organization, not per seat.** Pick the plan …          (lead, max 680px)

╭──────────────────────╮
│ ▐ BYOK ▌ Managed AI  │  Plan prices stay the same. Only how you pay for AI changes.
╰──────────────────────╯
┌ Starter ───────┐ ┌ Team ──[MOST POPULAR]┐ ┌ Agency / Scale ┐ ┌ Enterprise / Self-Hosted ┐
│ $49 / month    │ │ $149 / month         │ │ $399 / month   │ │ from $999 / month        │
│ Flat team fee… │ │ Flat team fee…       │ │ Flat team fee… │ │ Custom contract · flat…  │
│ description    │ │ description          │ │ description    │ │ description              │
│ ✓ point …      │ │ Everything in St…,   │ │ Everything in  │ │ Everything in Agency /   │
│ ✓ point …      │ │   plus:              │ │ Team, plus:    │ │ Scale, plus:             │
│                │ │ ✓ point … (×7)       │ │ ✓ point … (×6) │ │ ✓ point … (×5)           │
│ [Get started]  │ │ [Get started]        │ │                │ │                          │
│ (Book a demo)  │ │ (Book a live demo)   │ │ [Book a demo]  │ │ [Contact sales]          │
└────────────────┘ └──────────────────────┘ └────────────────┘ └──────────────────────────┘
┌ AI USAGE · BYOK │ ● Bring your own …      ● Keys encrypted …   ┐      ← .pricing-ai-bar (bez zmian)
└────────────────────────────────────────────────────────────────┘
                                  (48px)
Compare plans                                                        (h3)
┌────────────────────────┬─────────┬═══════════┬─────────────┬────────────┐
│ Feature                │ Starter │ Team      │ Agency /    │ Enterprise │  ← thead sticky-left 1. kol.
│                        │ ($49)   │ ($149)    │ Scale ($399)│ (Custom)   │
├────────────────────────┴─────────┴═══════════┴─────────────┴────────────┤
│ SCALE & LIMITS                                                          │  ← wiersz grupy (eyebrow)
├────────────────────────┬─────────┬═══════════┬─────────────┬────────────┤
│ Projects (repositories)│ 1       │ Up to 10  │ Unlimited   │ Unlimited  │
│ Flat team fee …        │ ✓ Yes   │ ✓ Yes     │ ✓ Yes       │ ✓ Yes      │
│ Automatic Epic split…  │ —       │ —         │ ✓ Yes       │ ✓ Yes      │
│ … 7 grup, 36 wierszy                                                    │
└─────────────────────────────────────────────────────────────────────────┘
┌ All plans include: Encrypted secrets at rest · Configurable per-FR … ┐   ← footnote
└──────────────────────────────────────────────────────────────────────┘
```

- Karty: 4 kolumny, gap 24, padding 24 (siatka #313). Wiersze karty (subgrid ≥640px): head, cena, opis, punkty, CTA = **5** (`grid-row: span 5`, wcześniej 6). CTA przyklejone do dołu karty (`align-self: end`), również gdy subgrid niedostępny (`margin-top: auto` w kolumnowym flex fallbacku).
- Wysokość: Team ma 8 punktów (najdłuższa lista), Starter 6, Agency 7, Enterprise 6. Subgrid wyrównuje wiersze, więc CTA we wszystkich kartach leży na jednej linii; karty o krótszej liście mają pustą przestrzeń nad CTA — akceptowalne, bez wypełniaczy.
- Tabela: kontener `1200px`; pierwsza kolumna 32%, cztery kolumny planów po 17% (≈ 163px każda). Mieści się bez scrolla.

### 2.2 Tablet 768–1199px

- Karty 2 × 2, padding 32. Kolejność DOM: Starter, Team, Agency, Enterprise (bez zmian).
- Tabela: ≥1024px bez scrolla; 768–1023px `font-size: var(--text-xs)`, padding komórek `var(--space-12) var(--space-8)`, `min-width: 760px` — jeśli kontener jest węższy niż 760px, pojawia się scroll poziomy **w kontenerze**.

### 2.3 Mobile <768px (`390x844`, minimum 320/375px)

- Karty 1 kolumna (<640px), gap 16, padding 24. Przełącznik `display: grid`, opcje `min-height: 44px` (jak #313).
- **Tabela zachowuje klasyczny układ kolumnowy** i przewija się **poziomo wyłącznie wewnątrz `.pricing-compare-wrap`** (`overflow-x: auto`, `table min-width: 760px`). Układ „wiersz jako karta” z #314 jest usunięty (36 wierszy × 4 plany jako karty dałoby ok. 25 ekranów).
- Pierwsza kolumna jest przyklejona (`position: sticky; inset-inline-start: 0`), więc nazwa funkcji zawsze widoczna podczas przewijania. Na 390px kolumna ma szerokość ok. 160px (patrz §6.3), co zostawia ~230px na widoczne kolumny planów; użytkownik widzi 1,5 kolumny i wie, że może przewijać (ucięta kolumna = afordancja, §6.7).
- Strona **nie** ma poziomego overflow: scrolluje tylko kontener; wszystkie przodki `min-width: 0`.

## 3. Header, lead i przełącznik

Bez zmian względem #314: eyebrow `PRICING`, H2, lead (`Flat fee per organization, not per seat.` w `<strong>`), przełącznik `role="radiogroup"` z `aria-label="AI billing"`, hint. Zachowują się: roving tabindex, Arrow/Home/End, `data-ai-mode` na `section`, sliding `::before`, cross-fade bez skoku układu, fokus `outline: 2px solid var(--color-accent)`.

## 4. Karta planu

### 4.1 Cena i notka

| Plan | `.pricing-price-amount` | `.pricing-price-period` | `.pricing-price-note` (`priceNote`) |
| :--- | :--- | :--- | :--- |
| Starter | `$49` | `/ month` | `Flat team fee · never per-seat` |
| Team | `$149` | `/ month` | `Flat team fee · never per-seat` |
| Agency / Scale | `$399` | `/ month` | `Flat team fee · never per-seat` |
| Enterprise / Self-Hosted | `from $999` | `/ month` | `Custom contract · flat team fee` |

- Styl notki bez zmian (#314 §4.1): `flex: 0 0 100%`, `--text-small`, `--color-fg-subtle`, własny wiersz pod kwotą. Notka Enterprise jest dłuższa o ok. 3 znaki niż pozostałe — przy 210px zawija się do 2 linii; subgrid wyrównuje wiersz ceny we wszystkich kartach, więc brak skoku wyrównania.
- `from $999` pozostaje jednym tekstem w `.pricing-price-amount` (kontrakt testów).

### 4.2 Punkty

- Mechanizm bez zmian: `li.pricing-point` z ikoną check (`StrokeIcon` 18px, `--color-accent-brand`) i `span.pricing-point-text`. Punkt kończący się `:` → `pricing-point--intro` bez ikony, `font-weight: 600`, `--color-fg`.
- **Długość punktów rośnie** (do ~120 znaków, np. Time Points w Team). Wymagania: `overflow-wrap: anywhere`, `min-width: 0` na `.pricing-point-text`, `line-height: 1.5`, ikona wyrównana do pierwszej linii (`margin-top` ≈ 2px / `flex-shrink: 0`), gap między punktami `var(--space-12)`. Przy 210px treści punkt Time Points zawija się do ~6 linii — akceptowalne, nie obcinamy tekstu (`line-clamp` zabroniony — testy sprawdzają pełny tekst).
- Tekst zawierający `·` (U+00B7), `—` (U+2014), `–` (U+2013), `&`, `*.asyncode.dev` renderowany dosłownie (w JSX: `*` bez ucieczki jest bezpieczne; `&` jako `&` w stringu, nie w literale JSX).
- Tekst punktu z kodem (`.specify/memory/constitution.md`, `spec.md`, `*.asyncode.dev`) **nie** dostaje osobnej stylizacji `<code>` — punkty są zwykłymi stringami (kontrakt testów: tekst dosłowny w `.pricing-point-text`). Długie ścieżki łamie `overflow-wrap: anywhere`.

### 4.3 CTA

| Plan | Primary | Secondary |
| :--- | :--- | :--- |
| Starter | `Get started` → `https://panel.asyncode.ai` | `Book a live demo` → `#contact` |
| Team | `Get started` → `https://panel.asyncode.ai` | `Book a live demo` → `#contact` |
| Agency / Scale | `Book a live demo` → `#contact` | — |
| Enterprise / Self-Hosted | `Contact sales` → `#contact` | — |

- Na każdej karcie dokładnie **jeden** primary (`cta-btn`), reszta `cta-btn-secondary` (Filar 3). Brak akcji destrukcyjnych.
- `.pricing-actions`: `display: flex; flex-direction: column; gap: var(--space-8)`; przyciski `width: 100%`, `min-height: 44px`. Primary zawsze nad secondary. Link zewnętrzny `https://panel.asyncode.ai` bez `target="_blank"` (jak #314, zmiana zakresu poza FR).
- Każdy CTA zachowuje `aria-describedby` = id nagłówka karty; widoczny `:focus-visible` z istniejącego stylu przycisków.
- Wizualny wpływ: karty Starter i Team mają 2 przyciski (wyższy wiersz CTA), Agency i Enterprise 1. Subgrid ustawia wspólną wysokość wiersza; pojedynczy przycisk jest przyklejony do **dołu** (`align-self: end`), żeby linia dolna przycisków była wspólna.

### 4.4 Usunięty blok `AI Usage`

- Z kart znika `div.pricing-ai-usage` wraz z etykietą i `.pricing-ai-swap`. CSS: usunąć reguły `.pricing-ai-usage*` i `.pricing-ai-usage .pricing-ai-swap*`. Zostają **tylko** reguły `.pricing-ai-swap` używane w pasku (`.pricing-ai-bar .pricing-ai-swap`), w tym cross-fade i `prefers-reduced-motion`. Klasa `.pricing-ai-usage-label` jest nadal używana w pasku — zostaje.
- W kartach nie ma `[data-ai-variant]`; w sekcji są dokładnie 2 (w pasku).

### 4.5 Pozostałe

Odblask `usePricingGlow` na `ul.pricing-grid` (`::before`, `--pricing-glow-*`), plakietka `Most popular` i obramowanie Team, `--radius-lg`, hover, `prefers-reduced-motion` — **bez zmian**. Nazwy planów zawijają się (`overflow-wrap: anywhere`) obok badge (`flex-wrap`).

## 5. Pasek AI

Bez zmian treści i zachowania (`barLines`, `aria-live="polite"`, cross-fade, `$50 / $100 / $250`). Po usunięciu `AI Usage` z kart pasek jest **jedynym** miejscem z opisem BYOK / Managed AI, więc:

- Nie zmniejszamy go ani nie ukrywamy na mobile.
- Wysokość = wyższy wariant (grid stack) → CLS 0 przy przełączeniu. Przełączenie nie przesuwa tabeli ani paska „All plans include”.
- Karty i tabela pozostają identyczne w DOM przed/po przełączeniu (kontrakt testu).

## 6. Tabela „Compare plans”

### 6.1 Struktura DOM (kontrakt `spec.md` FR-003)

```
div.pricing-compare
├─ h3#pricing-compare-heading.pricing-compare-heading          "Compare plans"
├─ div.pricing-compare-wrap[role=region][aria-labelledby=pricing-compare-heading][tabindex=0]
│   └─ table.pricing-compare-table[aria-labelledby=pricing-compare-heading]
│       ├─ thead > tr > th[scope=col] "Feature" + 4 × th[scope=col] (.pricing-compare-plan + .pricing-compare-price)
│       └─ 7 × tbody.pricing-compare-group
│           ├─ tr.pricing-compare-group-row > th[scope=rowgroup][colspan=5]  (tytuł grupy)
│           └─ N × tr > th[scope=row] + 4 × td[data-value=yes|none|text]
└─ p.pricing-compare-footnote   (<strong>All plans include:</strong> …)
```

- Nagłówek kolumny planu: dwa `span` — nazwa (`--color-fg`, 600) i cena w nawiasach (`--color-fg-muted`, 400, `tabular-nums`). Tekst znormalizowany: `Starter ($49)`, `Team ($149)`, `Agency / Scale ($399)`, `Enterprise (Custom)`. Dla `Enterprise` w kolumnie skracamy nazwę z `Enterprise / Self-Hosted` do `Enterprise` (zgodnie z `spec.md`). Na szerokości kolumny ≈ 160px cena zawija się pod nazwę (`display: block` dla `.pricing-compare-price`).
- `th[scope=col]` „Feature” jest **widoczny** (nie `visually-hidden`, zmiana względem #314) — pierwsza kolumna jest przyklejona i potrzebuje etykiety.
- Kolumna Team: klasa `pricing-compare-featured` na `th` i `td`.
- Brak `data-label`, brak inline `style`, brak H4–H6.

### 6.2 Kontener i tabela

| Element | Wartość |
| :--- | :--- |
| `.pricing-compare` | `margin-top: var(--space-48)` (≤639px: `var(--space-40)`) |
| `.pricing-compare-heading` | bez zmian (`--text-h3`, 600, `--lh-subhead`) |
| `.pricing-compare-wrap` | `min-width: 0; max-width: 100%; overflow-x: auto; overflow-y: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background-color: var(--color-bg-card); -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain` |
| `.pricing-compare-table` | `width: 100%; min-width: 760px; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: var(--text-small); line-height: 1.5; overflow-wrap: anywhere; font-variant-numeric: tabular-nums` |
| `:focus-visible` na wrap | `outline: 2px solid var(--color-accent); outline-offset: 2px` (jak `.pricing-ai-option`) |

Uzasadnienie `border-collapse: separate`: przy `collapse` obramowania komórek sticky „znikają” podczas scrolla (znana wada) — każda komórka dostaje własny `border-bottom: 1px solid var(--color-border)`. `min-width: 760px` jest jedyną sztywną szerokością w px i jest świadoma: gwarantuje czytelność kolumn; scroll jest ograniczony do kontenera.

`overflow-x: auto` wraz z `overflow-y: hidden` ucina `outline` i `box-shadow` dzieci przy krawędzi — dlatego focus ring jest na samym wrap (offset wewnątrz: `outline-offset: -2px`, aby nie był ucinany przez sekcję). **Użyć `outline-offset: -2px`** dla `.pricing-compare-wrap:focus-visible`.

### 6.3 Komórki

| Element | Wartość |
| :--- | :--- |
| `th`, `td` | `padding: var(--space-12) var(--space-16); text-align: left; vertical-align: top; border-bottom: 1px solid var(--color-border)` (≈48px wysokości przy 1 linii; z 36 wierszami tabela ma ok. 2 000px — dlatego gęstość 12/16, nie 16/16) |
| Szerokości | `thead th:first-child` i `tbody th[scope=row]`: `width: 32%` (min ≈ 243px przy 760px); pozostałe 4 kolumny równo po 17% |
| `thead th` | `background-color: var(--color-bg-soft); color: var(--color-fg); font-weight: 600; vertical-align: bottom` |
| `tbody th[scope=row]` | `color: var(--color-fg); font-weight: 500` |
| `td` | `color: var(--color-fg-muted)` |
| `.pricing-compare-featured` | `background-color: var(--color-bg-card-hover)`; `th` w `--color-fg` |
| `thead th.pricing-compare-featured` | `box-shadow: inset 0 2px 0 var(--color-accent-brand)` (jednolity kolor) |
| Ostatni wiersz ostatniej grupy | `border-bottom: 0` |
| Hover | brak (tabela nie jest interaktywna) |

**Sticky pierwsza kolumna:** `thead th:first-child, tbody th[scope=row] { position: sticky; inset-inline-start: 0; z-index: 1; }`. Tło **nieprzezroczyste** z tokenu: `thead th:first-child` → `--color-bg-soft`, `tbody th[scope=row]` → `--color-bg-card`; prawa krawędź `border-right: 1px solid var(--color-border)` jako separator od przewijanej treści. Nagłówek `thead th` ma `z-index: 2` dla przecięcia (jeśli thead kiedykolwiek będzie sticky-top — obecnie nie jest; nie dodajemy sticky-top, bo kontener ma własny scroll tylko w poziomie).

**Szerokość pierwszej kolumny na wąskich ekranach:** przy `min-width: 760px` kolumna ma 243px, co na 390px zjada ~62% widoku. Dla `max-width: 767px` zmienić na `width: 160px` (`min-width: 160px; max-width: 160px`) i zmniejszyć padding do `12px`; kolumny planów `min-width: 132px`. Wtedy tabela ma `160 + 4×132 = 688px` i nadal jest ≥ `760px` dzięki `min-width` tabeli (kolumny rozciągają się równo). To jedyny wyjątek mobile dla szerokości.

### 6.4 Wiersz grupy

`tr.pricing-compare-group-row > th[scope=rowgroup][colspan=5]`:

- Tło `--color-bg-soft`; `color: var(--color-fg)` (nie `fg-subtle` — nagłówek sekcji musi mieć kontrast ≥4.5:1 na tle `bg-soft`); `font-family: var(--font-mono); font-size: var(--text-eyebrow); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase`; `padding: var(--space-12) var(--space-16)`.
- `position: sticky; inset-inline-start: 0` — wiersz grupy ma szerokość całej tabeli (760px), a sticky sprawia, że etykieta nie ucieka z widoku przy scrollu (tekst zaczyna się od lewej krawędzi).
- `border-top: 1px solid var(--color-border)` oraz `border-bottom` — oddzielenie grup. Pierwsza grupa bez `border-top` (granica = ramka wrap).
- Tytuł grupy jest zawijany (`overflow-wrap: anywhere`), choć najdłuższy tytuł (`Telemetry & Full Optimization (AI FinOps)`, ~45 znaków uppercase) mieści się w 760px.
- Brak sticky pionowego: grupy się nie „przyklejają” do góry.

### 6.5 Zawartość komórek (`data-value`)

| Typ | Render | Styl |
| :--- | :--- | :--- |
| `yes` | `span.pricing-compare-check[aria-hidden=true]` z `StrokeIcon` (16px, ścieżka check taka sama jak w punktach kart) + tekst `Yes` | `color: var(--color-fg)`; ikona `--color-accent-brand`; `display: inline-flex; align-items: center; gap: var(--space-4)`; `font-weight: 500` |
| `none` | `span[aria-hidden=true]` `—` + `span.visually-hidden` `Not included` | `color: var(--color-fg-subtle)`; kreska U+2014 |
| `text` | tekst dosłowny (`Up to 10`, `Unlimited`, `Built-in`, `Self-Hosted`, `Own VPC / On-prem`, `Multi-client + Spectator / PO`…) | `color: var(--color-fg-muted)`; w kolumnie Team `--color-fg` |

- Ikona i tekst `Yes` nie opierają się na samym kolorze (check + słowo). `—` ma ukryty odpowiednik tekstowy dla czytników ekranu.
- Ikona check w komórkach jest tego samego rozmiaru optycznego i `stroke-width` co w punktach kart (spójność ikonografii); `aria-hidden`.
- Komórki `text` o długich wartościach (`Multi-client + Spectator / PO`, `Full RBAC + SSO / SAML`, `Dedicated + SLA`) zawijają się w 2 linie przy ≈ 130–160px; to dopuszczalne. Wiersz rośnie, nie wychodzi poza komórkę (`overflow-wrap: anywhere`).
- Etykiety funkcji z kodem (`spec.md`, `.specify/memory/constitution.md`, `*.asyncode.dev`, `minModel–maxModel`) zawijane `overflow-wrap: anywhere`; dosłowne (bez `<code>`).
- Lead `Yes` w wierszach „Flat team fee” i „Encrypted secrets at rest (API keys & Git tokens)” — nie wyróżniamy wizualnie; AC-3 sprawdza tekst `Yes` w 4 kolumnach.

### 6.6 Dostępność tabeli

- Natywna `<table>`; `th[scope=col]`, `th[scope=rowgroup]`, `th[scope=row]`; nazwa tabeli przez `aria-labelledby`.
- Wrap: `role="region"`, `aria-labelledby="pricing-compare-heading"`, `tabindex="0"` — tylko po to, by użytkownik klawiatury mógł przewijać poziomo strzałkami (WCAG 2.1.1). Widoczny `:focus-visible`. Dokładnie **jeden** dodatkowy stop Tab w sekcji (po CTA kart, przed linkami dalszymi).
- Kontrast (tylko istniejące tokeny): `--color-fg-muted` na `--color-bg-card` i `--color-bg-card-hover` ≥4.5:1 w obu motywach (dark `#e4e4e7` na `#18181b` / `#27272a`; light `#334155` na `#fff` / `#f1f5f9`). `--color-fg-subtle` (`—`, ukryte „etykiety” nie wchodzą w grę) na `--color-bg-card` ≥4.5:1 (dark ≈10:1, light ≈5.9:1). Nagłówki grup `--color-fg` na `--color-bg-soft` ≥ 15:1.
- Kolumna Team jest wyróżniona tłem i paskiem, ale nie wyłącznie kolorem: nagłówek `Team` jest w DOM, a na karcie jest badge `Most popular`. W `forced-colors: active` pasek `inset box-shadow` znika — dodać `border-top: 2px solid CanvasText` dla `thead th.pricing-compare-featured` (rekomendacja P2).
- `prefers-reduced-motion`: tabela bez animacji; scroll bez `scroll-behavior: smooth`.

### 6.7 Afordancja scrolla na mobile

- Gdy tabela jest szersza niż kontener (<~760px), wrap pokazuje prawą krawędź ucinającą kolumnę (naturalna afordancja). **Bez** gradientów-cieni (zakaz gradientów poza allowlistą) i bez JS.
- Pod nagłówkiem `Compare plans` na ≤767px wyświetlamy `p.pricing-compare-hint` (`--text-small`, `--color-fg-subtle`, `margin: 0 0 var(--space-12)`) o treści: `Swipe sideways to compare all plans.` Na ≥768px `display: none`. Element jest `aria-hidden="true"` (informacja pomocnicza dla użytkownika dotykowego; czytnik ekranu i klawiatura mają region z fokusem). **To jedyny dodatkowy tekst spoza `spec.md` — wymaga dodania w `tasks.md` (§12, pkt 3).** Jeśli Developer uzna to za zmianę zakresu, element można pominąć (P2, nie bloker).

## 7. Pasek „All plans include” (`p.pricing-compare-footnote`)

- Tekst (po normalizacji spacji): `All plans include: Encrypted secrets at rest · Configurable per-FR cost cap · Zero charges for failed infrastructure runs.` — `All plans include:` w `<strong>` (`--color-fg`, 600).
- Styl spójny z `pricing-ai-bar`: `margin: var(--space-16) 0 0; padding: var(--space-16) var(--space-24); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background-color: var(--color-bg-card); font-size: var(--text-small); line-height: 1.5; color: var(--color-fg-muted); overflow-wrap: anywhere; min-width: 0`. Na ≤639px `padding: var(--space-16)`.
- Poza kontenerem scrolla (nie przewija się razem z tabelą), pełna szerokość kontenera, 2–3 linie na mobile, 1–2 na desktopie. Separator `·` U+00B7. Szerokość wiersza tekstu ≤ ~110 znaków — akceptowalne dla jednozdaniowego paska.

## 8. Stany (Filar 2)

Sekcja jest statyczna (dane w kodzie, render synchroniczny):

| Stan | Kontrakt |
| :--- | :--- |
| Loading / Pending | **N/A** — brak fetchu; tryb `BYOK` od pierwszej klatki. CTA to linki (brak „podwójnego wysłania”). |
| Empty | **N/A** — 4 plany, 7 grup i 36 wierszy są stałe; typy `Record<PricingPlanId, PricingComparisonCell>` wymuszają komplet komórek (brak pustej komórki: zawsze `Yes`, `—` lub tekst). |
| Error | **N/A** dla danych; nieobsługiwane klawisze w radiogroup nic nie robią (jak #313). |
| Populated / Overflow | Karty: `overflow-wrap: anywhere`, `min-width: 0`, najdłuższe punkty zawijają się. Tabela: `table-layout: fixed` + `overflow-wrap: anywhere`, scroll poziomy tylko w `.pricing-compare-wrap`. Długi tekst w komórce nie rozpycha kolumny (`fixed`). Wysokość tabeli rośnie liniowo (36 wierszy), bez wewnętrznego scrolla pionowego. |

## 9. Responsywność (podsumowanie)

| Breakpoint | Karty | Pasek AI | Tabela |
| :--- | :--- | :--- | :--- |
| ≥1200px | 4 kolumny, padding 24 | 2 kolumny (label \| lista 2×N) | 5 kolumn (32% + 4×17%), `--text-small`, bez scrolla |
| 1024–1199px | 2 kolumny, padding 32 | jak wyżej | jak wyżej (bez scrolla przy kontenerze ≥760px) |
| 768–1023px | 2 kolumny | label nad listą | `--text-xs`, padding 12/8, scroll tylko jeśli kontener <760px |
| 640–767px | 2 kolumny | jak wyżej | scroll w kontenerze, 1. kolumna 160px, hint widoczny |
| <640px | 1 kolumna, gap 16 | padding 20 | scroll w kontenerze, `.pricing-compare` margin-top 40, footnote padding 16 |

- Weryfikowane szerokości: 320, 375, 390, 768, 1024, 1440. Na żadnej `document.documentElement.scrollWidth` nie przekracza `clientWidth`.
- Usunąć z CSS blok `@media (max-width: 767px)` z układem „wiersz jako karta” (`display: block` na `table/tbody/tr/th/td`, `thead` ukryty, `td::before attr(data-label)`) oraz regułę `tbody tr:first-child td { font-weight: 600 }` (wiersz „Price” już nie istnieje).

## 10. Motyw i ruch

- Wyłącznie tokeny z `src/styles/tokens.css`: `--color-bg-soft`, `--color-bg-card`, `--color-bg-card-hover`, `--color-border`, `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`, `--color-accent`, `--color-accent-brand`, `--space-*`, `--radius-*`, `--text-*`, `--font-mono`. Dark i Light działają automatycznie przez `:root[data-theme]`. Zero surowych hexów, zero gradientów, zero `style`.
- Ruch: tylko istniejące przejścia (przełącznik, cross-fade, odblask). Tabela i footnote bez animacji, bez nowych `@keyframes`.

## 11. Copy deck

- Kanoniczne teksty: `spec.md` FR-001 (plany, ceny, notki, punkty, CTA), FR-003 (tabela: 7 grup, 36 wierszy, `Compare plans`, `Feature`), FR-005 (footnote), FR-002/FR-006 (zakazy).
- Zasady: angielski (US); separator `·` = U+00B7 ze spacjami; zakres `1–10` z U+2013; myślnik w `Time Points) — Before vs. After` to U+2014; `—` (brak funkcji) U+2014. Brak kropki na końcu notek cen; kropka na końcu footnote jest częścią treści.
- Brak publicznego % narzutu Managed AI. Jedyny `%` w sekcji: `0% markup` (BYOK: pasek AI + wiersz tabeli „BYOK commercial API keys (0% markup) / Managed Credits”).
- Brak w UI: `1–2 projects`, `1–2 repos`, `1–2`, `+25%`, `$20`, `Typical PR cost`, `Platform Fee`, `Provider API rates`, `Prepaid AI Wallet`, plan `Pro`.

## 12. Doprecyzowania względem `plan.md` / `tasks.md`

1. **Szerokość kolumn:** pierwsza kolumna 32%, plany 4 × 17% (zgodnie z `plan.md`); dodatkowo na ≤767px pierwsza kolumna ma stałe 160px (§6.3), żeby nie zjadała 62% ekranu.
2. **`border-collapse: separate; border-spacing: 0`** zamiast `collapse` (obramowania komórek sticky) oraz `border-right` na przyklejonej kolumnie (§6.3).
3. **Hint przewijania na mobile** `p.pricing-compare-hint` `Swipe sideways to compare all plans.` (§6.7) — jedyny tekst spoza `spec.md`, `aria-hidden`, widoczny tylko ≤767px. Opcjonalny (P2): jeśli pominięty, nie jest to bloker.
4. **Nagłówek `Feature` widoczny** (w #314 był `visually-hidden`) — pierwsza kolumna jest sticky i potrzebuje etykiety (§6.1).
5. **Focus ring wrap:** `outline-offset: -2px`, bo `overflow` ucina zewnętrzny offset (§6.2).
6. **Subgrid:** `span 5` zamiast `span 6`; usunięcie reguł `.pricing-ai-usage*`, zachowanie `.pricing-ai-bar .pricing-ai-swap*` (§4.4).
7. **Wiersz grupy sticky-left** (§6.4) i brak sticky-top.
8. **Ceny `$`**: UI używa `$49 / $149 / $399 / from $999` zgodnie z `spec.md`; brak zmian względem #314.

Testy z `tasks.md` pozostają ważne; żaden selektor ani tekst używany tam nie został zmieniony (klasy nowe: `pricing-compare-plan`, `pricing-compare-price`, `pricing-compare-group`, `pricing-compare-group-row`, `pricing-compare-check`, `pricing-compare-hint`, `pricing-compare-footnote`).

## 13. Kryteria `visual_ui_review`

**Blokery P0/P1 (`CHANGES_REQUESTED`):**
- Brak jednej z 4 kart, zła cena/kolejność, brak `/ month`, Team bez badge `Most popular` lub akcentowej ramki, badge na innej karcie.
- Starter z `1–2 projects` / `1–2 repos` gdziekolwiek; Starter ≠ `1 project` w karcie lub w wierszu `Projects (repositories)`.
- Na karcie pozostał blok `AI Usage` albo `[data-ai-variant]`; przełączenie BYOK ↔ Managed AI zmienia cokolwiek poza paskiem AI (karty, tabela, footnote) lub powoduje skok układu.
- Tabela: brak któregokolwiek z 7 grup, 36 wierszy lub 4 planów; `Encrypted secrets at rest` ≠ `Yes` w 4 kolumnach; `Config Checkpoints (Time Points)` ≠ `—` | `Yes` | `Yes` | `Yes`; pusta komórka; brak `th[scope]`; brak `Not included` przy `—`.
- Poziomy scroll **strony** lub treść wychodząca poza kontener przy `1440x900`, `390x844`, 375 i 320px; scroll poziomy poza `.pricing-compare-wrap`; przyklejona kolumna z przezroczystym tłem (treść prześwituje).
- Nieczytelność w którymkolwiek motywie (kontrast <4.5:1 nagłówków grup, `—`, `Yes`, kolumny Team), nowe hexy/gradienty/`style`/H4–H6.
- Brak footnote `All plans include: …` lub błędna treść.
- Regresja #313: przełącznik nieobsługiwalny z klawiatury, brak ARIA, niewidoczny fokus, odblask nie działa lub reaguje przy reduced-motion/dotyku; wrap tabeli bez widocznego `:focus-visible`.
- Publiczny procent narzutu Managed AI lub stare teksty (§11).

**P2 (tylko w „Szczegółowej analizie”):** hint przewijania, `forced-colors` dla paska Team, mniejszy „from” w cenie Enterprise, drobne różnice wysokości pustej przestrzeni nad CTA w kartach, tło kolumny Team w Light (`#f1f5f9` vs `#fff`) subtelne, brak `target="_blank"` przy `panel.asyncode.ai`.

**Manualny podgląd (Dark + Light):** 375 / 768 / 1024 / 1440 — brak scrolla strony, sticky 1. kolumna czytelna, grupy odróżnione, karta Team wyróżniona, CTA na wspólnej linii dolnej, cross-fade paska bez przesunięcia tabeli.
