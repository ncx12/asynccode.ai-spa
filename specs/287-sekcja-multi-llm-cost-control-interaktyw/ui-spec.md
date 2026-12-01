# UI Spec #287: Multi-LLM Cost Control — AI Cost & Routing Control Plane

Kontrakt wizualny i interakcyjny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu jest po angielsku, a tabela z §13 jest kanoniczna: T001 przenosi ją 1:1 do `docs/landing-page-brief.md` (Section 4B), a komponenty odwzorowują ją 1:1.

## 1. Kierunek

- **Prosto, nowocześnie, monochromatycznie**: ten sam język co sekcja 4 `#how`, czyli karty `1px` na `--color-bg-card`, okno `.how-window`, chipy mono w kształcie pigułki, siatka 4/8 px i jeden mocny akcent (`--color-fg`) dla stanu aktywnego.
- Sekcja opowiada o **dopasowaniu** jednego ticketu: najpierw Intake go doprecyzowuje i ocenia, potem tier steruje ścieżką, modelami i cache, a raport pokazuje skutek. Dla ciągłości używamy tego samego przykładowego ticketu co w sekcji 4 („CSV export”).
- Jedyny element interaktywny to suwak. Reszta jest prezentacyjna: bez hoverów, `cursor: pointer` i fokusu na chipach, wierszach czy oknie.
- **Zakazy:** nowe hexy, gradienty (także w `mask-image` i do wypełnienia toru suwaka), kolorowe badge'e, `--brand-*`, `--audit-*`, `--hero-*`, atrybut `style` w renderze, H4–H6, `form`/`a`/`button` w mockach i nowe zależności.
- **Nie** robimy dekoracyjnego tła sekcji (kropek, kratki, plamy). Sekcja 4 ma tło, sekcja 3 ma kratkę, a 4B ma być spokojnym „panelem” na `--color-bg`.

## 2. Układ

### 2.1 Desktop (≥1024px)

```
MULTI-LLM & COST CONTROL
Right model for every role. Built to cut AI spend—not burn it.
Running a single frontier model on every prompt drains …          (lead, max 64ch)

┌──────────── 5fr ────────────┐ gap 48 ┌──────────────────── 7fr ────────────────────┐
│ .cost-card.cost-intake       │        │ .cost-card.cost-metrics                       │
│ [◌] 00 · BEFORE THE PIPELINE │        │ H3 Model routing per role                     │
│ H3 Intake AI Assistant       │        │ Intake     [▮▯▯ Lightweight]                  │
│ 1 Clarify requirements       │        │ Architect  [▮▮▯ Mid-tier]                     │
│ 2 Detect gaps                │        │ Designer   [▮▮▯ Mid-tier · UI scope only]     │
│ 3 Ask key questions          │        │ Developer  [▮▮▯ Mid-tier]                     │
│ ┌ mock Q / A ──────────────┐ │        │ Reviewer   [▮▮▮ Flagship]                     │
│ │ Complexity Tier: 5/10    │ │        │            Different LLM family than Dev…     │
│ └──────────────────────────┘ │        │            First-pass fixes … awaiting_user…  │
│ thesis                       │        │ ───────────────────────────────────────────── │
├──────────────────────────────┤ gap 24 │ H3 KV cache efficiency                        │
│ .cost-card.cost-control      │        │ 88%   ≈ −79% input token cost vs. uncached    │
│ H3 Match the process …       │        │ [██████████████████████████████▏band▕   ]     │
│ Complexity Tier       Tier 5 │        │ Typical range: 85–90% · footnote              │
│ ○────────────●───────────○   │        ├───────────────────────────────────────────────┤
│ 1 2 3 4 5 6 7 8 9 10         │        │ H3 Full Agents Report                         │
│ ‾Fast Track‾ ‾‾Lite‾‾ ‾Full‾ │        │ ┌ ○○○ full-agents-report.md  Illustrative ex. ┐│
│ <output> Tier 5: Lite · …    │        │ │ 7 wierszy <dl>                              ││
│ ▢ Fast Track  1–3  tasks.md  │        │ └─────────────────────────────────────────────┘│
│ ▣ Lite (active) 4–6 spec.md… │        │ Every run ends with a Full Agents Report, …   │
│ ▢ Full Spec  7–10  spec.md…  │        └───────────────────────────────────────────────┘
└──────────────────────────────┘

┌──────── .multi-llm-grid (4 karty mechanizmów, 2×2, bez zmian) ────────┐
```

| Element | Wartość |
| :--- | :--- |
| `.cost-plane` | `display: grid; gap: var(--space-24); margin-bottom: var(--space-48); min-width: 0` |
| `.cost-plane` ≥1024px | `grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: var(--space-48); row-gap: var(--space-24); align-items: start` |
| `.cost-plane-intake`, `.cost-plane-metrics` | flex column, `gap: var(--space-24)`, `min-width: 0` |
| Report w prawej kolumnie | H3 i okno raportu są **poza** kartą `.cost-metrics`, jako osobny blok `.cost-report-block` (flex column, `gap: var(--space-12)`). Okno nie siedzi w karcie, więc nie ma podwójnej ramki |
| Sticky | **brak**. Kolumny mają zbliżoną wysokość, a sticky przy suwaku po lewej utrudniałoby obserwację zmian |

**Decyzja projektowa (doprecyzowanie FR-014):** lista 3 ścieżek z artefaktami należy do karty kontrolki (lewa kolumna) bezpośrednio pod suwakiem, zgodnie z `plan.md` (komponent `TierControl`). Ścieżka jest pierwszym, najbliższym skutkiem przesunięcia suwaka i powinna być w polu widzenia razem z nim, a to wyrównuje też wysokość kolumn. Prawa kolumna to „skutki kosztowe”: routing, KV i raport. Kolejność w DOM i na mobile pozostaje zgodna z FR-014.

### 2.2 Mobile/tablet (<1024px)

Jedna kolumna w kolejności DOM: Intake → kontrolka (suwak, `<output>`, ścieżki) → routing → KV → raport → karty mechanizmów.

- <1024px: `.cost-plane` ma `max-width: 720px`, wyrównanie do lewej (jak `.how-list`).
- <640px: `.cost-card` ma `padding: var(--space-20)`, a `.how-window-body` `var(--space-16)` (istniejąca reguła). `.multi-llm-grid` ma 1 kolumnę (istniejąca reguła, nie dublować).
- Od 320px brak poziomego scrolla: każde dziecko grid/flex ma `min-width: 0`, a `code`, tytuł okna i notki mają `overflow-wrap: anywhere`.

## 3. Karta bazowa `.cost-card`

| Właściwość | Wartość |
| :--- | :--- |
| Ramka / tło | `1px solid var(--color-border)`, `background-color: var(--color-bg-card)`, `border-radius: var(--radius-lg)` |
| Padding | `var(--space-24)` (`--space-20` <640px) |
| Wnętrze | flex column, `gap: var(--space-16)`, `min-width: 0` |
| Cień | brak (cień ma tylko okno raportu, zgodnie z hierarchią sekcji 4) |
| Hover | brak |

**Etykieta mono `.cost-eyebrow`**: wzorzec `.multi-llm-label`, czyli `--font-mono`, `--text-eyebrow`, 600, `letter-spacing: 0.08em`, uppercase, `--color-fg-subtle`.

**H3 `.cost-heading`**: `--text-h3`, 600, `line-height: var(--lh-subhead)`, `--color-fg`, `margin: 0`.

**Tekst pomocniczy `.cost-text`**: `--text-small`, `--lh-body`, `--color-fg-muted`, `max-width: 60ch`.

## 4. Intake AI Assistant (`IntakeAssistantCard`, FR-002, FR-003)

Struktura od góry:

1. Wiersz nagłówka (flex, `gap: var(--space-12)`, `align-items: center`): ikona w kafelku `40×40px`, `--radius-sm`, `1px solid var(--color-border)`, tło `--color-bg`, ikona `--color-fg` przez `StrokeIcon size={20}` (wzorzec `.how-node`). Obok `.cost-eyebrow` „00 · Before the pipeline starts”.
   - Ikona „pytanie w dymku” (`viewBox 0 0 24 24`): `M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z` · `M9.6 9.4a2.4 2.4 0 1 1 3.4 2.2c-.6.3-1 .8-1 1.5v.4` · `M12 16.4h.01`.
2. H3 „Intake AI Assistant” i pod nim `.cost-text` z leadem.
3. `ol.cost-intake-steps`: `list-style: none`, `gap: var(--space-12)`. Każdy `li` to grid `24px minmax(0,1fr)`, `column-gap: var(--space-12)`:
   - numer (`1`–`3`): mono, `--text-xs`, 700, `tabular-nums`, `--color-fg-subtle`, w kwadracie `24×24`, `1px solid var(--color-border)`, `--radius-sm`, wycentrowany, `aria-hidden` (semantykę numeracji daje `ol`),
   - tytuł `strong` (`--text-small`, 600, `--color-fg`) + opis (`--text-small`, `--color-fg-muted`) w jednym akapicie.
4. Mock wymiany `.cost-intake-mock` (wzorzec `.how-mock-block`: `1px solid var(--color-border)`, `--radius-sm`, tło `--color-bg-soft`, `padding: var(--space-12)`, flex column, `gap: var(--space-8)`):
   - `<dl>` z dwoma parami `dt`/`dd`: `dt` to mono `--text-xs` `--color-fg-subtle` („Intake”, „You”), `dd` to `--text-small` `--color-fg`, `margin: 0`. Pytanie asystenta jest wcięte `padding-inline-start: var(--space-12)` z `border-inline-start: 2px solid var(--color-fg)`, a odpowiedź z `2px solid var(--color-border-hover)`. To odróżnia mówców kształtem, nie kolorem.
   - Linia wyniku `.cost-intake-result`: górna ramka `1px solid var(--color-border)`, `padding-top: var(--space-8)`, mono `--text-xs`. Tekst „Complexity Tier assigned:” w `--color-fg-muted`, wartość `{N}/10` jako `strong` w `--color-fg`, 700, `tabular-nums`. To jedyny element karty zależny od tieru. Bez `aria-live`.
5. Teza `.cost-intake-thesis`: `--text-small`, 600, `--color-fg`.

Brak `form`, `button`, `a`, `input`. Mock nie reaguje na hover.

## 5. Kontrolka tieru (`TierControl`, FR-004–FR-007, FR-011)

### 5.1 Nagłówek kontrolki

- H3 „Match the process to the ticket”.
- Wiersz `.cost-range-head` (flex, `justify-content: space-between`, `align-items: baseline`, `gap: var(--space-12)`):
  - `<label htmlFor={id}>` „Complexity Tier”: `--text-small`, 600, `--color-fg`,
  - odczyt `.cost-range-readout` „Tier **5**”: `aria-hidden="true"` (wartość ogłasza suwak). Słowo „Tier” w mono `--text-xs` `--color-fg-subtle`, liczba w mono `--text-h3`, 700, `tabular-nums`, `--color-fg`. Szerokość liczby stała (`min-inline-size: 2ch; text-align: end`), więc przejście 9→10 nie przesuwa etykiety.
- Opis `.cost-text` z `id` podpiętym przez `aria-describedby` inputu (copy w §13).

### 5.2 Suwak `.cost-range`

Natywny `<input type="range" min="1" max="10" step="1">` ostylowany tak, żeby wyglądał tak samo w obu motywach i przeglądarkach:

| Część | Wartość |
| :--- | :--- |
| Input | `appearance: none; inline-size: 100%; block-size: 44px; margin: 0; background: transparent; cursor: pointer; accent-color: var(--color-fg)` (fallback) |
| Tor (`::-webkit-slider-runnable-track`, `::-moz-range-track`) | `block-size: 4px`, `border-radius: var(--radius-pill)`, `background-color: var(--color-border-hover)` jednolity. **Bez** wypełnienia gradientem do pozycji kciuka, bo pozycję pokazują kciuk, podziałki i pasma |
| Kciuk (`::-webkit-slider-thumb`, `::-moz-range-thumb`) | `24×24px`, `border-radius: var(--radius-pill)`, `background-color: var(--color-fg)`, `border: 2px solid var(--color-bg-card)`, `box-shadow: 0 0 0 1px var(--color-fg)` (pierścień oddziela kciuk od karty w obu motywach). WebKit: `margin-top: -10px`, żeby wycentrować na torze 4px |
| Hover (`@media (hover: hover)`) | kciuk `box-shadow: 0 0 0 4px var(--color-border)`, czyli subtelna aureola bez koloru |
| Active (`:active`) | kciuk `cursor: grabbing`, ta sama aureola |
| `:focus-visible` | globalny `outline: 2px solid var(--color-accent)` na inpucie, `outline-offset: 4px`, `border-radius: var(--radius-sm)`. **Nie** wyłączać outline'u |
| Disabled | nie występuje |

- `aria-valuetext` = `Tier {N} of 10 — {Track}`, a `aria-describedby` wskazuje na opis z 5.1.
- `onChange` (React → zdarzenie `input`): `clampTier(e.currentTarget.valueAsNumber)`. Klawiatura jest natywna (strzałki, PageUp/PageDown, Home/End).
- Pole dotyku: `block-size: 44px` na całej szerokości.

### 5.3 Podziałki i pasma (`aria-hidden="true"`)

Obie linijki dzielą geometrię kciuka. Środek kciuka dla tieru `t` leży w `12px + (t−1)/9 · (100% − 24px)`, więc oba kontenery mają `padding-inline: var(--space-12)`.

- `.cost-ticks`: flex, `justify-content: space-between`, `margin-top: calc(-1 * var(--space-8))`. 10 spanów o **zerowej szerokości** (`inline-size: 0; display: flex; justify-content: center; white-space: nowrap`), dzięki czemu cyfra jest dokładnie pod środkiem kciuka. Cyfry: mono `--text-xs`, `tabular-nums`, `--color-fg-subtle`. Aktywna (`data-active='true'`): `--color-fg`, 700.
- `.cost-bands`: grid `grid-template-columns: 2.5fr 3fr 3.5fr` (granice w połowie między 3/4 i 6/7), `column-gap: var(--space-4)`, `margin-top: var(--space-8)`. Każde pasmo `.cost-band`: `border-top: 2px solid var(--color-border)`, `padding-top: var(--space-4)`, mono `--text-xs`, `--color-fg-subtle`, `text-align: center`, `overflow-wrap: anywhere`. Aktywne (`data-active='true'`): `border-top-color: var(--color-fg)`, `--color-fg`, 700. Teksty to „Fast Track”, „Lite”, „Full Spec”.

### 5.4 Podsumowanie na żywo `<output>` (FR-011)

- Jedyny element z `aria-live="polite"` w sekcji: `<output className="cost-summary" htmlFor={rangeId} aria-live="polite">`.
- **Widoczny**, bezpośrednio pod pasmami, jako odczyt z panelu: mono `--text-xs`, `--color-fg-muted`, `padding: var(--space-8) var(--space-12)`, `1px solid var(--color-border)`, `--radius-sm`, tło `--color-bg-soft`, `overflow-wrap: anywhere`, `tabular-nums`.
- Szablon (§13): `Tier {N}: {Track} · KV cache {kv}% · Architect {on Mid-tier | on Flagship | skipped}`.
- Implementacja: `<output>` może być renderowany przez kontener (prop/children `TierControl`), ale w DOM ma być dokładnie jeden, w karcie kontrolki.

### 5.5 Lista ścieżek `ul.cost-tracks` (FR-007)

- `aria-label="Spec tracks"`, flex column, `gap: var(--space-8)`, `list-style: none`.
- `li.cost-track` to grid `12px minmax(0,1fr) auto`, `column-gap: var(--space-12)`, `row-gap: var(--space-4)`, `padding: var(--space-12)`, `--radius-md`, `1px solid var(--color-border)`, tło `transparent`:
  - kol. 1 to znacznik `.cost-track-marker` `12×12px`, `--radius-sm` (kwadrat, spójny z węzłami sekcji 4), `1px solid var(--color-border-hover)`, `aria-hidden`,
  - kol. 2 to nazwa (`--text-small`, 600, `--color-fg-muted`) + `.visually-hidden` „(active)” tylko w aktywnej,
  - kol. 3 to zakres „1–3” / „4–6” / „7–10”: mono `--text-xs`, `tabular-nums`, `--color-fg-subtle`,
  - wiersz 2 (kolumny 2–3) to artefakty, czyli `<code>` jako chipy inline (`flex-wrap: wrap`, `gap: var(--space-4)`). Fast Track ma dodatkowo tekst „inline task list” (`--text-xs`, `--color-fg-subtle`).

| Stan | Styl |
| :--- | :--- |
| Nieaktywna | jak wyżej. **Nie** przygaszać przez `opacity` |
| Aktywna `[data-active='true']` | ramka `1px solid var(--color-fg)` + `box-shadow: inset 0 0 0 1px var(--color-fg)` (efektywnie 2px, bez skoku layoutu), tło `--color-bg-soft`, nazwa `--color-fg` 700, znacznik wypełniony `--color-fg` |

Aktywność rozpoznaje się po grubości ramki, wypełnionym znaczniku i wadze tekstu, nie tylko po kolorze. Wiersze mają stałą treść niezależnie od tieru, więc nie ma skoku wysokości.

## 6. Routing modeli (`RoleRoutingList`, FR-008)

- H3 „Model routing per role” + `.cost-text` (§13).
- `ul.cost-routes` (`aria-label="Model routing per role"`), flex column, `list-style: none`, bez gapu: wiersze oddzielone `border-top: 1px solid var(--color-border)` (pierwszy bez ramki).
- `li.cost-route[data-role][data-model-class]` to grid `minmax(0, 10ch) minmax(0, 1fr)`, `column-gap: var(--space-16)`, `padding-block: var(--space-12)`, `align-items: center`:
  - nazwa roli: `--text-small`, 600, `--color-fg`,
  - chip klasy `.cost-model` (wzorzec `.how-role`): `inline-flex`, `align-items: center`, `gap: var(--space-8)`, mono `--text-xs`, `padding: var(--space-4) var(--space-12)`, `--radius-pill`, `justify-self: start`, `max-inline-size: 100%`, `overflow-wrap: anywhere`. W środku:
    - wskaźnik poziomu `.cost-model-level` (`aria-hidden`): 3 słupki `4×10px`, `gap: 2px`, `--radius-sm`. Pełne = `background-color: currentColor`, puste = `1px solid currentColor` + tło przezroczyste. Lightweight = 1 pełny, Mid-tier = 2, Flagship = 3, Skipped = brak wskaźnika,
    - tekst klasy, dla Designera przy tierach 4–6 z dopiskiem „· UI scope only” (`--color-fg-subtle` w stanie domyślnym).
  - notki Reviewera `.cost-route-notes` (kolumna 2, wiersz 2, zawsze widoczne): `ul` 2× `--text-xs`, `--lh-body`, `--color-fg-subtle`, z `<code>awaiting_user_input</code>`.

| `data-model-class` | Chip |
| :--- | :--- |
| `Lightweight` | `1px solid var(--color-border-hover)`, tło `--color-bg`, tekst `--color-fg-muted`, 500 |
| `Mid-tier` | `1px solid var(--color-fg-muted)`, tło `--color-bg`, tekst `--color-fg`, 600 |
| `Flagship` | `1px solid var(--color-fg)`, tło `--color-fg`, tekst `--color-fg-inverse`, 700 (odwrócenie jak `.how-role[data-active]`) |
| `Skipped` | `1px dashed var(--color-border-hover)`, tło transparentne, tekst `--color-fg-subtle`, 500, treść „Skipped”. Nazwa roli w wierszu ma `--color-fg-subtle` |

Klasa jest zawsze zapisana słowem, a poziom pokazują też słupki, więc rozróżnienie nie opiera się na kolorze. Rodziny LLM (Claude, OpenAI, Gemini) pojawiają się tylko w opisie pod H3, nigdy jako nazwy/wersje modeli w chipach.

## 7. KV cache (`KvCacheMeter`, FR-009)

Część tej samej karty `.cost-metrics`, oddzielona `border-top: 1px solid var(--color-border)` i `padding-top: var(--space-24)`.

- H3 „KV cache efficiency”.
- Wiersz metryki `.cost-kv-head` (flex, `flex-wrap: wrap`, `align-items: baseline`, `gap: var(--space-8) var(--space-16)`):
  - `.cost-kv-value`: mono `--text-h2`, 700, `tabular-nums`, `--color-fg`, `line-height: 1`, `min-inline-size: 3.5ch` (bez skoku przy zmianie cyfr). Etykieta dla czytników to `<span class="visually-hidden">KV cache hit rate: </span>`, a widoczny podpis mono `--text-xs` `--color-fg-subtle` „KV cache hit rate” stoi nad wartością,
  - `.cost-kv-impact`: `--text-small`, `--color-fg-muted`; „≈ −**{X}%** input token cost vs. uncached”, gdzie `{X}%` w `strong` mono `tabular-nums` `--color-fg`. Minus to znak U+2212.
- Tor `.cost-kv-track` (`aria-hidden`): `position: relative`, `block-size: 8px`, `--radius-pill`, `1px solid var(--color-border)`, tło `--color-bg-soft`, `margin-block: var(--space-16) var(--space-8)`.
  - `.cost-kv-fill[data-kv='85'…'90']`: `block-size: 100%`, `--radius-pill`, `background-color: var(--color-fg)`, `inline-size` 85–90% przez 6 reguł atrybutowych.
  - Wspornik pasma `.cost-kv-band` (statyczny): `position: absolute; inset-inline-start: 85%; inline-size: 5%; inset-block-end: calc(100% + 4px); block-size: 6px; border: 1px solid var(--color-fg-subtle); border-bottom: 0`. To wizualny znacznik „85–90%” nad torem.
- Pod torem flex `space-between`: z lewej mono `--text-xs` `--color-fg-subtle` „0%”, z prawej „Typical range: 85–90%”.
- Przypis `.cost-footnote`: `--text-xs`, `--color-fg-subtle`, `max-width: 60ch` (copy w §13).

## 8. Podgląd Full Agents Report (`AgentsReportPreview`, FR-010)

- `.cost-report-block`: H3 „Full Agents Report”, potem okno, potem zdanie o decyzjach (`.cost-text`).
- Okno to reuse klas: `.how-window` > `.how-window-bar` (3× `.how-window-dot`, `.how-window-title` „full-agents-report.md”, `.how-window-note` „Illustrative example”) > `.how-window-body`. Okno **nie** jest w `.how-panel`, więc ma własną ramkę, promień i `--shadow-card`. Nie przewija się wewnętrznie, wysokość wynika z treści.
- Ciało to `<dl className="cost-report">`: grid `minmax(0, 16ch) minmax(0, 1fr)`, `gap: var(--space-8) var(--space-16)`, `margin: 0`. Każda para opakowana w `div` (`display: contents` na desktopie):
  - `dt`: mono `--text-xs`, `--color-fg-subtle`, `padding-top: 2px` (wyrównanie optyczne do linii bazowej wartości),
  - `dd`: `--text-small`, `--color-fg`, `margin: 0`, `overflow-wrap: anywhere`. Liczby `tabular-nums`, tokeny w `<code>`.
- <640px: `.cost-report` to 1 kolumna, `dt` nad `dd` (`gap: var(--space-4)` w parze, `var(--space-12)` między parami).
- Wiersz 7 „Decision cue” jest wyróżniony: `dd` jako `.how-mock-block` z `border-inline-start: 2px solid var(--color-fg)`. Wskazówki to `<p>` jedna pod drugą, `min-block-size: calc(2 * 1.65em)`, co zapobiega skokowi wysokości przy przejściu tieru 8→9 na desktopie.
- Wiersz 3 „Model routing”: `Intake Lightweight · Architect Mid-tier · …` dla ról aktywnych. Gdy któraś rola jest pominięta, po kropce dochodzi `Skipped: Architect, Designer` w `--color-fg-subtle`.
- Pod oknem zdanie z §13 (`.cost-text`, `max-width: 60ch`).

## 9. Karty mechanizmów (FR-012)

Bez zmian wizualnych: `.multi-llm-grid` 2×2 (1 kolumna <640px), te same etykiety, tytuły i `<code>`. Siatka jest pod `.cost-plane`, które ma `margin-bottom: var(--space-48)`. Nie dodajemy nagłówka ani eyebrow nad siatką.

## 10. Stany (Filar 2, w adaptacji do sekcji statycznej)

| Stan | Zachowanie |
| :--- | :--- |
| **Loading** | Nie dotyczy, bo dane są lokalne i synchroniczne. Pierwszy render z tierem `5` jest kompletny. Bez skeletonów i spinnerów |
| **Empty** | Rola pominięta = chip `Skipped` (dashed) + wpis w raporcie „Skipped: …”. Nigdy pusta komórka ani „—” bez znaczenia |
| **Error / walidacja** | Wartość spoza 1–10 lub niecałkowita jest zaokrąglana i przycinana, a NaN daje `5` (`clampTier`). Bez komunikatu błędu, bo użytkownik natywnym suwakiem nie może wprowadzić złej wartości |
| **Overflow** | Długie tokeny (`awaiting_user_input`, `full-agents-report.md`, `ui-spec.md`) łamią się przez `overflow-wrap: anywhere`, a tytuł okna się skraca (`text-overflow: ellipsis`, istniejąca reguła). Chipy zawijają się w wierszu. Liczby mają stałą szerokość (`min-inline-size` + `tabular-nums`), więc zmiana tieru nie przesuwa układu |

## 11. Ruch (FR-015)

- Wszystkie `transition` dla klas `.cost-*` są **tylko** w `@media (prefers-reduced-motion: no-preference)`:
  - `.cost-track`, `.cost-model`, `.cost-band`, `.cost-ticks span`: `background-color`, `border-color`, `box-shadow`, `color` przez `var(--transition-mid)`,
  - `.cost-kv-fill`: `inline-size var(--transition-mid)`,
  - kciuk suwaka: `box-shadow var(--transition-fast)`.
- Bez `@keyframes`, liczników „odliczających” wartości, crossfade'ów i animacji przy wejściu (sekcja korzysta tylko z istniejącego `.section-fade`).
- Przy `reduce` wszystkie zmiany są natychmiastowe. Globalny blok `reduce` w `globals.css` zostaje bez zmian.

## 12. Motywy, kontrast, forced colors (FR-013, FR-016)

Pary tokenów są te same co w sekcji 4, więc kontrast tekstu wynosi ≥4.5:1 w obu motywach:

| Tekst | Tło | Uwagi |
| :--- | :--- | :--- |
| `--color-fg` / `--color-fg-muted` | `--color-bg-card`, `--color-bg-soft` | wartości, nazwy, opisy |
| `--color-fg-subtle` | `--color-bg-card`, `--color-bg-soft` | etykiety mono, notki, przypis. **Nie** używać `--color-border-hover` dla tekstu (w light ≈1.5:1) |
| `--color-fg-inverse` | `--color-fg` | chip Flagship |

- Elementy nietekstowe (tor, ramki nieaktywne) korzystają z `--color-border` / `--color-border-hover`, a stan aktywny zawsze z `--color-fg` (≥3:1).
- Pierścień fokusu jest globalny (`--color-accent`: biały w dark, `#2f5bff` w light).
- `@media (forced-colors: active)` (dopisać do istniejącego bloku ok. l. 2756):
  - `.cost-track[data-active='true']`, `.cost-model[data-model-class='Flagship']`, `.cost-band[data-active='true']` dostają `forced-color-adjust: none; border-color: Highlight; color: Highlight` (chip Flagship: `background-color: Highlight; color: HighlightText`),
  - `.cost-kv-fill` i `.cost-track[data-active='true'] .cost-track-marker` dostają `background-color: CanvasText`,
  - `.cost-kv-track` dostaje `border-color: CanvasText`,
  - kciuk suwaka zostaje natywny/systemowy (nie wymuszamy kolorów).

## 13. Copy (kanoniczne, EN)

| Miejsce | Tekst |
| :--- | :--- |
| Lead sekcji | bez zmian (obecny tekst, bez „60–75%”) |
| Intake, eyebrow | `00 · Before the pipeline starts` |
| Intake, H3 | `Intake AI Assistant` |
| Intake, lead | `The first cost control happens before any agent writes code.` |
| Krok 1 | **Clarify requirements** — `Turns a plain-language request into explicit scope and acceptance criteria.` |
| Krok 2 | **Detect gaps** — `Flags missing details and contradictions in the ticket.` |
| Krok 3 | **Ask key questions** — `Asks them before the pipeline starts, not mid-implementation.` |
| Mock, Intake | `Should the CSV export include only the filtered invoices, or the full list?` |
| Mock, You | `Only the filtered view, with the same column order as the table.` |
| Mock, wynik | `Complexity Tier assigned: {N}/10` |
| Teza | `Rework is eliminated before the first implementation token is spent.` |
| Kontrolka, H3 | `Match the process to the ticket` |
| Label | `Complexity Tier` |
| Opis (`aria-describedby`) | `Intake scores every ticket from 1 (a trivial edit) to 10 (multi-module architecture). Move the slider to see how the pipeline adapts.` |
| `aria-valuetext` | `Tier {N} of 10 — {Track}` |
| `<output>` | `Tier {N}: {Track} · KV cache {kv}% · Architect {on Mid-tier \| on Flagship \| skipped}` |
| Ścieżki | `Fast Track` · `1–3` · `tasks.md` + `inline task list`; `Lite` · `4–6` · `spec.md` `tasks.md`; `Full Spec` · `7–10` · `spec.md` `plan.md` `tasks.md` `ui-spec.md` |
| Routing, H3 | `Model routing per role` |
| Routing, opis | `Claude, OpenAI and Gemini are routed by role and tier, so you pay for flagship reasoning only where it matters.` |
| Designer 4–6 | `Mid-tier · UI scope only` |
| Reviewer, notki | `Different LLM family than Developer` · `First-pass fixes on Lightweight, cap 2 loops → awaiting_user_input` |
| KV, H3 | `KV cache efficiency` |
| KV, podpis | `KV cache hit rate` |
| KV, wpływ | `≈ −{X}% input token cost vs. uncached` |
| KV, pasmo | `Typical range: 85–90%` |
| KV, przypis | `Illustrative: assumes cached input reads cost ≈10% of the base input price. Static repository prefixes stay cached across multi-step runs.` |
| Raport, H3 | `Full Agents Report` |
| Okno | `full-agents-report.md` · `Illustrative example` |
| Wiersze `dt` | `Complexity tier` · `Spec track` · `Model routing` · `KV cache hit rate` · `Fix-loop cap` · `Cost ledger` · `Decision cue` |
| Wiersze `dd` | `{N}/10 · scored by Intake` · `{Track}` + artefakty w `<code>` · skrót routingu (§8) · `{kv}%` · `2 → awaiting_user_input` · `Input / cached / output tokens and USD per role and step` · cue (spec FR-010) |
| Pod raportem | `Every run ends with a Full Agents Report, so product and cost decisions rest on data, not guesswork.` |

Zakaz kwot USD, nazw i wersji konkretnych modeli oraz procentów spoza białej listy (85–90, 77–81, `10%`, `85–90%`).

## 14. Dostępność — podsumowanie

- Jedno pole interaktywne: natywny range z `<label>`, `aria-valuetext`, `aria-describedby` i widocznym fokusem. Kolejność Tab: suwak to jedyny przystanek w panelu.
- Jedno `aria-live="polite"` (`<output>`). Reszta wskaźników nie ma `aria-live` ani `role="status"`.
- Dekoracje `aria-hidden`: ikona, numery kroków, odczyt „Tier N”, podziałki, pasma, słupki poziomu, tor KV i wspornik pasma, kropki okna.
- Listy mają `aria-label` (`Spec tracks`, `Model routing per role`). Aktywna ścieżka ma „(active)” w `.visually-hidden`.
- Nagłówki: tylko H3 (5×: Intake, kontrolka, routing, KV, raport). Bez H4–H6.

## 15. Haki dla testów (klasy i atrybuty)

`.cost-plane[data-tier][data-track]` · `.cost-intake-result` · `input.cost-range` · `.cost-ticks span[data-active]` · `.cost-band[data-active]` · `output.cost-summary[aria-live='polite']` · `.cost-track[data-active]` · `.cost-route[data-role][data-model-class]` · `.cost-kv-value` · `.cost-kv-fill[data-kv]` · `.cost-kv-impact` · `.how-window .cost-report` · `.multi-llm-card` (4×).

## 16. Kryteria wizualnego audytu (`visual_ui_review`)

**P0/P1 (blokują):**
- brak elementu z §4–§8 albo niespójność wskaźników po zmianie tieru (np. `<output>` lub raport z inną wartością KV niż metryka),
- poziomy scroll lub nakładanie się elementów przy 390×844 albo 1440×900,
- niewidoczny fokus suwaka, suwak z polem dotyku <44px albo nieobsługiwany klawiaturą,
- stan aktywny rozróżnialny tylko kolorem,
- nowy hex, gradient, kolorowy badge albo atrybut `style`,
- animacje przy `prefers-reduced-motion: reduce`.

**P2 (nie blokują):** drobne różnice odstępów ±4px, wygląd natywnego kciuka w niszowych przeglądarkach, dopracowanie `forced-colors`.
