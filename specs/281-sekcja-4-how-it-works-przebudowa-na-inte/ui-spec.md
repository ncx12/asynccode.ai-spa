# UI Spec #281: How it works — oś „ticket → reviewed PR”

Kontrakt wizualny i interakcyjny dla `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu jest po angielsku.

## 1. Kierunek

- Prosto i nowocześnie, monochromatycznie: ramki `1px`, siatka 4/8 px, jeden mocny akcent (aktywny etap w `--color-fg`).
- Sekcja 4 opowiada o **czasie** (jeden ticket, cztery stany). Sekcja 3 to katalog gwarancji. Dlatego nie używamy poziomego raila, pulsów, okrągłych węzłów z halo, tokenów `--audit-*` ani siatki w kratkę. Tło to kropki, oś jest pionowa, a węzły to kwadraty z zaokrągleniem.
- Bez nowych hexów, gradientów (także w `mask-image`), kolorowych badge'y, literału `monospace`, atrybutów `style` w renderze i nowych zależności.
- Ten sam przykładowy ticket („CSV export”) przechodzi przez wszystkie 4 mocki.

## 2. Układ

### 2.1 Tryb `tabs` (≥1024px, dostępne `matchMedia` i `IntersectionObserver`)

```
WORKFLOW
From plain-language ticket to reviewed Pull Request in four stages.
Every ticket advances through dedicated roles— …

┌──────── 5fr ─────────┐  gap 48  ┌──────────────── 7fr (sticky) ───────────────┐
│ ┃[▣] 01              │          │ (Architect) (Designer) (Developer) (Reviewer)│
│ ┃    Connect Repo &… │          │ ┌─────────────────────────────────────────┐ │
│ ┃    opis            │          │ │ ○○○  new-ticket       Illustrative example│ │
│ │[▣] 02              │          │ ├─────────────────────────────────────────┤ │
│ │    Architecture, … │          │ │ treść artefaktu aktywnego etapu         │ │
│ │[▣] 03 …            │          │ │                                         │ │
│ │[▣] 04 …            │          │ └─────────────────────────────────────────┘ │
└──────────────────────┘          └─────────────────────────────────────────────┘
```

| Element | Wartość |
| :--- | :--- |
| Siatka `.how-layout` | `minmax(0, 5fr) minmax(0, 7fr)`, `column-gap: var(--space-48)` |
| Krok `.how-tab` | `min-height: 40vh`, grid `40px minmax(0,1fr)`, `column-gap: var(--space-16)`, zawartość wyśrodkowana w pionie, `padding: var(--space-24) var(--space-16) var(--space-24) 0`, `text-align: left`, `width: 100%`, `cursor: pointer` |
| Kolumna `.how-panel-column` | `position: sticky; top: calc(var(--topbar-h) + var(--space-24)); align-self: start` |
| Wysokość kolumny | `height: min(560px, calc(100vh - var(--topbar-h) - var(--space-48)))`, flex column, `gap: var(--space-16)` |
| `.how-panel-stack` | `flex: 1; min-height: 0; display: grid; grid-template: minmax(0,1fr) / minmax(0,1fr)` |
| Panele | wszystkie w `grid-area: 1 / 1; min-height: 0` |

Stała wysokość okna oznacza brak skoków przy zmianie etapu. Nadmiar treści przewija się **w ciele okna**, które jest elementem `tabpanel` (dzięki `tabIndex=0` da się je przewinąć klawiaturą). `560px` to wymiar układu pionowego, nie szerokości.

### 2.2 Tryb `list` (<1024px lub brak API)

```
01  [▣]
H3  Connect Repo & Delegate
opis
(Architect) (Designer) (Developer) (Reviewer)
┌ ○○○ new-ticket   Illustrative example ┐
│ artefakt                              │
└───────────────────────────────────────┘
── gap 48 ──
02 …
```

- `ol.how-list`: jedna kolumna, `gap: var(--space-48)`, `max-width: 720px`, wyrównana do lewej jak nagłówek.
- `li.how-stage`: flex column, `gap: var(--space-12)`, `min-width: 0`. Numer i ikona w jednym wierszu.
- Okno ma wysokość z treści, bez wewnętrznego scrolla. Wszystko rozwinięte. Bez sticky, tablist, linii postępu, parallax-owych zależności i typingu.

Od 375px do 1440px+: każde dziecko grid/flex ma `min-width: 0`, a długie tokeny `overflow-wrap: anywhere`.

## 3. Stepper

### 3.1 Anatomia

- **Oś:** `.how-track` szerokości `2px`, `background-color: var(--color-border)`, od góry do dołu listy, wyśrodkowana pod węzłami (`left: 19px`), `aria-hidden`.
- **Wypełnienie:** `.how-track-fill`, `background-color: var(--color-fg)`, `transform: scaleY(var(--how-progress, 0))`, `transform-origin: top`, bez `transition`.
- **Węzeł:** `.how-node` `40×40px`, `border-radius: var(--radius-sm)`, `1px solid var(--color-border)`, tło `var(--color-bg)` (nieprzezroczyste, przykrywa oś), `StrokeIcon size={20}`. Środek węzła w pionie pokrywa się ze środkiem kroku.
- **Numer** `.how-step-num`: mono, `--text-small`, 700, `tabular-nums`, `--color-fg-subtle`, `aria-hidden`.
- **Tytuł** `.how-stage-title`: `--text-h3`, 600, `line-height: 1.3`, `--color-fg`.
- **Opis** `.how-step-desc` / `.how-stage-desc`: `--text-small`, `--lh-body`, `--color-fg-muted`, `max-width: 48ch`.

Stary styl numeru (`--color-border-hover`) w light mode ma kontrast ok. 1.5:1, więc **nie wolno go przenosić**.

### 3.2 Stany kroku

| Stan | Węzeł | Tekst | Kontener |
| :--- | :--- | :--- | :--- |
| Nieaktywny | ramka `--color-border`, ikona `--color-fg-muted` | jak w 3.1 | tło przezroczyste |
| Hover (`hover: hover`) | ramka `--color-fg-muted` | bez zmian | `--color-bg-soft` |
| Aktywny `[aria-selected='true']` | tło `--color-fg`, ikona `--color-fg-inverse` | numer w `--color-fg` | `--color-bg-soft` |
| Focus-visible | globalny outline, `outline-offset: -2px` | — | — |

`border-radius: var(--radius-md)` na kroku. Aktywność sygnalizuje wypełnienie węzła, nie sam kolor tekstu. Nieaktywnych kroków **nie przygaszać przez `opacity`**.

Ikony (`viewBox 0 0 24 24`, tylko w `StrokeIcon`):

| Etap | Motyw | Ścieżki |
| :--- | :--- | :--- |
| 01 | wysłanie ticketu | `M22 2 11 13` · `M22 2 15 22l-4-9-9-4z` |
| 02 | dokument | `M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z` · `M14 3v5h5` · `M9 13h6` · `M9 17h4` |
| 03 | gałęzie | `M6 3v12` · okręgi `(18,6,r3)`, `(6,18,r3)` · `M18 9a9 9 0 0 1-9 9` |
| 04 | scalenie | okręgi `(6,6,r3)`, `(18,18,r3)` · `M6 21V9a9 9 0 0 0 9 9` |

## 4. Role chips

- `ul.how-roles` z `aria-label="Roles"`, `flex-wrap: wrap`, `gap: var(--space-8)`. Bez strzałek między chipami (sekwencja jest w leadzie).
- Chip: `span`/`li`, mono, `--text-xs`, `padding: var(--space-4) var(--space-12)`, `--radius-pill`. Nie jest interaktywny: brak hover i fokusu.

| Stan | Styl |
| :--- | :--- |
| Nieaktywny | `1px dashed var(--color-border-hover)`, `--color-fg-subtle`, waga 500, tło `--color-bg` |
| Aktywny `[data-active='true']` | `1px solid var(--color-fg)`, tło `--color-fg`, tekst `--color-fg-inverse`, waga 700, ukryty tekst „(active)” |

| Etap | Aktywne |
| :--- | :--- |
| 01 | żadna (ukryty tekst listy: „No role active yet”) |
| 02 | Architect, Designer |
| 03 | Developer |
| 04 | Designer, Reviewer |

Ukryty tekst: istniejąca globalna klasa `.visually-hidden` (`src/styles/sections.css`), bez nowej klasy. Rodzic chipa i przycisku merge ma `position: relative`.

## 5. Artifact panel (okno)

- `.how-window`: `1px solid var(--color-border)`, `--radius-lg`, tło `--color-bg-card`, `box-shadow: var(--shadow-card)`, `overflow: hidden`, flex column.
- Pasek `.how-window-bar`: min. `40px`, `padding: var(--space-8) var(--space-16)`, tło `--color-bg-soft`, dolna ramka. Od lewej: 3 kropki `8px` (`--color-border-hover`, `aria-hidden`), nazwa okna (mono `--text-xs`, `truncate`, `min-width: 0`), po prawej `Illustrative example` (`--text-xs`, `--color-fg-subtle`).
- Ciało `.how-window-body`: `padding: var(--space-20)` (`--space-16` poniżej 640px), flex column, `gap: var(--space-12)`. W `tabs` dodatkowo `flex: 1; min-height: 0; overflow: auto`.
- Bloki wewnętrzne `.how-mock-block`: `1px solid var(--color-border)`, `--radius-sm`, `padding: var(--space-12)`, tło `--color-bg-soft`. `code` wewnątrz bloku dostaje tło `--color-bg-card`.
- Rozmiar tekstu: min. `--text-xs`. Etykiety pól `--color-fg-subtle`, wartości `--color-fg`.
- Zero `form`, `input`, `button`, `a`, `label`, H4–H6. Brak hoverów i `cursor: pointer`.

### 5.1 Mock 01 — okno `new-ticket`

```
Title          Add CSV export to the invoices list
Description    Users need to download the filtered invoices as a CSV
               file. See the screenshot for button placement.
Attachment     [🖼] screenshot.png
─ Guardrails ─
minModel       Lowest tier allowed for this ticket
maxModel       Highest tier allowed for this ticket
Budget         Budget guardrail: set per ticket
Status         Ready to delegate
```

- `dl` z etykietami; `minModel`, `maxModel`, `screenshot.png` w `<code>`.
- Pola jako `.how-mock-block`. Ikona załącznika to `StrokeIcon size={16}`, bez obrazka rastrowego.
- Poniżej 480px etykieta nad wartością, powyżej kolumny `96px minmax(0,1fr)`.

### 5.2 Mock 02 — okno `spec artifacts`

Siatka `repeat(auto-fit, minmax(min(100%, 200px), 1fr))`, `gap: var(--space-12)`. Cztery bloki; nazwa pliku w `<code>`, treść jako lista krótkich linii mono:

| Plik | Linie |
| :--- | :--- |
| `spec.md` | `## Goal` · `Export filtered invoices as CSV` · `## Acceptance criteria` |
| `plan.md` | `## Affected modules` · `Reuse the existing invoice filters` · `## Test strategy` |
| `tasks.md` | `- [ ] Add export endpoint` · `- [ ] Add export button` · `- [ ] Cover with tests` |
| `ui-spec.md` | `## States` · `Loading · Empty · Error` · `Button next to filters` |

Pod siatką, `--text-xs`: `Large multi-module requests can split into an Epic.`
Znaczniki `- [ ]` to tekst, nie checkboxy.

### 5.3 Mock 03 — okno `parallel worktrees`

`ul.how-log`, mono `--text-xs`, `line-height: 1.8`, `white-space: pre-wrap; overflow-wrap: anywhere`. Linie `li.how-log-line`:

```
$ git worktree add ../wt-api -b ticket/csv-export-api
$ git worktree add ../wt-ui -b ticket/csv-export-ui
[api] typecheck … passed
[ui]  typecheck … passed
[api] unit + integration tests … passed
[ui]  unit tests … passed
[merge] Git conflict detected … resolved
✓ Worktrees ready for review
```

Polecenia w `--color-fg`, wyniki w `--color-fg-muted`, ostatnia linia 700. Bez liczb testów i czasów, bez migającego kursora w pętli.

### 5.4 Mock 04 — okno `review & merge`

1. Blok werdyktu: `Independent Reviewer · from a different LLM family` + badge `APPROVED` (`<code>`, tło `--color-fg`, tekst `--color-fg-inverse`, ikona ✓ `aria-hidden`).
2. Lista z ikonami ✓: `Visual UI audit on a live ephemeral environment` · `Requested fixes applied` · `Tests passing`.
3. Blok `Live preview`: `<code>https://<project>--<branch>.asyncode.dev</code>` (w JSX jako string; tekst, nie link; łamie się).
4. `span.how-mock-merge` „Merge Pull Request”: pełna szerokość, min. `40px`, `--radius-pill`, tło `--color-fg`, tekst `--color-fg-inverse`, 600, `cursor: default`, `user-select: none`, bez hover i fokusu. Po nim `.visually-hidden`: „(illustration, not an active button)”.
5. `--text-xs`: `Or let auto-merge close the loop.`

## 6. Interakcje i ARIA (tryb `tabs`)

| Wejście | Efekt |
| :--- | :--- |
| Scroll | Etap przecinający środkowy pas viewportu staje się aktywny; oś wypełnia się |
| Klik / `Enter` / `Space` | Wybiera etap; strona się nie przewija |
| `↓` `→` / `↑` `←` | Następny / poprzedni z zawijaniem; fokus = wybór |
| `Home` / `End` | Pierwszy / ostatni |
| `Tab` | Aktywny tab → aktywny panel → dalsza treść strony |

- `tablist`: `aria-orientation="vertical"`, `aria-labelledby="how-heading"`.
- `tab`: `id="how-tab-{id}"`, `aria-selected`, `aria-controls="how-panel-{id}"`, roving `tabIndex`, `aria-labelledby="how-tab-title-{id}"`, `aria-describedby="how-tab-desc-{id}"`. W środku wyłącznie `span`, `code`, `svg`.
- `tabpanel`: `id="how-panel-{id}"`, `data-active`, `tabIndex` 0/-1, `aria-labelledby="how-tab-title-{id}"`. To doprecyzowanie względem `plan.md`: nazwą panelu jest sam tytuł etapu, a nie cały opis.
- Brak `aria-live`. Obserwator nie przenosi fokusu i nie przewija strony.
- Scroll do tabu tylko przy nawigacji klawiaturą, gdy tab jest poza viewportem (`block: 'center'`).
- Zawsze dokładnie jeden etap aktywny; domyślnie 01.
- Ramka fokusu panelu: `outline-offset: -2px`, aby `overflow` jej nie ucinał.

## 7. Motion

Wszystkie `transition` i `animation` reguł `.how-*` żyją **wyłącznie** w `@media (prefers-reduced-motion: no-preference)`.

| Efekt | Parametry |
| :--- | :--- |
| Crossfade panelu | nieaktywny: `opacity: 0; transform: translateY(var(--space-8)); visibility: hidden`; aktywny: `1 / none / visible`; `240ms ease-out`. `visibility` znika po `240ms`, pojawia się od razu |
| Stany kroku i chipów | `background-color`, `border-color`, `color`: `var(--transition-mid)` |
| Typing logu | tylko `[data-active='true'] .how-log-line`: `howType` z `clip-path: inset(0 100% 0 0)` → `inset(0)`, `500ms steps(24, end) both`; opóźnienie linii `n`: `(n-1) × 300ms` przez `:nth-child`. Jednorazowo, restart po powrocie na etap. Całość < 3 s |
| Parallaksa tła | `HOW_GRID_SCROLL_PARALLAX_PX = 16` przez `useScrollParallax` |

Tło `.how-backdrop`: `position: absolute; inset: calc(-1 * var(--space-32)); z-index: -1; pointer-events: none`, `background-image: var(--hero-dots)`, `background-size: var(--hero-dots-size)`, `opacity: 0.5`, `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0)`, bez maski. Sekcja: `position: relative; isolation: isolate; overflow: clip` (**nie** `hidden`, bo psuje sticky).

Reduced motion: natychmiastowa podmiana panelu, pełny log od razu, tło nieruchome. Oś postępu nadal pokazuje pozycję.

`forced-colors: active` (osobny, nowy blok): backdrop `display: none`; wypełnienie osi, aktywny węzeł i aktywny chip rozróżnialne (`Highlight` / `HighlightText` lub dodatkowa ramka `2px`).

## 8. Cztery stany

Sekcja jest statyczna: nie ma żądań ani formularzy.

| Stan | Zachowanie |
| :--- | :--- |
| Loading / Pending | Brak spinnerów i skeletonów; treść jest w pierwszym renderze. Typing to dekoracja, pełny tekst jest w DOM |
| Empty | Nie występuje: 4 etapy to stałe, typowane dane. Panel nigdy nie jest pusty, bo zawsze jest aktywny etap |
| Error / Degraded | Brak `matchMedia` lub `IntersectionObserver` → tryb `list` z pełną treścią, bez komunikatu o błędzie |
| Populated / Overflow | Zawijanie logu, URL i nazw gałęzi; `truncate` tylko dla nazwy okna; w niskim oknie przewija się ciało panelu |

## 9. Kontrast i motywy

Wyłącznie tokeny `--color-*`, więc oba motywy działają bez nowych tokenów. Policzony kontrast na tłach `bg`, `bg-soft`, `bg-card`:

| Tekst | Dark (min.) | Light (min.) |
| :--- | :--- | :--- |
| `--color-fg` | 17.7:1 | 16.3:1 (także na `#f1f5f9`) |
| `--color-fg-muted` | 13.9:1 | 9.4:1 |
| `--color-fg-subtle` | 8.8:1 | 5.1:1 |
| `--color-fg-inverse` na `--color-fg` | >17:1 | >17:1 |

`--color-border` i `--color-border-hover` są tylko dla ramek i dekoracji, nigdy dla tekstu.

## 10. Wizualne kryteria odbioru

- [ ] `1440×900`, oba motywy: dwie kolumny, panel przykleja się 24px pod topbarem, bez skoków wysokości.
- [ ] `1280×650` i `1024×768`: okno mieści się w viewport, nadmiar przewija się wewnątrz.
- [ ] `390×844` i `375px`: jedna kolumna, brak poziomego scrolla, log i URL zawinięte.
- [ ] Aktywny etap rozpoznawalny bez koloru (wypełniony węzeł), aktywne chipy mają pełną ramkę i wagę 700.
- [ ] Scrollem da się aktywować wszystkie 4 etapy w obu kierunkach.
- [ ] Focus ring widoczny na tabach i panelu.
- [ ] Reduced motion: brak crossfade, typingu i parallaksy.
- [ ] Sekcja wyraźnie różni się od sekcji 3 i nie wprowadza nowych kolorów.
