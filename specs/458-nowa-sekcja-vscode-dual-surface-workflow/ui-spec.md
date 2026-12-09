# UI Spec #458: Sekcja `#vscode` — Dual-Surface Workflow, Code Wiki & MCP

Kontrakt wizualny i interakcyjny do `spec.md`, `plan.md` i `tasks.md` z tego katalogu. Copy interfejsu jest po angielsku; teksty z §4–§6 są kanoniczne. Tam, gdzie `plan.md` zostawia wybór („lub”), obowiązuje ten dokument (lista w §10).

## 1. Kierunek

- **Prosto i monochromatycznie.** Sekcja wygląda jak sąsiednie `#ai-assistant` i `#how`: obramowania `1px`, `--radius-lg`, mono eyebrow, siatka 4/8 px. Tło sekcji: `--color-bg`, bez wzoru kropek, poświaty i gradientu (te należą do `#shift` i `#how`).
- **Główna idea: jedno zadanie, dwie powierzchnie.** Użytkownik ma w 3 sekundy zobaczyć dwa równorzędne okna: Web po lewej, VS Code po prawej.
- **Hierarchia czytania:** H2 → pasek kroków → para okien → 6 kart → CTA.
- **Kolor tylko jako kropka statusu 8 px** (`success`, `warning`, `info`). Tekst statusu zawsze `--color-fg` lub `--color-fg-muted`; `--color-accent-warning` na `-soft` w Light nie spełnia 4.5:1.
- **Jeden Primary CTA:** „Start free ($0)”. Nic w makietach nie może wyglądać jak wypełniony przycisk.
- **Zakazy:** hexy i nowe tokeny, atrybut `style`, `h4`–`h6`, logotypy VS Code/Microsoft/Cursor i innych marek, linki i przyciski wewnątrz makiet, autoodtwarzanie kroków, zmyślone liczby, czasy, koszty i nazwy narzędzi MCP.

## 2. Układ

### Desktop ≥1024px

```
VS CODE EXTENSION · MCP · CODE WIKI
Product delegates from the browser. Engineers supervise,       (H2, max 820px)
diff, and merge straight from VS Code.
Lead (max 60ch)
                                                               ↓ 48
┌ 01 ──────────┐ ┌ 02 ──────────┐ ┌ 03 ──────────┐ ┌ 04 ──────────┐   tablist, gap 8
│ Submit       │ │ Check spec   │ │ Run & verify │ │ Review&merge │
└━━ aktywny ━━━┘ └──────────────┘ └──────────────┘ └──────────────┘
                                                               ↓ 24
Zdanie podsumowujące krok
                                                               ↓ 16
┌ ••• Product Owner / Client (Web) ┐     ┌ ••• Engineer / Tech Lead (VS Code) ┐
│ wiersze makiety                  │ (↔) │ wiersze makiety                    │
└──────────────────────────────────┘     └────────────────────────────────────┘
Illustrative views                                             ↓ 48
┌ karta 1 ┐ ┌ karta 2 ┐ ┌ karta 3 ┐    3 kolumny × 2 wiersze, gap 16
┌ karta 4 ┐ ┌ karta 5 ┐ ┌ karta 6 ┐
                                                               ↓ 48
[Start free ($0)]  (Book a live demo)                          do lewej
```

### Breakpointy

| Element | ≥1024 | 640–1023 | <640 (375, 390) |
|---|---|---|---|
| Pasek kroków | `repeat(4, minmax(0,1fr))` | 4 kolumny | `repeat(2, minmax(0,1fr))` |
| Split-Screen | `minmax(0,1fr) 40px minmax(0,1fr)` | 1 kolumna: Web → łącznik → VS Code | jak obok |
| Łącznik | poziomy `↔` | obrócony o 90° (`↕`) | obrócony o 90° |
| Karty | 3 kolumny | 2 kolumny | 1 kolumna |
| Padding karty / ciała okna | 24 / 20 | 24 / 20 | 16 / 16 |
| CTA | w rzędzie, gap 16 | w rzędzie | <480: pionowo, `width: 100%` |

Wszystkie kolumny to `minmax(0, 1fr)`, dzieci `min-width: 0`, `code` i tytuły `overflow-wrap: anywhere`. Zakaz `overflow-x: hidden` na sekcji jako sposobu ukrycia przepełnienia. Padding pionowy sekcji daje `.section-pad`.

## 3. Komponenty i klasy

| Element | Klasa / źródło | Styl |
|---|---|---|
| Sekcja | `.section-vscode.section-pad.section-fade` | `scroll-margin-top` jest globalne |
| Nagłówek | `.section-header` itd. | `.section-vscode .section-header { max-width: 820px }` |
| Pasek kroków | `.vscode-tablist` | grid, gap `--space-8` |
| Krok | `button.vscode-tab` | §3.1 |
| Panel kroku | `.vscode-panel[data-active]` | §3.2 |
| Podsumowanie | `p.vscode-step-summary` | `--text-body`, `--color-fg-muted`, max 72ch, margin-bottom 16 |
| Okno | `.how-window.vscode-surface-window` | reużyte `.how-window-bar/-dots/-dot/-title/-body`; `data-surface="web"` / `"vscode"`, `height: 100%` |
| Łącznik | `.vscode-handoff` (`aria-hidden`) | koło 32 px, `1px --color-border`, tło `--color-bg-card`, `StrokeIcon size={16}` |
| Karta | `article.vscode-cap-card` | §3.4 |
| CTA | `.vscode-cta-bar` | `.cta-btn` + `.cta-btn-secondary` bez nadpisań koloru |

### 3.1 Krok (tab)

- Zawartość, tylko elementy `<span>`: numer (`--font-mono`, `--text-xs`, 700, `tabular-nums`) nad tytułem (`--text-small`, 600, `line-height: 1.3`). Wyrównanie do lewej.
- `min-height: 64px`, padding `12px 16px`, `--radius-md`, `cursor: pointer`.

| Stan | Wygląd |
|---|---|
| Domyślny | tło transparentne, `1px --color-border`, numer `--color-fg-subtle`, tytuł `--color-fg-muted` |
| Hover (`@media (hover: hover)`) | tło `--color-bg-soft`, border `--color-border-hover` |
| Wybrany | tło `--color-bg-card`, border `--color-fg` i `box-shadow: inset 0 -2px 0 var(--color-fg)`, numer i tytuł `--color-fg` |
| `:focus-visible` | `outline: 2px solid var(--color-accent); outline-offset: 2px` |

### 3.2 Panel i stabilna wysokość

- W DOM są **wszystkie 4 panele**, więc każde `aria-controls` ma cel.
- **≥1024px:** panele leżą w jednej komórce grida (`grid-area: 1 / 1`), nieaktywne mają `visibility: hidden; opacity: 0`. Karty pod spodem nie skaczą przy zmianie kroku.
- **<1024px:** nieaktywne `display: none` (bez pustego miejsca po najwyższym panelu).
- Wejście aktywnego panelu: tylko `opacity`, `--transition-mid`. Znikający panel znika natychmiast. `prefers-reduced-motion`: bez przejścia.

### 3.3 Makieta okna

- Pasek: trzy kropki (`aria-hidden`) + `h3.how-window-title`. Tytuł musi być widoczny w całości: w `.section-vscode` ustaw `white-space: normal`.
- Układ ciała: lista `ul.vscode-surface-lines`, gap `--space-12`. Każdy `li` to wiersz jednego z typów:

| `kind` | Wygląd |
|---|---|
| `text` | `--text-small`, `--color-fg-muted` |
| `file` | `--font-mono`, `--text-xs`, tło `--color-bg-soft`, `1px --color-border`, `--radius-sm`, padding `8px 12px` |
| `status` | kropka 8 px w tonie + tekst `--text-small`, `--color-fg` |
| `action` | chip z obrysem `1px --color-border-hover`, `--radius-sm`, padding `4px 12px`, `--text-xs`, 600; bez wypełnienia, hovera i `cursor: pointer`; kilka chipów w `flex-wrap`, gap 8 |

- Okno VS Code odróżnia się strukturą, nie kolorem: w ≥640px ma z lewej dekoracyjny pasek aktywności 40 px (`aria-hidden`, tło `--color-bg-soft`, prawy border 1px, trzy ikony `StrokeIcon size={16}` w `--color-fg-subtle`). Poniżej 640px jest ukryty.
- Pod parą okien: `p.vscode-split-note`, `--text-xs`, `--color-fg-subtle`, margin-top 12: `Illustrative views of the web panel and the VS Code extension.` Renderowany raz, poza panelami.

### 3.4 Karta możliwości

Tło `--color-bg-card`, `1px --color-border`, `--radius-lg`, kolumna flex, gap 8. Kolejność: ikona 20 px w `--color-fg` (kafelek 40 px, `1px --color-border`, `--radius-sm`, margin-bottom 8) → eyebrow (mono, `--text-eyebrow`, 600, `0.08em`, `--color-fg-subtle`) → `h3` (`--text-h3`, 600) → opis (`--text-small`, `--color-fg-muted`) → chipy (`.assistant-mode-chip`, `margin-top: auto`, padding-top 8). Karty w wierszu są równej wysokości. Karta nie jest klikalna, więc **bez hovera**.

## 4. Copy: nagłówek, CTA

- **Eyebrow:** `VS CODE EXTENSION · MCP · CODE WIKI`
- **H2:** `Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.`
- **Lead:** `No IDE switching and zero` `git stash`(code)`. Get live file-collision protection, monitor multiple projects side by side, and explore any codebase with the built-in Code Wiki.`
- **Primary:** `Start free ($0)` → `PANEL_REGISTER_FREE_URL`, ta sama karta przeglądarki.
- **Secondary:** `Book a live demo` → `<a href="#contact">` (bez otwierania modala).

## 5. Copy: 4 kroki

Tytuły okien w każdym kroku: `Product Owner / Client (Web)` i `Engineer / Tech Lead (VS Code)`. Wyrazy w backtickach to `<code>`.

**01 — tab: `Submit the work`**
Podsumowanie: `Product describes the outcome in the browser. Engineering sees it without leaving the editor.`

| Web | VS Code |
|---|---|
| text: `Describe the change to AI Intake in plain language.` | status/info: `New task received` |
| file: `checkout-flow.png` | text: `The task appears live in the sidebar.` |
| file: `product-requirements.md` | text: `Your local branch and open files stay untouched.` |
| action: `Approve Feature Request` | |

**02 — tab: `Check the spec`**
Podsumowanie: `Product follows the plan and answers questions. The engineer checks the technical direction before code is written.`

| Web | VS Code |
|---|---|
| status/info: `Specification in progress` | file: `spec.md` + `Read-only` |
| text: `Follow the plan and answer clarifying questions.` | file: `ui-spec.md` + `Read-only` |
| | text: `Steer the work inline, right next to your code.` |
| | action: `Reply`, `Swap Agent` |

**03 — tab: `Run & verify`**
Podsumowanie: `The cloud builds and tests in an isolated` `git worktree`(code)`. Both sides watch the same run.`

| Web | VS Code |
|---|---|
| status/success: `Specification approved` | status/info: `Live SSE stream connected` |
| status/info: `Implementation running` | text: `Agents work in an isolated` `git worktree`(code)`, not in your folder.` |
| text: `Follow progress and verification gates.` | status/warning: `File-Collision Radar: overlapping edit` |
| | file: `src/checkout/total.ts` |

**04 — tab: `Review & merge`**
Podsumowanie: `Product accepts a working preview. The engineer reviews the real diff and decides how it lands.`

| Web | VS Code |
|---|---|
| status/success: `Live preview ready` | text: `Review the Virtual Diff with zero` `git stash`(code)`.` |
| file: `*.asyncode.dev` | file: `asyncode-worktree://` |
| action: `Approve result` | action: `Merge PR`, `Checkout in New Local Worktree` |

## 6. Copy: 6 kart

| # | Eyebrow | H3 | Opis | Chipy | Ikona (24×24, stroke 1.5) |
|---|---|---|---|---|---|
| 1 | `ZERO GIT STASH` | `Virtual Diffs & 1-Click Worktree Takeover` | Review agent changes through `asyncode-worktree://` without touching your working tree. Take over in a new local `git worktree` with one click. | — | rozgałęzienie git |
| 2 | `5-SECOND DELEGATION` | `Code Dispatch & Unified Intake Chat` | Select code, press the shortcut, and hand it to an agent. Or scope a larger change in the Unified Intake Chat. | `Cmd+Alt+A`, `Ctrl+Alt+A` | piorun |
| 3 | `COLLISION PROTECTION` | `Live File-Collision Radar` | Get a warning as soon as your local edits overlap with files an agent is changing in the cloud. | — | radar (koła współśrodkowe + ramię) |
| 4 | `MULTI-PROJECT COCKPIT` | `Monitor Remote & Local Repos Together` | Follow remote cloud projects and local repositories from one view in your editor. | — | siatka 2×2 |
| 5 | `CODE WIKI & CODEBASE Q&A` | `DeepWiki-Style Onboarding & Blast-Radius` | Browse `asyncode-wiki://`, ask how the code works, and check the blast radius of a change. Turn any insight into a Feature Request. | `Insight -> FR` | otwarta książka |
| 6 | `WORKS WITH YOUR AI STACK` | `Companion MCP Server (@sfaas/mcp-server)` | Connect `@sfaas/mcp-server` to the AI tools you already use. It exposes 7 stdio tools. | `Copilot Chat`, `Cursor`, `Windsurf`, `Claude Code`, `Antigravity` | wtyczka |

W opisie karty 6 fraza `7 stdio tools` jest ciągłym tekstem. Chipy to `ul` z `aria-label="{tytuł karty} highlights"`.

## 7. Interakcja i dostępność

- `role="tablist"` + `aria-label="Dual-surface workflow steps"`, bez `aria-orientation` (domyślnie poziomy). Id: `vscode-tab-01`…`04`, `vscode-panel-01`…`04`. Panel: `aria-labelledby` wskazuje tab.
- Start: krok 01. Roving `tabIndex` (wybrany `0`, reszta `-1`); aktywny panel `tabIndex={0}` z widocznym focusem, nieaktywne `-1`.
- Klik, `Enter`, `Space`: wybór. Strzałki: cyklicznie następny/poprzedni z przeniesieniem fokusu (`preventScroll: true`). `Home`/`End`: 01/04. Z `Ctrl`/`Alt`/`Meta` klawisze są ignorowane.
- Zmiana kroku nie przewija strony i nie zmienia hasha URL. Bez `aria-live`: stan ogłasza `aria-selected`.
- Ton statusu jest zawsze opisany słowami; kropka ma `aria-hidden="true"`. Numery kroków są częścią nazwy taba.
- Kontrast ≥4.5:1 dla tekstu w obu motywach; cele dotykowe ≥44 px.

## 8. Kompletność stanów

| Stan | Rozstrzygnięcie |
|---|---|
| Loading / Empty | Nie dotyczy: treść jest statyczna, z 4 kroków i 6 kart zdefiniowanych w stałych. Bez skeletonów. |
| Error | Nie dotyczy: brak żądań sieciowych i formularzy. Krok startowy jest widoczny od pierwszego renderu, także gdy `IntersectionObserver` nie działa. |
| Populated / Overflow | Długie tokeny (`asyncode-worktree://`, `@sfaas/mcp-server`, `Checkout in New Local Worktree`) zawijają się w 375px; okna rosną w dół, bez `truncate`. |

## 9. Kryteria Visual UI Review

Zrzuty: `1440x900`, `768x1024`, `390x844`, `375x812`; Light i Dark; każdy krok 01–04.

Blokery (P0/P1):
1. Sekcja nie leży między `#ai-assistant` i `#how` albo link `VS Code & MCP` nie podświetla się po dojściu do niej.
2. Poziome przewijanie strony lub ucięty tekst/token w dowolnym viewporcie 375–1440px.
3. Krok nie przełącza się myszą lub klawiaturą, focus jest niewidoczny albo strona skacze.
4. Na desktopie okna Web i VS Code nie są obok siebie; na mobile kolejność jest inna niż Web → VS Code.
5. Układ kart inny niż 3×2 desktop / 1 kolumna mobile albo brak którejś karty lub CTA.
6. Tekst poniżej 4.5:1, kolor spoza tokenów albo więcej niż jeden wypełniony przycisk w sekcji.

Reszta (różnice kilku pikseli, optyka ikon) to P2 i nie blokuje.

## 10. Doprecyzowania względem `plan.md`

1. W DOM są wszystkie 4 panele (plan opisywał tylko aktywny), aby `aria-controls` zawsze miało cel, a wysokość była stabilna. Testy treści kroku zawężać do `.vscode-panel[data-active="true"]`.
2. Tablet: Split-Screen w 1 kolumnie <1024px; karty w 2 kolumnach od 640px; pasek kroków w 4 kolumnach od 640px, poniżej 2×2 także przy 375px.
3. Nagłówki `h3` w panelach to tytuły okien; podsumowanie kroku jest akapitem.
4. Okna reużywają bazowych klas `.how-window*`; nowe reguły trafiają wyłącznie do `src/styles/vscode-workflow.css` i są zawężone do `.section-vscode` lub prefiksu `.vscode-`.
5. Scroll-spy zostaje bez zmian. `NAV_LINKS` ma `how` przed `vscode`, więc na granicy sekcji podświetlenie przechodzi na „How it works”, gdy tylko `#how` wejdzie w aktywne pasmo. To zachowanie akceptowane, nie regresja.
