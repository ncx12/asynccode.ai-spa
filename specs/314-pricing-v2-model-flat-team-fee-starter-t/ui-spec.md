# UI Spec #314: Pricing v2 — Flat Team Fee, 4 plany, tabela porównawcza

Kontrakt wizualny i interakcyjny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu jest po angielsku i jest kanoniczne w `spec.md` (FR-001…FR-004); ten dokument go nie zmienia, tylko opisuje, jak ma wyglądać i działać. Bazą jest `specs/313-pricing-4-plany-z-cenami-przelacznik-byo/ui-spec.md` (przełącznik, karta, cross-fade, odblask: **bez zmian**). Gdy ten dokument doprecyzowuje `plan.md` / `tasks.md`, obowiązuje ten dokument; każde takie miejsce jest wypisane w §11.

## 1. Kierunek

- **Prosto, nowocześnie, monochromatycznie.** Ten sam język co reszta strony: powierzchnie `--color-bg-card`, obramowania `1px`, `--radius-lg`, siatka 4/8 px, mono eyebrow. Jedyny kolorowy akcent to `--color-accent-brand`. W nowych elementach pojawia się tylko w jednym miejscu: cienki górny pasek nagłówka kolumny Team w tabeli (obok istniejących: plakietka, obramowanie i poświata karty Team).
- **Hierarchia czytania:** (1) lead „Flat fee per organization, not per seat” → (2) przełącznik AI → (3) 4 ceny w jednej linii, każda z notką flat fee → (4) przyrost planu („Everything in …, plus:”) → (5) AI Usage → (6) CTA → (7) pasek AI → (8) tabela „Compare plans” do szybkiego porównania.
- **Cena to kotwica.** Przełącznik nadal zmienia wyłącznie treść AI (karty + pasek). Tabela i ceny stoją w miejscu.
- **Zakazy (jak w #313):** nowe hexy i tokeny, gradient poza istniejącą allowlistą, atrybut `style`, H4–H6, nowe zależności (także do tabel), kolorowe tła kart, publiczny procent narzutu Managed AI.

## 2. Układ

### 2.1 Desktop ≥1200px (`1440x900`)

```
PRICING
Plans for every stage of your backlog.
**Flat fee per organization, not per seat.** Pick the plan that fits your team, then choose …   (lead, max 680px)

╭────────────────────────╮
│ ▐ BYOK ▌  Managed AI   │  Plan prices stay the same. Only how you pay for AI changes.
╰────────────────────────╯
┌ Starter ─────┐ ┌ Team ─[MOST POPULAR]┐ ┌ Agency / Scale ┐ ┌ Enterprise / Self-Hosted ┐
│ $49 / month  │ │ $149 / month   ✦    │ │ $399 / month   │ │ from $999 / month        │
│ Flat fee per │ │ Flat fee per org…   │ │ Flat fee per…  │ │ Flat fee per org…        │  ← notka (§4.1)
│ description  │ │ description         │ │ description    │ │ description              │
│ ✓ point …    │ │ Everything in St…,  │ │ Everything in  │ │ Everything in Agency,    │  ← intro bez ikony (§4.2)
│              │ │   plus:             │ │   Team, plus:  │ │   plus:                  │
│              │ │ ✓ point …           │ │ ✓ point …      │ │ ✓ point …                │
│ ──────────── │ │ ─────────────────── │ │ ────────────── │ │ ──────────────────────── │
│ AI USAGE     │ │ AI USAGE            │ │ AI USAGE       │ │ AI USAGE                 │
│ [Get started]│ │ [Book a live demo]  │ │ [Book a demo]  │ │ [Book a live demo]       │
│ (Book a demo)│ │                     │ │                │ │                          │
└──────────────┘ └─────────────────────┘ └────────────────┘ └──────────────────────────┘
┌ AI USAGE · BYOK ─ │ ● Bring your own …        ● Keys encrypted at rest …   ┐   ← .pricing-ai-bar
│                   │ ● 0% markup …             ● Keep your own Compliance … │
└─────────────────────────────────────────────────────────────────────────────┘
                                  (48px)
Compare plans                                                                  (h3)
┌──────────────┬──────────┬════════════┬──────────┬────────────┐
│ (Feature)    │ Starter  │ Team       │ Agency / │ Enterprise │   ← thead; Team: górny pasek accent 2px
│              │          │            │ Scale    │ / Self-H…  │
├──────────────┼──────────┼════════════┼──────────┼────────────┤
│ Price        │ $49 / m… │ $149 / m…  │ $399 / … │ from $999… │
│ Best for     │ …        │ …          │ …        │ …          │
│ … 10 wierszy │          │ (tło hover)│          │            │
└──────────────┴──────────┴════════════┴──────────┴────────────┘
```

- Karty: 4 kolumny, gap 24, padding 24 (siatka z #313, bez zmian). Przy kontenerze 1200px karta ma ok. 210px treści — „from $999” w `--text-h2` mieści się w jednej linii, a `/ month` może zawinąć się pod spód (flex-wrap już jest).
- Tabela: pełna szerokość kontenera, 5 kolumn po 20%.

### 2.2 Tablet 768–1199px

- Karty 2 × 2 (padding 32), kolejność: Starter | Team, Agency | Enterprise. Pasek AI: etykieta nad treścią (<1024px), 2 kolumny od 1024px (jak #313).
- Tabela nadal klasyczna (5 kolumn, `table-layout: fixed`), ale od 768 do 1023px: `font-size: var(--text-xs)`, padding komórek `var(--space-12) var(--space-8)`.

### 2.3 Mobile <768px (`390x844`, minimum 320px)

```
Compare plans
┌──────────────────────────────┐   ← 1 wiersz tabeli = 1 karta (radius-md, border 1px)
│ Parallel agents              │   ← th: tło --color-bg-soft, 600, border-bottom
├──────────────────────────────┤
│ STARTER        Up to 2       │   ← td: grid 2fr/3fr, etykieta (mono eyebrow) | wartość
│ TEAM           Up to 5       │   ← wyróżniony: tło --color-bg-card-hover, etykieta w --color-fg
│ AGENCY / SCALE Up to 12      │
│ ENTERPRISE /   Unlimited     │
│ SELF-HOSTED                  │
└──────────────────────────────┘   ← gap 16 między kartami
```

- Karty planów (≤1199px) wg #313: 1 kolumna <640px.
- Brak poziomego scrolla strony przy 320 / 360 / 390px: wszystkie elementy mają `min-width: 0`, a teksty `overflow-wrap: anywhere`. Tabela **nie** ma wewnętrznego scrolla (`overflow-x`) — układ kart go eliminuje.
- Kolejność w DOM identyczna na każdej szerokości: header → przełącznik → siatka → pasek AI → tabela.

## 3. Header i lead

| Element | Wartość |
| :--- | :--- |
| Eyebrow / H2 | bez zmian (`PRICING`, „Plans for every stage of your backlog.”) |
| Lead | tekst z `spec.md` FR-002; pierwsze zdanie „Flat fee per organization, not per seat.” w `<strong>` (`font-weight: 600; color: var(--color-fg)` — reguła `.pricing-header .section-lead strong` już istnieje) |
| `.pricing-header` | bez zmian (`max-width: 680px`, margin-bottom 32). Lead ma ok. 190 znaków → 3 linie na desktopie, ok. 60–70 znaków w wierszu |

## 4. Karta planu

### 4.1 Notka „Flat fee per organization, not per seat”

`span.pricing-price-note` jest ostatnim dzieckiem `p.pricing-price` (po `span.pricing-price-period`).

| Właściwość | Wartość |
| :--- | :--- |
| Układ | `p.pricing-price` jest kontenerem flex-wrap, więc notka dostaje **`flex: 0 0 100%`** (zamiast `display: block`, które we flexie nic nie robi) — zawsze zajmuje własny wiersz pod kwotą |
| Typografia | `font-size: var(--text-small); font-weight: 400; line-height: 1.4; color: var(--color-fg-subtle); letter-spacing: 0; font-variant-numeric: normal` |
| Zawijanie | `overflow-wrap: anywhere` (dziedziczone z `.pricing-price`); zwykle 2 linie przy 210px |
| Kontrast | `--color-fg-subtle` na `--color-bg-card` ≥4.5:1 w obu motywach (dark ≈10:1, light ≈5.9:1) |
| Subgrid | notka siedzi w komórce `.pricing-price`, więc wszystkie 4 karty mają ten sam przyrost wysokości wiersza — wyrównanie z #313 §5.4 pozostaje |

Notka jest dosłownie taka sama na wszystkich 4 kartach (to ma być powtarzalny sygnał „nie per seat”, nie wariant treści).

### 4.2 Punkty: wiersz wprowadzający „Everything in X, plus:”

Dane (`points`) zostają bez zmian, a liczba `li.pricing-point` na karcie nadal wynosi 4–6. Różni się tylko prezentacja pierwszego punktu, który kończy się dwukropkiem:

- Komponent renderuje go jako `li.pricing-point.pricing-point--intro` **bez ikony check** (tylko `span.pricing-point-text`).
- Styl: `font-weight: 600; color: var(--color-fg)`; wcięcie jak pozostałe punkty nie jest potrzebne (brak ikony → tekst zaczyna się przy lewej krawędzi). Odstęp do kolejnego punktu bez zmian (`gap` listy).
- Powód: ikona „✓” przy „Everything in Starter, plus:” sugerowałaby cechę, a to nagłówek listy przyrostu. Bez dodatkowych elementów DOM i bez zmiany tekstu.
- Warunek renderu: `point.endsWith(':')`. Starter nie ma takiego punktu, więc jego lista jest jednolita.

### 4.3 Cena

| Plan | `.pricing-price-amount` | `.pricing-price-period` |
| :--- | :--- | :--- |
| Starter | `$49` | `/ month` |
| Team | `$149` | `/ month` |
| Agency / Scale | `$399` | `/ month` |
| Enterprise / Self-Hosted | `from $999` | `/ month` |

- „from $999” jest jednym tekstem w `.pricing-price-amount` (kontrakt testów); styl identyczny z pozostałymi kwotami (`tabular-nums`, `--text-h2`). Brak osobnego mniejszego „from” — P2, nie wymagane.
- Wyrażenie „Custom” z zgłoszenia występuje w opisie karty i w komórce tabeli „from $999 / month (custom)”, nie jako cena.

### 4.4 Pozostałe elementy karty

Bez zmian względem #313: `.pricing-card-head` (nazwa + badge), opis, punkty, `.pricing-ai-usage` z cross-fade, `.pricing-actions`, subgrid ≥640px, odblask (`usePricingGlow`, `::before`, `--pricing-glow-strength`), obramowanie `color-mix` dla `--featured`. Badge „Most popular” **tylko** na Team. Każda karta ma dokładnie jedno Primary CTA (`.cta-btn`); jedyna drugorzędna akcja to „Book a live demo” w Starter (`.cta-btn-secondary`).

Długie nazwy: „Enterprise / Self-Hosted” i „Agency / Scale” zawijają się w `.pricing-plan-name` (`overflow-wrap: anywhere`) — pozwala to nazwie zająć 2 linie w wąskiej karcie bez nachodzenia na badge (badge jest tylko przy Team). Subgrid wyrównuje następne wiersze mimo różnej wysokości nagłówków.

## 5. Pasek AI i przełącznik

Przełącznik, hint, `aria-live` na pasku i cross-fade: **bez zmian**. Zmienia się tylko treść (`spec.md` FR-004) i dwie reguły zależne od starej treści:

| Zmiana | Kontrakt |
| :--- | :--- |
| `.pricing-ai-usage .pricing-ai-swap [data-ai-variant='managed-ai'] p:nth-child(2)` | **usunąć** (pogrubienie „Provider API rates + 25%”). Obie linie karty w Managed mają ten sam styl (`--color-fg-muted`, 14px/1.5) |
| `.pricing-ai-bar [data-ai-variant='managed-ai'] li:last-child` | **usunąć** (wyróżnienie „$20”). Wszystkie punkty paska mają ten sam styl; nie wyróżniamy żadnej linii, żeby nie sugerować promocji ani nie eksponować jednego warunku |
| `.pricing-ai-bar .pricing-ai-swap > [data-ai-variant='byok'] { align-self: center }` | **usunąć** — BYOK ma teraz 4 punkty (wcześniej 1), więc obie listy są podobnej wysokości i wyrównujemy je do góry |
| `.pricing-ai-bar` ≥1024px | `align-items: start` zamiast `center` (etykieta i listy zaczynają się w tej samej linii) |
| Lista w pasku ≥1024px | `grid-template-columns: repeat(2, minmax(0, 1fr))` dla **obu** wariantów (BYOK 2×2; Managed 2+2+1). Zmiana selektora z `[data-ai-variant='managed-ai'] ul` na `ul` |
| Lista w pasku <1024px | 1 kolumna |

Wysokość paska = wysokość wyższego wariantu (Managed: 3 rzędy przy 2 kolumnach) — grid `.pricing-ai-swap` już to zapewnia, więc brak skoku układu (CLS = 0). BYOK ma w pasku pod listą puste miejsce rzędu ≈ 1 linii; akceptowalne.

W kartach (`.pricing-ai-usage`) wysokość komórki swap to wysokość wariantu z większą liczbą linii po zawinięciu (Managed ≈ 2×3 linie przy 210px). Wszystkie 4 karty mają ten sam tekst, więc wiersz AI Usage jest równy we wszystkich.

## 6. Tabela porównawcza „Compare plans”

### 6.1 Struktura (kontrakt `spec.md` FR-003; selektory nietykalne)

```
div.pricing-compare
├─ h3#pricing-compare-heading.pricing-compare-heading   "Compare plans"
└─ div.pricing-compare-wrap
    └─ table.pricing-compare-table[aria-labelledby="pricing-compare-heading"]
        ├─ thead > tr > th[scope=col] (span.visually-hidden "Feature") + 4 × th[scope=col] (Team: .pricing-compare-featured)
        └─ tbody > 10 × tr > th[scope=row] + 4 × td[data-label="<plan name>"] (Team: .pricing-compare-featured)
```

### 6.2 Odstępy i kontener (≥768px)

| Element | Wartość |
| :--- | :--- |
| `.pricing-compare` | `margin-top: var(--space-48)` (≤639px: `var(--space-40)`). Wyraźna przerwa od paska AI — tabela to osobny blok, nie kolejny „pasek” |
| `.pricing-compare-heading` | `margin: 0 0 var(--space-16); font-size: var(--text-h3); font-weight: 600; line-height: var(--lh-subhead); letter-spacing: -0.01em; color: var(--color-fg)` (jak `.pricing-plan-name`) |
| `.pricing-compare-wrap` | `min-width: 0; border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; background-color: var(--color-bg-card)` |
| `.pricing-compare-table` | `width: 100%; border-collapse: collapse; table-layout: fixed; font-size: var(--text-small); line-height: 1.5; overflow-wrap: anywhere; font-variant-numeric: tabular-nums` |

### 6.3 Komórki (≥768px)

| Element | Wartość |
| :--- | :--- |
| `th`, `td` | `padding: var(--space-16); text-align: left; vertical-align: top; border-bottom: 1px solid var(--color-border)` — **tylko poziome separatory**, bez pionowych linii (czystszy wygląd; kolumnę Team wyróżnia tło, nie ramka) |
| `thead th` | `background-color: var(--color-bg-soft); color: var(--color-fg); font-weight: 600; vertical-align: bottom` |
| Szerokości | `thead th:first-child, tbody th { width: 20% }`; 4 kolumny planów równo (`table-layout: fixed`) |
| `tbody th` | `color: var(--color-fg); font-weight: 500` |
| `td` | `color: var(--color-fg-muted)` |
| Wiersz „Price” (`tbody tr:first-child td`) | `color: var(--color-fg); font-weight: 600` — jedyny wiersz z wyróżnieniem treści |
| `.pricing-compare-featured` | `background-color: var(--color-bg-card-hover); color: var(--color-fg)` (td i th) |
| `thead th.pricing-compare-featured` | dodatkowo `box-shadow: inset 0 2px 0 var(--color-accent-brand)` (kolor jednolity, nie gradient) |
| Ostatni wiersz | `tbody tr:last-child > * { border-bottom: 0 }` |
| Hover / focus | brak — tabela nie jest interaktywna, nie dodajemy `tabindex` ani hoveru wierszy |

Kontrast: `--color-fg-muted` na `--color-bg-card` i na `--color-bg-card-hover` ≥4.5:1 w obu motywach (dark: #e4e4e7 na #18181b / #27272a; light: #334155 na #fff / #f1f5f9). W light różnica `--color-bg-card` (#fff) vs `--color-bg-card-hover` (#f1f5f9) jest subtelna, dlatego kolumna Team ma dodatkowo pasek accent w nagłówku i pogrubiony `--color-fg` w nagłówku.

### 6.4 Tablet 768–1023px

`.pricing-compare-table { font-size: var(--text-xs) }`, `th, td { padding: var(--space-12) var(--space-8) }`, `th:first-child, tbody th { width: 18% }`. Długie wartości (np. lista baz w Team/Preview) zawijają się w 4–5 liniach — akceptowalne, bez overflow dzięki `overflow-wrap: anywhere`.

### 6.5 Mobile ≤767px — wiersz jako karta

| Element | Wartość |
| :--- | :--- |
| `.pricing-compare-wrap` | `border: 0; border-radius: 0; overflow: visible; background: transparent` |
| `table, tbody, tr, th, td` | `display: block; width: 100%` (reguła grupowa, jak `.comparison-table`); `font-size: var(--text-small)` |
| `thead` | wizualnie ukryty (`position: absolute; width/height: 1px; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap`), **zostaje w DOM** (nie `display: none`) |
| `tbody tr` | `margin-bottom: var(--space-16); border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; background-color: var(--color-bg-card)`; ostatni bez marginesu |
| `tbody th` | `padding: var(--space-12) var(--space-16); background-color: var(--color-bg-soft); font-weight: 600; border-bottom: 1px solid var(--color-border)` |
| `tbody td` | osobna reguła **po** regule grupowej: `display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); column-gap: var(--space-12); align-items: baseline; padding: var(--space-12) var(--space-16); border: 0; border-bottom: 0` |
| `tbody td + td` | `border-top: 1px solid var(--color-border)` |
| `td::before` | `content: attr(data-label); color: var(--color-fg-subtle); font-family: var(--font-mono); font-size: var(--text-eyebrow); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; overflow-wrap: anywhere` |
| `td.pricing-compare-featured` | `background-color: var(--color-bg-card-hover)`; `::before` w `var(--color-fg)` |
| `thead th.pricing-compare-featured` | brak (thead ukryty) — pasek accent nie dotyczy mobile |

Układ „etykieta | wartość” (zamiast etykiety nad wartością) skraca stronę o ok. 25%: wiersz tabeli ma 4 wartości, więc każda zajmuje 1–2 linie. Etykiety „ENTERPRISE / SELF-HOSTED” zawijają się w 2 liniach przy 320px — dopuszczalne.

### 6.6 Dostępność tabeli

- Natywna `<table>` z `th[scope=col]` / `th[scope=row]`, nazwana przez `aria-labelledby` → `h3#pricing-compare-heading`. Pierwsza kolumna nagłówka ma `visually-hidden` „Feature” (brak pustej komórki nagłówkowej dla czytnika).
- `display: block` na elementach tabeli ≤767px powoduje, że część przeglądarek (Safari/VoiceOver) traci semantykę tabeli. **Zalecenie P2 (nie bloker):** dodać jawne role `table` / `rowgroup` / `row` / `columnheader` / `rowheader` / `cell` na elementach. Jeśli Developer ich nie doda, nie blokuje to review; nagłówki `thead` i `data-label` zostają, a treść jest czytelna w kolejności DOM.
- Kolumna Team jest wyróżniona tłem i paskiem, ale informacja nie opiera się na samym kolorze: nazwa „Team” i badge „Most popular” na karcie zawsze identyfikują plan. W `forced-colors: active` pasek (`box-shadow`) znika — dodać `thead th.pricing-compare-featured { border-top: 2px solid CanvasText }` (P2).
- Brak elementów interaktywnych w tabeli → brak pułapek fokusu; kolejność Tab w sekcji: radio → CTA kart (4–5 linków) → dalej.

## 7. Stany (Filar 2)

Sekcja jest statyczna (dane w kodzie), więc:

| Stan | Kontrakt |
| :--- | :--- |
| Loading / Pending | **N/A** — render synchroniczny, brak fetchu. Domyślny tryb `BYOK` od pierwszej klatki |
| Empty | **N/A** — 4 plany × 10 wierszy są stałe; typy `Record<PricingPlanId, string>` wymuszają komplet. Brak `pricePeriod` nie występuje (wszystkie plany mają `/ month`) |
| Error | **N/A** dla danych; nieobsłużone klawisze w radiogroup nic nie robią (jak #313) |
| Populated / Overflow | Karty: nazwa, kwota, notka, punkty zawijają się (`overflow-wrap: anywhere`, `min-width: 0`). Tabela: `table-layout: fixed` + `overflow-wrap: anywhere` (≥768px), karty-wiersze (<768px). Brak poziomego scrolla strony przy 320px |

## 8. Responsywność (podsumowanie)

| Breakpoint | Karty | Pasek AI | Tabela |
| :--- | :--- | :--- | :--- |
| ≥1200px | 4 kolumny, padding 24 | 2 kolumny (label \| lista 2×N) | 5 kolumn, 20% każda, `--text-small` |
| 1024–1199px | 2 kolumny, padding 32 | jak wyżej | jak wyżej |
| 768–1023px | 2 kolumny | label nad listą, 1 kolumna | 5 kolumn, `--text-xs`, padding 12/8 |
| 640–767px | 2 kolumny | jak wyżej | karty-wiersze |
| <640px | 1 kolumna, gap 16 | padding 20 | karty-wiersze, `.pricing-compare` margin-top 40 |

## 9. Motyw i ruch

- Tylko tokeny istniejące w `tokens.css`: `--color-bg`, `--color-bg-soft`, `--color-bg-card`, `--color-bg-card-hover`, `--color-border`, `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`, `--color-accent-brand`, `--space-*`, `--radius-*`, `--text-*`, `--font-mono`. Dark i light działają bez reguł `:root[data-theme='light']` dla tabeli (tokeny same się przełączają).
- Tabela bez animacji i bez przejść; brak nowych `@keyframes`. Przełącznik nie wpływa na tabelę ani na DOM tabeli.
- Odblask kart bez zmian (FR #313), działa na 4 kartach; wyróżniona = Team.

## 10. Copy deck

Kanoniczne teksty: `spec.md` FR-001 (plany, ceny, punkty, CTA), FR-002 (lead, notka, hint), FR-003 (10 wierszy × 4 plany, „Compare plans”, „Feature”), FR-004 (BYOK / Managed AI). Dodatkowe zasady micro-copy:

- Notka ceny: dokładnie „Flat fee per organization, not per seat” (bez kropki na końcu, powtarzalna na 4 kartach).
- Brak publicznego procentu narzutu Managed AI; jedyny „%” na stronie to „0% markup”.
- Usunięte z UI: „Pro” (jako plan), „+25%”, „$20 in AI credits…”, „Typical PR cost…”, „Prepaid AI Wallet”, „Platform Fee”, „Zero hidden credits”, „Provider API rates”.
- Separator `·` = U+00B7 ze spacjami; zakresy `–` (U+2013) („1–2”).

## 11. Doprecyzowania względem `plan.md` / `tasks.md`

1. **Notka ceny:** `flex: 0 0 100%` zamiast `display: block` (§4.1); `p.pricing-price` jest kontenerem flex.
2. **Intro „Everything in X, plus:”:** wariant `pricing-point--intro` bez ikony (§4.2) — nie zmienia danych ani liczby `li.pricing-point`.
3. **Pasek AI:** usunięcie obu reguł wyróżniających starą treść (obie, nie „lub” z `plan.md`), `align-self: center` dla BYOK, `align-items: start`, 2 kolumny listy dla obu wariantów (§5).
4. **Tabela — odstępy:** `margin-top: var(--space-48)` (nie 32) i `h3` ze stylem `.pricing-plan-name`; padding komórek 16 (≥1024), 12/8 (768–1023).
5. **Tabela — separatory:** tylko poziome (bez pionowych linii), kolumna Team: tło `--color-bg-card-hover` + pasek `inset box-shadow` z `--color-accent-brand` w nagłówku.
6. **Tabela — mobile:** komórka jako grid „etykieta | wartość” (2fr / 3fr) zamiast etykiety nad wartością; reguła grupowa `display: block` (zgodna z testem z T004) zostaje, grid dla `td` to osobna reguła po niej.
7. **Role ARIA tabeli** (§6.6) i `forced-colors` (§6.6) — rekomendacje P2, nie wymagania.

Testy z `tasks.md` T004 pozostają ważne: żaden selektor ani tekst tam użyty nie jest zmieniony przez te doprecyzowania.

## 12. Kryteria `visual_ui_review`

**Blokery P0/P1 (`CHANGES_REQUESTED`):**
- Brak jednej z 4 kart, zła cena lub kolejność, brak `/ month`, Team niewyróżniony (brak badge „Most popular” lub akcentowej ramki), badge na innej karcie niż Team.
- Brak notki „Flat fee per organization, not per seat” na którejkolwiek karcie lub w leadzie.
- Przełączenie BYOK ↔ Managed AI zmienia cokolwiek poza AI Usage (karty + pasek) — w tym tabelę, cenę, punkty, CTA — albo powoduje skok wysokości kart, paska lub położenia tabeli.
- Tabela: brak któregokolwiek z 10 wierszy lub 4 planów, brak nagłówków `th[scope]`, brak etykiet planów w wierszach na mobile, pusta komórka.
- Poziomy scroll strony lub treść wychodząca poza kontener przy `1440x900`, `390x844` i 320px; tabela wymagająca scrolla poziomego.
- Tabela nieczytelna w jednym z motywów (kontrast <4.5:1, kolumna Team niewidoczna jako wyróżniona, niewidoczne separatory) albo nowe hexy / gradienty / `style` / H4–H6.
- Widoczne stare teksty (plan „Pro”, „+25%”, „$20 in AI credits”, „Typical PR cost”) lub jakikolwiek publiczny procent narzutu Managed AI.
- Regresja z #313: przełącznik nieobsługiwalny klawiaturą, brak ARIA, niewidoczny fokus, odblask nie działa lub reaguje przy reduced-motion / na dotyku.

**P2 (tylko w „Szczegółowej analizie”):** mniejszy „from” w cenie Enterprise, role ARIA tabeli w widoku mobile, `forced-colors` dla paska Team, subtelna różnica tła kolumny Team w light, wyrównanie ostatniej linii listy paska (2+2+1), długość tabeli na mobile (≈10 kart), drobne marginesy.
