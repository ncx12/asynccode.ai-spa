# UI Spec #313: Pricing — 4 plany, przełącznik BYOK / Managed AI, odblask na kartach

Kontrakt wizualny i interakcyjny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu jest po angielsku. Tabela z §12 jest kanoniczna, a komponent odwzorowuje ją 1:1. Gdy ten dokument doprecyzowuje `plan.md`, obowiązuje ten dokument; każde takie miejsce jest wypisane w §13.

## 1. Kierunek

- **Prosto, nowocześnie, monochromatycznie.** Sekcja korzysta z tego samego języka co reszta strony: karty `1px` na `--color-bg-card`, `--radius-lg`, siatka 4/8 px, pigułki `--radius-pill`, mono eyebrow. Jedyny kolorowy akcent to `--color-accent-brand`. Pojawia się tylko w trzech miejscach: w poświacie, w plakietce „Most popular” i w obramowaniu karty Pro.
- **Hierarchia czytania:** (1) narracja „Zero hidden credits” w leadzie → (2) przełącznik sposobu rozliczania AI → (3) cztery ceny w jednej linii → (4) to, co zawiera plan → (5) wiersz AI Usage → (6) CTA → (7) pasek ze szczegółami AI pod siatką.
- **Cena planu jest „kotwicą”.** Przełącznik nie zmienia niczego nad linią AI Usage. Użytkownik ma to widzieć: ceny stoją w miejscu, animuje się tylko treść AI.
- **Efekt odblasku jest subtelny.** Ma przypominać poświaty `.speckit-card::after` z #302/#303 i plamę z sekcji How it works (#295), a nie neon. Nigdy nie obniża kontrastu tekstu.
- **Zakazy:** nowe hexy i nowe tokeny w `tokens.css`, `--brand-*` / `--hero-*` / `--audit-*` w nowych regułach, gradient w selektorze, który nie zaczyna się od `.section-pricing`, atrybut `style` w initial renderze, H4–H6, nowe zależności, kolorowe tła kart, cienie „glow” na tekście.

## 2. Układ

### 2.1 Desktop ≥1200px (np. `1440x900`)

```
PRICING                                                        (eyebrow, mono)
Plans for every stage of your backlog.                         (H2)
Flat monthly Platform Fee. Zero hidden credits: pay your AI    (lead, max 60ch)
provider directly with BYOK, or top up a transparent Managed AI wallet.

╭──────────────────────────────╮
│ ▐ BYOK ▌   Managed AI        │   Plan prices stay the same. Only how you pay for AI changes.
╰──────────────────────────────╯   (.pricing-ai-hint, subtle, small)
                                   margin-bottom 32
┌─ Starter ──────┐ ┌─ Pro ─[MOST POPULAR]┐ ┌─ Team ─────────┐ ┌─ Enterprise ───┐
│ $49 / month    │ │ $149 / month   ✦glow│ │ $399 / month   │ │ Custom         │  ← ceny w 1 linii
│ description    │ │ description         │ │ description    │ │ description    │
│ ✓ point        │ │ ✓ point             │ │ ✓ Everything…  │ │ ✓ point        │
│ ✓ point        │ │ ✓ …                 │ │ ✓ …            │ │ ✓ …            │
│ ────────────── │ │ ─────────────────── │ │ ────────────── │ │ ────────────── │
│ AI USAGE       │ │ AI USAGE            │ │ AI USAGE       │ │ AI USAGE       │  ← swap (cross-fade)
│ Your own API…  │ │ Your own API…       │ │ Your own API…  │ │ Your own API…  │
│ [Get started]  │ │ [Book a live demo]  │ │ [Book a demo…] │ │ [Book a demo…] │
│ (Book a demo)  │ │                     │ │                │ │                │
└────────────────┘ └─────────────────────┘ └────────────────┘ └────────────────┘
                     gap 24 / margin-top 24
┌────────────────────────────────────────────────────────────────────────────────┐
│ AI USAGE · BYOK          │ Your own API keys · 0% markup · billed directly by … │  ← .pricing-ai-bar (swap)
└────────────────────────────────────────────────────────────────────────────────┘
```

Szerokość karty przy kontenerze `1200px` i `--container-pad-x: 48px` wynosi ok. 258px, a treści przy paddingu 24 ok. 210px. Dlatego przy 4 kolumnach karta ma padding `--space-24`, a nie 32.

### 2.2 Tablet 640–1199px

- Siatka ma 2 kolumny (`repeat(2, minmax(0, 1fr))`), w kolejności Starter | Pro, potem Team | Enterprise. Padding karty to `--space-32`.
- Przełącznik i hint są nad siatką. Hint jest obok przełącznika, gdy się mieści, a w przeciwnym razie zawija się pod niego (`flex-wrap`).
- Pasek AI ma pełną szerokość, etykieta jest nad treścią (patrz §6).

### 2.3 Mobile <640px (np. `390x844`)

```
PRICING
Plans for every stage of your backlog.
Flat monthly Platform Fee. Zero hidden credits: …

╭───────────────────────────────╮   ← width 100%, 2 równe segmenty, min-height 44
│ ▐     BYOK     ▌  Managed AI  │
╰───────────────────────────────╯
Plan prices stay the same. Only how you pay for AI changes.

┌ Starter ─────────────────────┐
│ $49 / month …                │   karty w 1 kolumnie, gap 16, padding 24 (≤399px: 20)
└──────────────────────────────┘
┌ Pro ─────────── [MOST POPULAR]┐
…
┌ AI USAGE · BYOK ─────────────┐   pasek: etykieta nad treścią, lista w 1 kolumnie
└──────────────────────────────┘
```

- Brak poziomego scrolla przy 360px: każdy element flex/grid ma `min-width: 0`, a teksty `overflow-wrap: anywhere`.
- Przełącznik nie jest sticky. Kolejność w DOM jest taka sama na każdej szerokości: header → przełącznik → hint → siatka → pasek.

## 3. Header sekcji

| Element | Wartość |
| :--- | :--- |
| Eyebrow | `PRICING` (bez zmian, `.section-eyebrow.pricing-eyebrow`, mono) |
| H2 | `Plans for every stage of your backlog.` (bez zmian) |
| Lead (`.section-lead`) | `Flat monthly Platform Fee. Zero hidden credits: pay your AI provider directly with BYOK, or top up a transparent Managed AI wallet.` |
| Fraza kluczowa | `Zero hidden credits:` jest opakowana w `<strong>` (`font-weight: 600; color: var(--color-fg)`), dzięki czemu narracja jest widoczna już przy skanowaniu. `textContent` leada pozostaje dosłownie zgodny z US4 |
| `.pricing-header` | `max-width: 680px; margin-bottom: var(--space-32)` (header → przełącznik) |

Usunięte: „Final pricing will be announced.” oraz cała lista `ul.pricing-model`.

## 4. Przełącznik `[ BYOK | Managed AI ]`

### 4.1 Struktura

```
div.pricing-ai-controls                       (flex, wrap, align-items: center, gap 12/16)
├─ div.pricing-ai-toggle[role=radiogroup][aria-label="AI billing"][aria-describedby="pricing-ai-hint"]
│   ├─ button.pricing-ai-option[type=button][role=radio][aria-checked=true][tabindex=0]   "BYOK"
│   └─ button.pricing-ai-option[type=button][role=radio][aria-checked=false][tabindex=-1] "Managed AI"
└─ p#pricing-ai-hint.pricing-ai-hint          "Plan prices stay the same. Only how you pay for AI changes."
```

### 4.2 Wygląd (segmented control z przesuwanym „thumbem”, sterowany wyłącznie przez CSS)

| Element | Wartość |
| :--- | :--- |
| `.pricing-ai-controls` | `display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-12) var(--space-16); margin-bottom: var(--space-32); min-width: 0` |
| `.pricing-ai-toggle` | `position: relative; display: inline-grid; grid-template-columns: 1fr 1fr; padding: var(--space-4); max-width: 100%; border: 1px solid var(--color-border); border-radius: var(--radius-pill); background-color: var(--color-bg)` |
| Thumb `.pricing-ai-toggle::before` | `content: ''; position: absolute; inset-block: var(--space-4); inset-inline-start: var(--space-4); width: calc(50% - var(--space-4)); border-radius: var(--radius-pill); background-color: var(--color-bg-card); box-shadow: var(--shadow-card); pointer-events: none`. Kolor jednolity, bez gradientu |
| Thumb w trybie Managed | `.section-pricing[data-ai-mode='managed-ai'] .pricing-ai-toggle::before { transform: translateX(100%) }` |
| Ruch thumba | `transition: transform var(--transition-mid)` tylko w `@media (prefers-reduced-motion: no-preference)`. Przy reduced-motion przeskakuje bez animacji |
| `.pricing-ai-option` | `position: relative; z-index: 1; min-height: 40px; padding-inline: var(--space-20); border: 0; border-radius: var(--radius-pill); background: transparent; font-size: var(--text-small); font-weight: 500; line-height: 1.25; white-space: nowrap; color: var(--color-fg-subtle); cursor: pointer; transition: color var(--transition-fast)` |
| Hover (nieaktywna) | `color: var(--color-fg)` |
| `[aria-checked='true']` | `color: var(--color-fg); font-weight: 600` (thumb leży pod spodem) |
| `:focus-visible` | `outline: 2px solid var(--color-accent); outline-offset: 2px` (spójne z `.how-tab`) |
| `.pricing-ai-hint` | `margin: 0; font-size: var(--text-small); line-height: 1.5; color: var(--color-fg-subtle); min-width: 0; overflow-wrap: anywhere` |
| <640px | `.pricing-ai-toggle { display: grid; width: 100% }`, `.pricing-ai-option { min-height: 44px }`, hint w pełnej szerokości pod spodem |
| `forced-colors: active` | thumb `display: none`; opcja `[aria-checked='true']` dostaje `outline: 2px solid CanvasText` (stan wyboru jest widoczny bez koloru) |

Kontrast: tekst nieaktywnej opcji (`--color-fg-subtle`) na `--color-bg` daje w obu motywach ≥4.5:1. Aktywna opcja ma `--color-fg` na `--color-bg-card`.

### 4.3 Interakcja i ARIA

- Zasady z FR-008 i `resolveNextAiMode`: Tab wchodzi na zaznaczoną opcję. ←/↑ i →/↓ wybierają poprzednią/następną opcję z zawijaniem i przenoszą na nią fokus. Home/End wybierają pierwszą/ostatnią. Space/Enter i kliknięcie wybierają opcję. `preventDefault` działa tylko dla obsłużonych klawiszy.
- Kliknięcie już zaznaczonej opcji nic nie robi (brak animacji i ogłoszenia).
- `aria-live` **nie** jest ustawiany na kartach, bo czytnik ogłosiłby wtedy czterokrotnie to samo. Zmianę ogłasza tylko `.pricing-ai-bar[aria-live="polite"]`.

## 5. Karta planu

### 5.1 Anatomia (kolejność w DOM = kolejność wizualna)

```
li.pricing-card[.pricing-card--featured]
├─ div.pricing-card-head            name + badge w jednym wierszu (flex, wrap, space-between, gap 8)
│   ├─ h3.pricing-plan-name#pricing-plan-<id>
│   └─ span.pricing-badge           tylko Pro: "Most popular"
├─ p.pricing-price
│   ├─ span.pricing-price-amount    "$49" | "$149" | "$399" | "Custom"
│   └─ span.pricing-price-period    " / month" (brak dla Enterprise)
├─ p.pricing-plan-description
├─ ul.pricing-points                 flex: 1 1 auto
├─ div.pricing-ai-usage              margin-top: auto, border-top
│   ├─ span.pricing-ai-usage-label  "AI Usage"
│   └─ div.pricing-ai-swap          2 warianty w jednej komórce grid
└─ div.pricing-actions
```

**Cena stoi bezpośrednio pod nazwą** (a nie pod opisem, jak w `plan.md`). Nazwy planów są jednowierszowe, więc ceny wszystkich 4 kart leżą w tej samej linii poziomej. Przy cenie pod opisem różna długość opisów rozjeżdżałaby kwoty.

### 5.2 Tokeny

| Element | Wartość |
| :--- | :--- |
| `.pricing-grid` | `display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-24); align-items: stretch` |
| `.pricing-grid` 640–1199px | `repeat(2, minmax(0, 1fr))`. Reguła `@media (max-width: 1023px) .pricing-grid` zostaje usunięta |
| `.pricing-grid` <640px | `minmax(0, 1fr); gap: var(--space-16)` |
| `.pricing-card` | dotychczasowe style + `position: relative; isolation: isolate; overflow: hidden; padding: var(--space-24); gap: var(--space-20); --pricing-glow-strength: 0.55` |
| `.pricing-card` 640–1199px | `padding: var(--space-32)` |
| `.pricing-card > *` | `position: relative; z-index: 1; min-width: 0` |
| `.pricing-card-head` | `display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-8); min-width: 0` |
| `.pricing-badge` | `display: inline-flex; align-items: center; padding: var(--space-4) var(--space-8); border-radius: var(--radius-pill); background-color: var(--color-accent-brand-soft); color: var(--color-accent-brand); font-family: var(--font-mono); font-size: var(--text-eyebrow); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; line-height: 1.2; white-space: nowrap` |
| `.pricing-price` | `display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-4) var(--space-8); margin: 0`. Bez `border-top`, bez `margin-top: auto`, bez `text-transform` |
| `.pricing-price-amount` | `font-size: var(--text-h2); font-weight: 600; line-height: var(--lh-heading); letter-spacing: -0.02em; color: var(--color-fg); font-variant-numeric: tabular-nums` |
| `.pricing-price-period` | `font-size: var(--text-small); font-weight: 500; color: var(--color-fg-subtle)` |
| `.pricing-plan-description` | bez zmian |
| `.pricing-points` | bez zmian (`flex: 1 1 auto`) |
| `.pricing-ai-usage` | `margin-top: auto; padding-top: var(--space-16); border-top: 1px solid var(--color-border); display: flex; flex-direction: column; gap: var(--space-8)` |
| `.pricing-ai-usage-label` | `font-family: var(--font-mono); font-size: var(--text-eyebrow); font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-fg-subtle)` |
| Linie wariantu w karcie (`.pricing-ai-swap p`) | `margin: 0; font-size: var(--text-small); line-height: 1.5; color: var(--color-fg-muted); overflow-wrap: anywhere`. Druga linia Managed („Provider API rates + 25%”) ma `font-weight: 600; color: var(--color-fg); font-variant-numeric: tabular-nums` |
| `.pricing-actions` | bez zmian |

### 5.3 Karta wyróżniona (Pro)

| Element | Wartość |
| :--- | :--- |
| Obramowanie | `border-color: color-mix(in srgb, var(--color-accent-brand) 45%, var(--color-border))` |
| Hover | `border-color: color-mix(in srgb, var(--color-accent-brand) 70%, var(--color-border))` |
| Cień | `box-shadow: var(--shadow-card)` (bez zmian) |
| Poświata | `--pricing-glow-strength: 1` + statyczna poświata u góry (§8) |
| Skala / translate | **brak**. Wyróżnienie robią kolor, plakietka i poświata, a nie powiększenie, które psułoby wyrównanie siatki |
| Primary CTA | `Book a live demo` (`.cta-btn`). Każda karta ma dokładnie jedno Primary CTA |

### 5.4 Wyrównanie wierszy AI Usage (zalecane, P2)

Starter ma 2 CTA, a pozostałe karty 1, więc wiersz AI Usage w Starter leży wyżej o wysokość przycisku. Zalecane rozwiązanie przy ≥640px:

```css
@supports (grid-template-rows: subgrid) {
  @media (min-width: 640px) {
    .pricing-card { display: grid; grid-row: span 6; grid-template-rows: subgrid; row-gap: var(--space-20); }
  }
}
```

Wtedy ceny, listy, AI Usage i CTA leżą w tych samych liniach we wszystkich kartach rzędu. W karcie potrzebne jest wtedy `align-self: start` dla `.pricing-card-head`, `.pricing-price` i `.pricing-points` oraz `align-self: end` dla `.pricing-ai-usage` i `.pricing-actions`. Fallback (flex column) jest akceptowalny. Brak subgrid **nie** blokuje review.

## 6. Pasek informacyjny AI pod siatką

```
div.pricing-ai-bar[aria-live="polite"]
├─ div.pricing-ai-bar-label        "AI Usage" (span, mono eyebrow) + nazwa aktywnego trybu (span w małym swapie)
└─ div.pricing-ai-swap
    ├─ div[data-ai-variant="byok"][data-active]        ul > li (1 linia)
    └─ div[data-ai-variant="managed-ai"][data-active]  ul > li (4 linie)
```

| Element | Wartość |
| :--- | :--- |
| `.pricing-ai-bar` | `margin-top: var(--space-24); padding: var(--space-24); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background-color: var(--color-bg-card); display: grid; gap: var(--space-12) var(--space-32); min-width: 0; overflow-wrap: anywhere` |
| ≥1024px | `grid-template-columns: minmax(0, 200px) minmax(0, 1fr); align-items: center` (etykieta po lewej, treść po prawej) |
| Etykieta | mono eyebrow jak `.pricing-ai-usage-label`. Obok niej nazwa trybu (`BYOK` / `Managed AI`) w `--color-fg`, `font-weight: 600`, `font-size: var(--text-small)`. Nazwa trybu siedzi w tym samym swapie co treść albo w osobnym, mniejszym swapie z tą samą animacją |
| Lista wariantu | `ul` bez punktorów; `display: grid; gap: var(--space-8) var(--space-24)`; ≥1024px Managed: `grid-template-columns: repeat(2, minmax(0, 1fr))` (2×2) |
| Pozycja listy | `li`: `font-size: var(--text-small); line-height: 1.5; color: var(--color-fg-muted); padding-inline-start: var(--space-16); position: relative`. Marker to `::before` w postaci kropki 4px w `--color-accent-brand`, `border-radius: 50%`, `top: 0.65em`, bez gradientu |
| Wyróżnienie liczb | kwoty (`$2–$4`, `$6–$10`, `$50 / $100 / $250`, `$20`, `+ 25%`) w `font-variant-numeric: tabular-nums`. Całe `li` dla „$20 in AI credits…” ma `color: var(--color-fg); font-weight: 500` jako jedyny pozytywny akcent oferty |
| Wariant BYOK | 1 linia, `align-self: center` w komórce swap. Pasek ma wysokość wariantu Managed, a BYOK jest w nim wyśrodkowany pionowo, bez pustej „dziury” u góry |

## 7. Animacja zamiany treści (cross-fade bez skoku układu)

- `.pricing-ai-swap { display: grid }` oraz `.pricing-ai-swap > * { grid-area: 1 / 1; min-width: 0 }`. Wysokość komórki to wysokość najwyższego wariantu, więc przełączanie **nie zmienia wysokości** karty ani paska (CLS = 0).
- Nieaktywny wariant: `[data-active='false'] { visibility: hidden; opacity: 0 }` + `aria-hidden="true"`.
- W `@media (prefers-reduced-motion: no-preference)`:
  - `[data-active] { transition: opacity var(--transition-mid), transform var(--transition-mid), visibility 0s linear var(--transition-mid) }`
  - `[data-active='false'] { transform: translateY(4px) }`
  - `[data-active='true'] { transform: none; transition-delay: 0s }` (widoczność wchodzi od razu, a wychodząca treść znika z opóźnieniem `visibility`).
- Przy `prefers-reduced-motion: reduce` zmiana jest natychmiastowa (brak transition).
- Nic nad wierszem AI Usage nie może się poruszyć ani mrugnąć podczas przełączania.

## 8. Efekt odblasku / poświaty

### 8.1 Warstwa

| Element | Wartość |
| :--- | :--- |
| `.section-pricing .pricing-card::before` | `content: ''; position: absolute; inset: 0; z-index: 0; pointer-events: none; border-radius: inherit; background-image: radial-gradient(320px circle at var(--pricing-glow-x, 50%) var(--pricing-glow-y, 0%), color-mix(in srgb, var(--color-accent-brand) 28%, transparent), var(--color-accent-brand-soft) 40%, transparent 70%); opacity: 0; transition: opacity var(--transition-fast)` |
| Interaktywnie | `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) { .section-pricing .pricing-card:hover::before { opacity: calc(var(--pricing-glow-strength) * 0.9) } }`, czyli zwykła karta ok. 0.5, a Pro ok. 0.9 |
| Statyczny fallback Pro | `.section-pricing .pricing-card--featured::before { opacity: 0.35 }`, poświata u góry na środku (domyślne zmienne `50% 0%`). Widoczna zawsze, także na dotyku i przy reduced-motion |
| Light mode | `:root[data-theme='light'] .section-pricing .pricing-card { --pricing-glow-strength: 0.4 }` i `:root[data-theme='light'] .section-pricing .pricing-card--featured { --pricing-glow-strength: 0.75 }`. Na białej karcie `#2f5bff` przy pełnej sile wyglądałby jak plama, a nie odblask |
| `forced-colors: active` | `.section-pricing .pricing-card::before { display: none }` |
| Opcjonalnie (P2) | „odblask krawędzi”: `::after` z tym samym `radial-gradient` maskowanym do ramki 1px (`mask-composite: exclude`) tylko na karcie Pro i tylko w tym samym media query. Nie jest wymagane |

### 8.2 Zachowanie

- Pozycja kursora jest przekazywana przez `--pricing-glow-x/y` (hook `usePricingGlow`, FR-011). Aktualizacja w rAF, tylko `pointerType === 'mouse'`, czyszczenie (`removeProperty`) po opuszczeniu karty. Karta Pro wraca wtedy do statycznej poświaty u góry, płynnie przez `transition: opacity`.
- Poświata leży **pod** treścią (`z-index: 0`, treść ma `z-index: 1`). Na `.pricing-card:hover` tło karty się nie zmienia, a obramowanie zmienia się jak dotąd.
- Na dotyku i przy reduced-motion nie ma żadnych nasłuchów i żadnego ruchu. Zostaje tylko statyczna poświata Pro.
- Kontrast tekstu musi pozostać ≥4.5:1 także w najjaśniejszym punkcie poświaty (ok. 28% `--color-accent-brand` zmieszane z tłem karty). Weryfikacja: `--color-fg-muted` na poświacie w obu motywach.

## 9. Stany (Filar 2)

Sekcja jest statyczna (dane w kodzie, bez fetchu i formularzy), więc stany Loading / Error / Empty dotyczą wyłącznie przełącznika i treści:

| Stan | Kontrakt |
| :--- | :--- |
| Loading / Pending | **N/A**, bo przełączenie jest synchroniczne. Brak spinnera i blokady przycisku. Domyślny tryb `BYOK` jest wyrenderowany od pierwszej klatki, bez migotania przy hydracji |
| Empty | **N/A**, bo 4 plany i 2 tryby są stałe. Gdy plan nie ma `pricePeriod` (Enterprise), `span.pricing-price-period` **nie jest renderowany**, a nie wyświetla się pusty |
| Error | **N/A** dla danych. Ochrona interakcji: nieobsłużone klawisze nie robią nic i nie blokują Tab. Brak `matchMedia` / `requestAnimationFrame` oznacza brak efektu bez wyjątku (guard w hooku) |
| Populated / Overflow | Długie nazwy i plakietka zawijają się w `.pricing-card-head` (`flex-wrap`). Cena zawija `/ month` pod kwotę przy wąskiej karcie. Linie AI Usage i paska mają `overflow-wrap: anywhere` (np. „Anthropic / OpenAI / Google”). Przełącznik na <640px zajmuje 100% szerokości, a etykiety mają `white-space: nowrap`, co mieści się przy 360px (2 × ok. 150px) |

## 10. Responsywność (podsumowanie)

| Breakpoint | Siatka | Padding karty | Przełącznik | Pasek AI |
| :--- | :--- | :--- | :--- | :--- |
| ≥1200px | 4 kolumny, gap 24 | 24 | inline-grid + hint obok | 2 kolumny (label \| lista), Managed 2×2 |
| 1024–1199px | 2 kolumny, gap 24 | 32 | jak wyżej | jak wyżej |
| 640–1023px | 2 kolumny, gap 24 | 32 | hint zawija się pod przełącznik | label nad listą, lista 1 kolumna |
| <640px | 1 kolumna, gap 16 | 24 | 100% szer., opcje min-height 44 | jak wyżej, padding 20 |
| ≤399px | 1 kolumna | 20 (istniejąca reguła) | jak wyżej | padding 20 |

## 11. Dostępność (checklista)

- `section#pricing[role=region][aria-labelledby=pricing-heading][data-ai-mode]` (bez zmian, `data-ai-mode` jest nowy).
- Radiogroup ma `aria-label="AI billing"` i `aria-describedby="pricing-ai-hint"`. Opcje mają `role=radio` i `aria-checked`, roving tabindex i widoczny `:focus-visible`.
- Nieaktywne warianty mają `aria-hidden="true"` i `visibility: hidden`, więc są niedostępne dla czytnika i dla Tab (nie zawierają linków).
- Tylko pasek ma `aria-live="polite"`.
- Ikony check w punktach mają `aria-hidden` (jak dotychczas, `StrokeIcon`). Marker kropki w pasku to pseudo-element.
- `Custom` jest tekstem, a nie ikoną. Kwoty są czytane naturalnie („$49 / month”).
- CTA zachowują `aria-describedby` = id nagłówka planu.
- Brak H4–H6: etykiety „AI Usage” i plakietka to `span`, a linie to `p` / `li`.
- Cele dotyku ≥44px na mobile (opcje przełącznika, CTA mają `min-height: 44px`).

## 12. Copy deck (kanoniczny)

| Klucz | Tekst |
| :--- | :--- |
| Lead | `Flat monthly Platform Fee. Zero hidden credits: pay your AI provider directly with BYOK, or top up a transparent Managed AI wallet.` |
| Radiogroup label | `AI billing` |
| Opcje | `BYOK` · `Managed AI` |
| Hint | `Plan prices stay the same. Only how you pay for AI changes.` |
| Badge Pro | `Most popular` |
| Ceny | Starter `$49` `/ month` · Pro `$149` `/ month` · Team `$399` `/ month` · Enterprise `Custom` |
| Team | opis, punkty i CTA dosłownie wg FR-003 |
| Etykieta wiersza w karcie | `AI Usage` |
| Karta, BYOK | `Your own API keys · 0% markup · billed directly by Anthropic / OpenAI / Google` |
| Karta, Managed AI | `Prepaid AI Wallet (USD) · 1 consolidated invoice · No API keys needed` + `Provider API rates + 25%` |
| Pasek, etykieta | `AI Usage` + nazwa trybu |
| Pasek, BYOK | `Your own API keys · 0% markup · billed directly by Anthropic / OpenAI / Google` |
| Pasek, Managed AI | `Provider API rates + 25%` · `Typical PR cost: ~$2–$4 small fix · ~$6–$10 medium feature` · `Top-up packs: $50 / $100 / $250 · Funds never expire · Optional Auto-Topup` · `$20 in AI credits included with your first month` |

Separator `·` jest znakiem U+00B7 ze spacjami. Półpauza w zakresach to `–` (U+2013).

## 13. Doprecyzowania względem `plan.md` / `tasks.md`

1. **Pozycja ceny:** `p.pricing-price` stoi bezpośrednio pod `.pricing-card-head` (nazwą), a nie pod opisem (§5.1), żeby ceny były wyrównane.
2. **`div.pricing-card-head`** opakowuje `h3` i `span.pricing-badge`, żeby plakietka nie spychała treści karty Pro w dół.
3. **Hint `p#pricing-ai-hint`** obok przełącznika, powiązany przez `aria-describedby` z radiogroup. Wzmacnia kryterium „ceny się nie zmieniają”.
4. **Thumb przełącznika** jest robiony wyłącznie w CSS (`::before` + `[data-ai-mode]` na sekcji), bez inline `style`.
5. **Light mode:** niższa `--pricing-glow-strength` (§8.1). Karta Pro ma obramowanie z `color-mix` na `--color-accent-brand`.
6. **Padding karty:** 24 przy 4 kolumnach, 32 przy 2 kolumnach.
7. **Subgrid (§5.4)** to zalecenie P2, a nie wymaganie.

Testy kontraktowe z `tasks.md` (T005) pozostają ważne. Punkty 1–3 nie zmieniają selektorów, których one używają. Jeżeli test sprawdza kolejność „cena po opisie”, należy go dopasować do §5.1.

## 14. Kryteria `visual_ui_review`

**Blokery P0/P1 (`CHANGES_REQUESTED`):**
- Brak którejś z 4 kart, zła cena, brak `/ month` przy kwotach lub `/ month` przy `Custom`, Pro niewyróżniony (brak plakietki lub akcentowej ramki).
- Przełączenie zmienia cokolwiek poza AI Usage i paskiem (cena, opis, punkty, CTA) albo powoduje skok wysokości karty lub paska.
- Przełącznik nieobsługiwalny klawiaturą, brak `role=radiogroup/radio` / `aria-checked` albo niewidoczny fokus.
- Poziomy scroll lub overflow przy `390x844` / 360px. Przełącznik nie jest nad kartami na mobile.
- Poświata nie działa w jednym z motywów, rusza się przy `prefers-reduced-motion: reduce` / na dotyku albo obniża kontrast tekstu poniżej AA.
- „Price TBA” lub „Final pricing will be announced” nadal widoczne. Brak „Zero hidden credits” w leadzie.
- Nowe hexy lub obce style spoza tokenów.

**P2 (tylko w „Szczegółowej analizie”):** subgrid i wyrównanie wierszy AI Usage, odblask krawędzi `::after`, dokładna intensywność poświaty (±0.1), drobne odstępy w pasku.
