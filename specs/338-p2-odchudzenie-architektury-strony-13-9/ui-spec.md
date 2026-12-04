# UI/UX Design Contract — P2: 13 → 9 bloków, Topbar 5 pozycji, „Start in 2 minutes”

**Feature Branch**: `338-p2-odchudzenie-architektury-strony-13-9`
**Źródła**: `specs/338-p2-odchudzenie-architektury-strony-13-9/spec.md`, `plan.md`, `tasks.md`
**Kierunek stylistyczny**: brak nowego kierunku w prompcie → **zachowanie istniejącego Design Systemu** (monochromatyczny „dark enterprise” + Light Mode z `src/styles/tokens.css`), styl prosty i nowoczesny. Cel wizualny to **redukcja**, nie dekoracja: mniej bloków, równy rytm, jedna oś czytania.

---

## 0. Zasady nadrzędne (obowiązują każdy nowy/zmieniony blok)

1. **Tylko tokeny** z `src/styles/tokens.css`: tła `--color-bg`, `--color-bg-soft`, `--color-bg-card`, `--color-bg-card-hover`; tekst `--color-fg`, `--color-fg-muted`, `--color-fg-subtle`; obramowania `--color-border`, `--color-border-hover`; akcenty semantyczne `--color-accent-brand(-soft)`, `--color-accent-success(-soft|-on-soft)`, `--color-accent-warning(-soft)`, `--color-accent-info(-soft)`; promienie `--radius-sm|md|lg|pill`; cienie `--shadow-card(-hover)`, `--shadow-visual`; odstępy `--space-*`; typografia `--text-*`, `--lh-*`, `--font-mono`. **Zakaz** literałów HEX/RGB w `src/styles/sections-flow.css`, zakaz atrybutu `style` w JSX, zakaz nowych bibliotek.
2. **Reuse-first klas**: nowy markup używa istniejących klas wszędzie, gdzie istnieją (`.section-pad`, `.section-fade`, `.container`, `.section-header`, `.section-eyebrow`, `.section-heading`, `.section-lead`, `.review-*`, `.audit-checklist*`, `.db-chips`/`.db-chip`, `.stream-*`, `.how-window*`, `.cost-card`, `.cost-heading`, `.cost-text`, `.use-case-*`, `.cta-btn`, `.cta-btn-secondary`). Nowe klasy tylko dla nowych struktur (lista w §11) — wszystkie w `src/styles/sections-flow.css`.
3. **Rytm sekcji**: każda sekcja `main > section` = `.section-pad` (96 px góra/dół) + `.section-header` (max 640 px, `margin-bottom: --space-48`). Tło sekcji naprzemiennie **nie jest wprowadzane** — separację robi sam whitespace i istniejące `.section-fade`; nie dodajemy nowych gradientów ani poświat.
4. **Akcent 60-30-10**: 60% `--color-bg`, 30% powierzchnie `--color-bg-card`/`--color-bg-soft` z obrysem `1px --color-border`, 10% akcent (`--color-accent-brand` dla numerów/aktywnych stanów, `--color-accent-success` wyłącznie dla „pass/green/APPROVED”).
5. **Jeden Primary CTA na blok**: Hero (`Start building now`), Topbar (`Start building`), Pricing (karty planów – istniejące, bez zmian), `#contact`: pasek Start ma `Create your workspace →` jako `.cta-btn`, a panel Final CTA zachowuje `Start building now` — patrz §9.3 dla rozstrzygnięcia hierarchii.
6. **Siatka 4/8 px**, cyfry/liczby (`01`, `78–94%`, `8`, ceny) z `font-variant-numeric: tabular-nums`.

---

## 1. Mapa architektury informacji (kolejność i rytm)

| # | Blok | `section#id` | Eyebrow | H2 | Charakter wizualny |
|---|------|--------------|---------|----|---------------------|
| 1 | Hero | `#hero` | — (H1) | — | bez zmian |
| 2 | The Shift | `#shift` | bez zmian | bez zmian | bez zmian |
| 3 | How It Works | `#how` | `0-TO-PR WORKFLOW` | `From plain-language ticket to a previewed, reviewed PR in four steps.` | stepper/lista + **kontrakt etapu** |
| 4 | Quality Gate & Live Control | `#quality` | `QUALITY GATE & LIVE CONTROL` | `Deterministic tests first. A second model next. You stay in control throughout.` | 2 kolumny: bramka │ stream |
| 5 | Adaptive Cost Engine | `#cost-control` | `ADAPTIVE COST ENGINE` | `One complexity slider sizes the process, the models, and the spend.` | interaktywny `.cost-plane` + 4 mechanizmy |
| 6 | Telemetry | `#telemetry` | `CONTROLLED TELEMETRY` (bez zmian) | bez zmian | + karta `AI Telemetry Analyst` |
| 7 | Real Proof | `#proof` | `REAL PROOF` | `Asyncode built asyncode.ai in 1 day.` | statystyka + 3 fakty, krótki blok |
| 8 | Comparison + Who It's For | `#comparison` | `HOW WE COMPARE` (bez zmian) | bez zmian | tabela + 3 karty ICP |
| 9a | Pricing | `#pricing` | bez zmian | bez zmian | bez zmian |
| 9b | Start + Final CTA | `#contact` | `GET STARTED` (panel) | bez zmian | pasek 3 kroków + panel CTA |
| — | Footer | `footer` | — | — | 5 linków nav |

**Rytm przewijania (zamierzony)**: gęsty interaktywny (3) → dwukolumnowy dowodowy (4) → gęsty interaktywny (5) → wizualny zrzut (6) → **krótki, oddychający** (7) → tabela (8) → konwersja (9). Blok 7 celowo jest najkrótszy na stronie — pełni rolę „pauzy” między dwiema gęstymi sekcjami.

**Nagłówki**: dokładnie 1 × H1 (Hero), 9 × H2 w kolejności z tabeli (Shift, How, Quality, Cost, Telemetry, Proof, Comparison, Pricing, Final CTA). Pasek Start = H3 wewnątrz `#contact`. Brak przeskoków H2 → H4.

---

## 2. Topbar (`src/App.tsx`, `src/constants/navigation.ts`)

### 2.1 Struktura (desktop ≥ 1024 px)
`[Logo] ··· [How it works] [Quality & Cost] [Telemetry & Proof] [Comparison] [Pricing] ··· [ThemeToggle] [Log in] [Start building]`

- Kolejność i etykiety `NAV_LINKS` dokładnie: `How it works` → `#how`, `Quality & Cost` → `#quality`, `Telemetry & Proof` → `#telemetry`, `Comparison` → `#comparison`, `Pricing` → `#pricing`.
- Znak `&` renderowany jako tekst (w JSX `&amp;` nie jest potrzebny w stringu stałej). Etykiety **nie łamią się** w linii: `white-space: nowrap` na linku (istniejąca reguła topbaru — zweryfikować, nie dublować).
- Prawa strona bez zmian wizualnych: `ThemeToggle` (ikonowy, `aria-label` istniejący), `Log in` (styl tekstowy/ghost), `Start building` (istniejący primary — jedyny wypełniony przycisk w Topbarze). Te same karty (bez `target="_blank"`).
- 5 krótszych pozycji daje więcej oddechu: **nie** zwiększamy `gap` ponad istniejącą wartość — zostawiamy istniejący odstęp; zysk miejsca ma wyeliminować ryzyko zawijania w zakresie 1024–1280 px.

### 2.2 Stan aktywny (scroll-spy)
- Aktywny link: istniejąca klasa `.is-active` + `aria-current="location"`. Maksymalnie **jeden** aktywny link.
- Grupowanie: `Quality & Cost` aktywny dla `#quality` **i** `#cost-control`; `Telemetry & Proof` dla `#telemetry` **i** `#proof`. Wizualnie brak różnicy między „trafieniem” w pierwszą i drugą sekcję grupy (stabilny wskaźnik — bez migotania przy przejściu `#quality → #cost-control`).
- Gdy viewport jest w `#hero`, `#shift` lub `#contact` — żaden link nie jest aktywny (stan spoczynku, zgodnie z obecną logiką).

### 2.3 Menu mobilne (< 1024 px)
- Ten sam zestaw 5 linków, w pionie, w istniejącym panelu menu; potem `Log in` i `Start building` (pełna szerokość — istniejące style).
- Interakcje bez zmian: klik w link zamyka menu; `Escape` zamyka i zwraca focus na przycisk menu; widoczny `:focus-visible`.
- Krótsza lista (5 vs 7) = menu mieści się bez przewijania na `390×844`.

### 2.4 Stopka (`src/components/Footer.tsx`)
- Renderuje te same 5 linków 1:1 z `NAV_LINKS` (bez zmian komponentu). Na `/terms` i `/privacy` prefiks `/` (istniejąca logika). `/terms` i `/privacy` pozostają.

---

## 3. Blok 3 — How It Works: 0-to-PR w 4 krokach (`#how`)

### 3.1 Nagłówek
- Eyebrow `0-TO-PR WORKFLOW`; H2 `From plain-language ticket to a previewed, reviewed PR in four steps.`
- Lead (≤ 2 zdania, max 60ch): musi zawierać sekwencję ról **`Architect → Designer → Developer → Reviewer`** oraz frazę **Factory Constitutions** (`<strong>`). Propozycja copy:
  „Four specialised agents—Architect → Designer → Developer → Reviewer—carry every ticket through the same governed pipeline, with built-in **Factory Constitutions** enforcing SOLID, DRY, and zero placeholders.”

### 3.2 Kontrakt etapu `StageContract` (`dl.how-contract`)
Renderowany **w panelu aktywnego etapu** (`HowStepper`, wewnątrz każdego `role="tabpanel"`, **nad** `ArtifactPanel`) oraz w każdym elemencie `HowStageList` (pod opisem etapu, nad artefaktem).

Anatomia:
```
┌───────────────────────────────────────────────────────────┐  .how-contract (bg-soft, 1px border, radius-md, pad 16)
│ YOU        Describe the ticket in plain language, …       │  dt: mono eyebrow 11px, fg-subtle, uppercase, 0.1em
│ FACTORY    AI Intake clarifies scope, flags gaps, and …   │  dd: 14px, lh-body, fg-muted
│ ARTIFACTS  [scoped ticket]                                │  dd > code: chip mono 12px
└───────────────────────────────────────────────────────────┘
```
- Siatka: `display: grid; grid-template-columns: max-content minmax(0, 1fr); column-gap: --space-16; row-gap: --space-12;`. Pary `dt`/`dd` w kolejności `You`, `Factory`, `Artifacts`. Kolumna `dt` wyrównana do linii bazowej `dd` (`align-items: baseline`).
- Rozróżnienie „Ty vs fabryka” bez dodatkowych kolorów: `dt` `You` ma kolor `--color-accent-brand` (jedyny akcent — to Twoja akcja), `Factory` i `Artifacts` `--color-fg-subtle`. Kontrast `--color-accent-brand` na `--color-bg-soft` ≥ 4.5:1 w obu motywach (tokeny opisane w `tokens.css`).
- Artefakty: każdy w osobnym `<code class="how-contract-artifact">` — chip `--font-mono`, `--text-xs`, `padding: 2px 8px` (siatka 4: `--space-4 --space-8`), `border: 1px solid --color-border`, `border-radius: --radius-sm`, tło `--color-bg-card`, `white-space: nowrap`; kontener `dd` `display:flex; flex-wrap:wrap; gap: --space-8`. `APPROVED` dodatkowo `data-tone="success"` → tekst `--color-accent-success-on-soft`, tło `--color-accent-success-soft` (opcjonalne, P2).
- Wewnątrz `Factory` dla etapu 03 fragment `git worktree` jako `<code>` inline (bez chipa — dziedziczy styl `code` z globals).
- Mobile < 640 px: siatka zmienia się na 1 kolumnę (`grid-template-columns: 1fr`), `dt` nad `dd` z `row-gap: --space-4` w parze i `--space-12` między parami.
- Overflow: `dd { min-width: 0; overflow-wrap: anywhere; }` — długie nazwy (`*.asyncode.dev`, `per-step cost log`) nigdy nie rozpychają panelu.
- Treść 4 kontraktów — dosłownie wg `spec.md` US1.1 (nie skracać, nie parafrazować).

### 3.3 Co znika wizualnie
Brak sekcji `#capabilities` (rail audytu z poświatą i siatką tła). Sekcja `#how` **nie przejmuje** dekoracji audit-rail (grid backdrop / glow) — pozostaje jej obecna oprawa (`--how-glow-dots-opacity`). Tokeny `--audit-*` w `tokens.css` mogą zostać usunięte tylko jeśli nie są już używane przez żadną regułę (Developer weryfikuje grep; to nie jest bloker UI).

### 3.4 Stany
- Loading: brak (statyczne). Empty: N/A (4 stałe etapy). Error: N/A. Overflow: §3.2. Interakcja tabs/list i klawiatura (strzałki, Home/End) — bez zmian.

---

## 4. Blok 4 — Quality Gate & Live Control (`#quality`)

`section#quality.section-quality.section-pad.section-fade[aria-labelledby="quality-heading"]`

### 4.1 Nagłówek
Eyebrow `QUALITY GATE & LIVE CONTROL`; H2 (`#quality-heading`) `Deterministic tests first. A second model next. You stay in control throughout.`; lead (propozycja): „Every diff passes hard tests, an independent model review, and a real-browser audit on its own preview—while you can watch and steer the agents live.”

### 4.2 Układ
```
≥1024px  .quality-layout: grid minmax(0,1.1fr) | minmax(0,1fr), gap --space-32, align-items:start
┌──────────────── LEWA: ol.quality-gate ───────────┐ ┌──── PRAWA: .quality-live ─────────┐
│ ●01 Deterministic Code Test Gate                 │ │ H3 Live Agent Stream &            │
│ │   opis + chipy: typecheck · lint · tests       │ │    Mid-Flight Steering            │
│ │                                                │ │ ul.stream-points (3)              │
│ ●02 Cross-Model Review                           │ │ figure.how-window.stream-window   │
│ │   ol.review-loop (4) + .review-verdict         │ │   (log 6 wpisów)                  │
│ │                                                │ │   figcaption Illustrative stream  │
│ ●03 Visual UI Audit & Multi-DB Previews          │ └───────────────────────────────────┘
│     .audit-checklist (4) + .db-chips (4) + desc  │
└──────────────────────────────────────────────────┘
<1024px  jedna kolumna: bramka (01→03), potem stream; gap --space-48
```
- Prawa kolumna od 1024 px: `position: sticky; top: calc(var(--topbar-h) + var(--space-24));` — stream pozostaje w polu widzenia, gdy użytkownik czyta 3 kroki bramki. Wyłączone przy `prefers-reduced-motion` nie jest wymagane (sticky to nie animacja), ale **wyłączone < 1024 px**.

### 4.3 Lewa część — `ol.quality-gate`
- Każdy krok `li.quality-gate-step` = karta `.review-card` (reuse: tło `--color-bg-card`, `1px --color-border`, `--radius-lg`, padding `--space-24`).
- Oś procesu: pionowa linia łącząca kroki (`::before` na `ol`, `1px solid --color-border`, po lewej, przez środek znaczników) — subtelna, bez animacji. Znacznik kroku `span.quality-gate-num` (`01`, `02`, `03`, `aria-hidden="true"`): okrąg 32×32, `--radius-pill`, `1px --color-border-hover`, tło `--color-bg`, mono `--text-xs`, `tabular-nums`, kolor `--color-accent-brand`. Numer znaczy kolejność, stąd `ol` przekazuje semantykę czytnikom.
- Odstęp między krokami `--space-16`; między znacznikiem a kartą `--space-16`.
- **01 Deterministic Code Test Gate** (H3 `.quality-gate-title`): opis dosłownie wg spec. Pod opisem rząd 3 chipów statycznych `ul.quality-gate-checks` (`typecheck`, `lint`, `unit & integration tests`) — reuse wyglądu `.db-chip`, z ikoną check `StrokeIcon size={16}` (`aria-hidden`) w kolorze `--color-accent-success`. Krok ma lewy akcent `border-left: 2px solid --color-accent-success` — jedyne wyróżnienie, komunikuje „twarda bramka”. (P2: jeśli koliduje z osią, wystarczy kolor ikony.)
- **02 Cross-Model Review** (H3): dotychczasowa `ol.review-loop` (4 kroki, numeracja `.review-step-num`) + `.review-verdict` (`Cross-Model Verdict`) — markup 1:1 z `ReviewAudit.tsx`; podtytuł „Self-healing review loop” zostaje jako zwykły akapit `.review-subhead`-like **nie H3** (H3 jest już tytułem kroku) — użyć `<p class="quality-gate-kicker">` mono eyebrow.
- **03 Visual UI Audit & Multi-DB Previews** (H3): wewnątrz dwie pod-grupy bez kart zagnieżdżonych (unikamy karty w karcie): (a) `ul.audit-checklist` 4 pozycje, w 2 kolumnach ≥ 640 px (`grid-template-columns: repeat(2, minmax(0,1fr))`), (b) separator `1px --color-border` (`border-top` + `padding-top: --space-16`), `ul.db-chips[aria-label="Supported ephemeral database engines"]` + akapit `.preview-envs-desc` z `<code>*.asyncode.dev</code>`.

### 4.4 Prawa część — `.quality-live`
- Kontener bez karty (stream sam jest „oknem”). H3 `Live Agent Stream & Mid-Flight Steering` (`.quality-live-title`, rozmiar `--text-h3`).
- `ul.stream-points` — 3 punkty; tytuły punktów są **H4** (`.stream-point-title`, poprzednio H3 — degradacja wymagana hierarchią). Punkty w jednej kolumnie, `gap --space-16`, każdy z lewym markerem 2 px `--color-border-hover`.
- `figure.how-window.stream-window` — markup 1:1 z `LiveAgentStream.tsx`: pasek okna (3 kropki `aria-hidden`, tytuł `live-agent-stream`, nota `Live channel`), `ol.stream-log` z **6** wpisami, `data-role` kolorowany istniejącymi regułami `.stream-role[data-role]`. Linia `You → Developer: reuse the existing validator` wyróżniona istniejącym stylem roli `you`. `figcaption.stream-caption` `Illustrative stream`.
- **Zero kontrolek**: brak inputów, przycisków „Send”, kursora pisania. Brak animowanego „typingu” (zgodność z reduced-motion i jasność, że to ilustracja).
- Overflow logu: `.stream-message { overflow-wrap: anywhere; }`, okno `max-width: 100%`, bez `overflow-x` na 320 px.

### 4.5 Stany
Statyczne — Loading/Empty/Error N/A; overflow jw. Treść ilustracyjna jawnie podpisana (`Illustrative stream`), co pełni rolę „stanu demonstracyjnego”.

---

## 5. Blok 5 — Adaptive Cost Engine (`#cost-control`)

`section#cost-control.section-cost-engine.section-pad.section-fade[aria-labelledby="cost-control-heading"]`

### 5.1 Nagłówek
Eyebrow `ADAPTIVE COST ENGINE`; H2 `One complexity slider sizes the process, the models, and the spend.`; lead (propozycja): „Intake scores each ticket 1–10. That single score picks the spec mode, routes each role to the right model, and keeps your KV-cache hot—so small fixes stay cheap and big changes stay governed.”

### 5.2 Układ `.cost-plane` (bez zmian geometrii, nowa karta w kolumnie intake)
```
.cost-plane-intake                         .cost-plane-metrics
┌ IntakeAssistantCard ────────────┐       ┌ RoleRoutingList + KvCacheMeter ┐
├ TierControl (slider 1–10)       │       ├ AgentsReportPreview            │
│   .cost-tracks (3 tryby + scope)│       ├ ModelRangeCard                 │
├ ModeSelectionCard  ◄── NOWA     │       └────────────────────────────────┘
└─────────────────────────────────┘
ul.multi-llm-grid — 4 mechanizmy kosztowe (bez zmian)
```
- Suwak pozostaje **jedynym** punktem wejścia i wizualnym centrum sekcji (focus ring, readout `Tier N`, `aria-valuetext`, `output[aria-live="polite"]` — bez zmian).

### 5.3 `TierControl` — `scopeExamples` w `.cost-track`
- Nowy element `span.cost-track-examples` **pod** `.cost-track-range`, przed `.cost-track-artifacts`: `--text-small`, `--color-fg-muted`, `--lh-body`, `min-width:0; overflow-wrap:anywhere`.
- Widoczny dla wszystkich 3 trybów (nie tylko aktywnego) — aktywność komunikuje istniejący `data-active` (marker + obrys). Nieaktywne tryby: treść w `--color-fg-subtle` (już ≥ AA na kartach wg tokenów); nie stosować `opacity < 1` dla tekstu (ryzyko AA).
- To jest **jedyne** miejsce na stronie z opisem 3 trybów (`Fast-Track · 1–4 files`, `Spec Lite · 2–8 files`, `Full Spec · 9+ files`). Pasek `.cost-bands` (`aria-hidden`) zostaje jako wizualna skala nad listą.

### 5.4 Nowa karta `ModeSelectionCard`
- Kontener `div.cost-card.cost-modes` (reuse wyglądu `.cost-card`). H3 `.cost-heading` `How the mode is chosen`.
- `ul.cost-modes-list` — 3 reguły (`Auto classifier`, `Step 0 Escape Hatch`, `Manual override`): każda `li` w układzie blokowym (nie siatka dwukolumnowa — kolumna intake jest za wąska): `strong.cost-modes-title` (`--text-small`, 600, `--color-fg`) nad `span` opisu (`--text-small`, `--color-fg-muted`); separatory między regułami `border-top: 1px solid --color-border`, `padding-block: --space-12`.
- Podsekcja `Code Graph & blast radius`: separator `--space-24` + `1px --color-border`, nagłówek **H4** `.cost-modes-subhead` (mono eyebrow styl: `--font-mono`, `--text-eyebrow`, uppercase, `--color-fg-subtle`, ale semantycznie H4), `ul.cost-graph-list` 3 punkty z ikoną check `StrokeIcon size={16}` `aria-hidden`, kolor ikony `--color-accent-brand`, wyrównanie ikony do pierwszej linii tekstu (`align-items: flex-start`, `margin-top: 2px`).
- Karta statyczna, nie reaguje na suwak (unikamy fałszywej interaktywności). P2: reguła `Manual override` może dostać dopisek „(you)” — nie wymagane.

### 5.5 Stany
- Suwak: wartości graniczne 1 i 10 (clamp — bez zmian); focus-visible istniejący; klawiatura ←/→/Home/End natywnie.
- Overflow: długie nazwy modeli/artefaktów w `RoleRoutingList`/`AgentsReportPreview` — istniejące reguły; nowe elementy z `min-width:0`.
- Loading/Empty/Error: N/A (dane lokalne, deterministyczne).

---

## 6. Blok 6 — Telemetry (`#telemetry`) + AI Telemetry Analyst

- Bez zmian: nagłówek, zrzut `.visuals-figure`, 6 metryk, breakdowny, 2 callouty, `article.telemetry-checkpoints` (`Config Checkpoints (Time Points)`).
- Usunięty akapit `.showcase-credibility` (przeniesiony do `#proof`).
- **Nowa karta** `article.telemetry-analyst` bezpośrednio **po** `telemetry-checkpoints`. Na ≥ 1024 px obie karty (`checkpoints` + `analyst`) w jednym rzędzie: wrapper `div.telemetry-insights` `grid-template-columns: repeat(2, minmax(0,1fr)); gap --space-24`; < 1024 px — kolumna.
  - Karta: reuse wyglądu `telemetry-checkpoints` (Developer wyrównuje obie karty do identycznego paddingu/obrysu/promienia; jeśli `telemetry-checkpoints` ma specyficzny styl, `telemetry-analyst` dzieli tę samą deklarację przez selektor grupowy w `sections-flow.css`, bez duplikacji wartości).
  - H3 `AI Telemetry Analyst` + opis dosłownie wg spec US1.4.
  - Ilustracyjny przykład pytania (P2, rekomendowane): `p.telemetry-analyst-example` w stylu bąbla: mono `--text-xs`, `--color-fg-muted`, tło `--color-bg-soft`, `1px --color-border`, `--radius-md`, padding `--space-8 --space-12`, treść: „“Why did cost per ticket drop last week?” → Time Point #12: Reviewer switched to a cheaper model family.” Jeżeli właściciel produktu nie zatwierdzi przykładu — pominąć (brak zmyślonych liczb; przykład nie zawiera liczb).
  - Ikona w nagłówku karty opcjonalna (`StrokeIcon size={20}`, `aria-hidden`), spójna z rodziną ikon (stroke 1.5–2 jak istniejące).

---

## 7. Blok 7 — Real Proof (`#proof`)

`section#proof.section-proof.section-pad.section-fade[aria-labelledby="proof-heading"]`

```
≥1024px .proof-layout grid: minmax(0,0.9fr) | minmax(0,1.1fr), gap --space-48, align-items:center
┌ header ──────────────────────────────┐  ┌ .proof-stat (karta) ──────────────┐
│ REAL PROOF                           │  │  8                                 │  ← --text-step, 600, tabular-nums
│ H2 Asyncode built asyncode.ai        │  │  PRs in 1 day                      │  ← mono eyebrow, fg-subtle
│    in 1 day.                         │  ├────────────────────────────────────┤
│ p.proof-credibility                  │  │ ul.proof-facts (3, ikony check)    │
│  *Asyncode builds Asyncode.* …       │  └────────────────────────────────────┘
└──────────────────────────────────────┘
<1024px: kolumna — header, potem karta
```
- Statystyka: element `p.proof-stat-value` z tekstem dostępnym w całości: `<strong class="proof-stat-number">8</strong> <span class="proof-stat-label">PRs in 1 day</span>` — czytnik odczyta „8 PRs in 1 day” (wymagane przez test tekstowy `8 PRs in 1 day` — tekst musi być ciągły w `textContent`, spacja między elementami obowiązkowa). Liczba `8` w `--text-step` (40–64 px), kolor `--color-fg` (nie akcent — liczba sama jest akcentem przez skalę), `line-height: 1`.
- Karta `.proof-card`: tło `--color-bg-card`, `1px --color-border`, `--radius-lg`, `--shadow-card`, padding `--space-32` (mobile `--space-24`). Separator między statystyką a faktami `1px --color-border`, `margin-block: --space-24`.
- `ul.proof-facts`: 3 fakty dosłownie wg spec; ikona check `StrokeIcon size={16}` w `--color-accent-success`, `aria-hidden`; `*.asyncode.dev` w `<code>`; tekst `--text-small`/`--text-body` (`--text-body` ≥ 1024 px), `--color-fg-muted`, `gap --space-12`.
- `p.proof-credibility` (pod H2, rola leadu): `<em>Asyncode builds Asyncode.</em>` w `--color-fg`, reszta `--color-fg-muted`, max 60ch. Treść: dotychczasowy tekst credibility bez zdania zduplikowanego z faktem #3 — Developer może zostawić tylko „<em>Asyncode builds Asyncode.</em> This page is the case study.” **lub** dotychczasowe brzmienie; warunek: akapit zawiera frazę `Asyncode builds Asyncode.` i nie wprowadza nowych liczb.
- **Zakazane**: logotypy klientów, cytaty, awatary, liczniki animowane (count-up), dodatkowe metryki.
- Stany: statyczne; overflow — `min-width:0` na kolumnach.

---

## 8. Blok 8 — Comparison + Who It's For (`#comparison`)

- Tabela `.comparison-table-wrap` — bez zmian.
- Pod tabelą, odstęp `margin-top: --space-64` (wyraźny podział tematów w jednej sekcji, bez nowej sekcji): `div.use-cases[role="group"][aria-labelledby="use-cases-heading"]`.
  - Nagłówek `div.use-cases-intro` (max 640 px, `margin-bottom: --space-32`): `span.section-eyebrow` `WHO IT'S FOR`, **H3** `#use-cases-heading` `Designed for teams shipping across real production backlogs.` — rozmiar wizualny pośredni: `--text-h3` jest za mały dla nagłówka podbloku; zastosować `font-size: clamp(20px, 2.5vw, 28px)`, 600, `--lh-subhead`, `letter-spacing: -0.01em`.
  - `ul.use-cases-grid` (reuse — istniejący grid kart; ≥ 1024 px 3 kolumny, 640–1023 px 2+1 lub 1 wg istniejących reguł, < 640 px 1 kolumna). Karty `li.use-case-card` 1:1, ale tytuł karty `h4.use-case-title` (poprzednio H3) — wygląd bez zmian (klasa ta sama).
- Overflow: tabela korzysta z istniejącego trybu mobilnego `data-label`; karty `min-width:0`.

---

## 9. Blok 9 — Pricing + Start in 2 minutes + Final CTA + Footer

### 9.1 Pricing (`#pricing`)
Bez zmian (ceny $49 / $149 / $399 / from $999, linki `?plan=starter|team|agency`).

### 9.2 Pasek „Start in 2 minutes” (`#contact`, przed `.final-cta-panel`)
`div.start-steps[role="group"][aria-labelledby="start-steps-heading"]`

```
≥1024px
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ START IN 2 MINUTES (H3)                                                                       │
│ ┌ 01 ────────────────────┐  ┌ 02 ─────────────────────────┐  ┌ 03 ──────────────────────┐ [Create your workspace →] │
│ │ Connect GitHub or      │→ │ Pick BYOK (0% markup) or    │→ │ Describe your first …    │                          │
│ │ local repo             │  │ Managed AI (ready in 60s)   │  │ ship a previewed PR      │                          │
│ └────────────────────────┘  └─────────────────────────────┘  └──────────────────────────┘                          │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```
- Kontener: tło `--color-bg-soft`, `1px --color-border`, `--radius-lg`, padding `--space-24` (≥ 1024: `--space-24 --space-32`), `margin-bottom: --space-48` (oddziela od panelu Final CTA). **Lekki**: bez cienia, bez poświat — ma czytać się jak pasek pomocniczy, nie konkurencyjna karta.
- H3 `#start-steps-heading` `Start in 2 minutes`: styl mono eyebrow powiększony — `--font-mono`, `--text-small`, 600, uppercase, `letter-spacing: 0.08em`, `--color-fg`. Nad listą, `margin-bottom: --space-16`.
- Układ ≥ 1024 px: `.start-steps-body` `display:flex; align-items:center; gap: --space-24`; `ol.start-steps-list` `flex: 1 1 auto; display:grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: --space-16`; przycisk `flex: 0 0 auto`.
- Krok `li.start-step`: `display:flex; gap: --space-12; align-items: baseline`, bez karty (tylko tekst) — lekkość. Zawartość: `span.start-step-num` `01` (mono `--text-xs`, 600, `--color-accent-brand`, `tabular-nums`) + `span.start-step-sep` `·` (`aria-hidden="true"`, `--color-fg-subtle`) + `span.start-step-text` (`--text-small`, `--lh-body`, `--color-fg-muted`; frazy `BYOK (0% markup)` i `Managed AI (ready in 60s)` mogą być w `<strong>` z `--color-fg`).
  - Strzałki między krokami: **nie** w DOM; opcjonalne `::after` `→` na `li:not(:last-child)` tylko ≥ 1024 px, `--color-fg-subtle`, `content: '→' / ''` (pusty alt-text, by czytniki nie czytały). P2 — można pominąć.
- Przycisk: `a.cta-btn` `Create your workspace <span aria-hidden="true">→</span>` → `PANEL_REGISTER_URL`, ta sama karta, `white-space: nowrap`. Nazwa dostępna: „Create your workspace”.
- < 1024 px: H3, potem `ol` w 1 kolumnie (`gap --space-12`), przycisk pełnej szerokości (`width:100%`, `justify-content:center`) pod listą, `margin-top: --space-24`.
- 320 px: brak poziomego scrolla; tekst kroków zawija się (`min-width:0; overflow-wrap:anywhere` na `.start-step-text`).

### 9.3 Hierarchia CTA w `#contact`
Dwa wypełnione `.cta-btn` w jednej sekcji łamałyby filar 3, więc:
- **Pasek Start** = primary dla „zdecydowanych” (`Create your workspace →`, `.cta-btn`).
- **Panel Final CTA**: `Start building now` pozostaje `.cta-btn` (spec: panel bez zmian) — oba prowadzą do **tego samego** URL rejestracji, więc nie konkurują o różne decyzje; separacja przez osobne kontenery i `--space-48`. `Book a live demo` pozostaje `.cta-btn-secondary`.
- Zgoda projektowa: dopuszczalne wyjątkowo (identyczny cel akcji, dwa różne konteksty: „jak zacząć” vs „podsumowanie”). Jeżeli audyt wizualny uzna to za przeładowane, rekomendowana zmiana (P2, nie bloker): przycisk w pasku jako `.cta-btn-secondary`.

### 9.4 Final CTA i Footer
Bez zmian poza 5 linkami nav w stopce (§2.4). `/terms`, `/privacy` obecne.

---

## 10. Motywy, kontrast i dostępność (WCAG AA)

| Element | Dark | Light | Wymóg |
|---------|------|-------|-------|
| Tekst główny `--color-fg` na `--color-bg`/`-card` | #fff / #000, #18181b | #0f172a / #fff | ≥ 7:1 |
| `--color-fg-muted` (opisy, `dd`, kroki Start) | #e4e4e7 | #334155 | ≥ 4.5:1 |
| `--color-fg-subtle` (eyebrow, `dt` Factory/Artifacts) | rgba 0.78 | rgba 0.78 | ≥ 4.5:1 dla 11–14 px — **nie obniżać** dalej opacity |
| `--color-accent-brand` (`You`, numery `01–03`, ikony graph) | #8ea2ff | #2f5bff | ≥ 4.5:1 na bg/bg-soft/card (tokens) |
| `--color-accent-success` (ikony gate/proof) | #4ade80 | #15803d | ikony ≥ 3:1 (non-text) |

- Hierarchia: H1 → H2 (×9) → H3 (podbloki: kroki bramki, Live Stream, karty cost, Analyst, Start, Who It's For) → H4 (punkty streamu, karty ICP, `Code Graph & blast radius`). Brak przeskoków.
- Landmarki grup: `.use-cases` i `.start-steps` mają `role="group"` + `aria-labelledby`. Listy uporządkowane (`ol`) tam, gdzie kolejność ma znaczenie (bramka, log, kroki Start, review loop).
- Dekoracje `aria-hidden="true"`: numery kroków w znacznikach bramki, kropki okna, separatory `·`, strzałki `→`, ikony `StrokeIcon`.
- Focus: wszystkie linki/przyciski — istniejący globalny `:focus-visible` (outline zgodny z tokenami); pasek Start i nowe karty nie wprowadzają własnych outline.
- `prefers-reduced-motion: reduce`: nowe bloki (`.how-contract`, `.quality-*`, `.cost-modes*`, `.telemetry-analyst`, `.proof-*`, `.use-cases*`, `.start-steps*`) — `transition: none; animation: none;` (nie planujemy animacji, reguła jest bezpiecznikiem dla hover).
- `forced-colors: active`: karty i chipy nowych bloków mają `border: 1px solid CanvasText`; znaczniki bramki `border-color: CanvasText`; akcenty kolorystyczne zastępuje system (bez informacji przekazywanej wyłącznie kolorem — `You` ma etykietę tekstową, `APPROVED` jest tekstem).
- Hover (tylko `@media (hover:hover)`): karty bramki/proof/analyst — `border-color: --color-border-hover`, `transition: border-color var(--transition-fast)`. Bez translate/scale.

---

## 11. Rejestr nowych klas (`src/styles/sections-flow.css`)

| Blok | Klasy |
|------|-------|
| How | `.how-contract`, `.how-contract-term`, `.how-contract-desc`, `.how-contract-artifact` |
| Quality | `.section-quality`, `.quality-layout`, `.quality-gate`, `.quality-gate-step`, `.quality-gate-num`, `.quality-gate-title`, `.quality-gate-kicker`, `.quality-gate-checks`, `.quality-live`, `.quality-live-title` |
| Cost | `.section-cost-engine` (jeśli istniała reguła `.section-multi-llm` — przemianować), `.cost-modes`, `.cost-modes-list`, `.cost-modes-title`, `.cost-modes-subhead`, `.cost-graph-list`, `.cost-track-examples` |
| Telemetry | `.telemetry-insights`, `.telemetry-analyst`, `.telemetry-analyst-example` |
| Proof | `.section-proof`, `.proof-layout`, `.proof-credibility`, `.proof-card`, `.proof-stat-value`, `.proof-stat-number`, `.proof-stat-label`, `.proof-facts` |
| Who | `.use-cases`, `.use-cases-intro`, `.use-cases-heading` |
| Start | `.start-steps`, `.start-steps-heading`, `.start-steps-body`, `.start-steps-list`, `.start-step`, `.start-step-num`, `.start-step-sep`, `.start-step-text` |

Breakpointy wyłącznie istniejące w projekcie: `640px`, `1024px` (min-width, mobile-first). Martwe selektory do usunięcia z `src/styles/sections.css` — dokładnie lista ze `spec.md` US1.7; `.use-cases-grid`, `.use-case-*`, `.review-*`, `.audit-checklist*`, `.db-chip*`, `.stream-*`, `.how-window*`, `.cost-*`, `.multi-llm-grid/card*` **zostają**.

---

## 12. Kryteria wizualnego odbioru (dla `visual_ui_review`, 1440×900 i 390×844, Dark + Light)

**P0/P1 (blokery)**
1. Kolejność `main > section`: `hero, shift, how, quality, cost-control, telemetry, proof, comparison, pricing, contact`; żadna treść nie pojawia się dwukrotnie (3 tryby tylko w `.cost-tracks`; review tylko w `#quality`; log streamu tylko w `#quality`).
2. Topbar: 5 linków, jeden w stanie aktywnym przy scrollu (`Quality & Cost` także na `#cost-control`, `Telemetry & Proof` także na `#proof`); brak zawijania etykiet na 1024–1440 px; menu mobilne 5 linków bez przewijania na 390×844.
3. Kontrakt `You / Factory / Artifacts` widoczny w każdym z 4 etapów (tabs i list), artefakty jako chipy, brak overflow na 390 px.
4. `#quality`: 2 kolumny ≥ 1024 px, kolejność 01 Deterministic → 02 Cross-Model → 03 Visual UI Audit; stream bez kontrolek z podpisem `Illustrative stream`.
5. `#cost-control`: suwak działa, karta `How the mode is chosen` pod suwakiem, `scopeExamples` widoczne.
6. `#proof`: `8 PRs in 1 day` czytelne jako wyróżniona statystyka, 3 fakty, brak logotypów/cytatów.
7. Pasek Start: H3 + 3 kroki w rzędzie ≥ 1024 px, pionowo + przycisk pełnej szerokości < 1024 px; `Create your workspace →` prowadzi do rejestracji; brak poziomego scrolla od 320 px.
8. Kontrast AA wszystkich nowych tekstów w obu motywach; zero `style=""`; zero literałów kolorów w nowym CSS.

**P2 (nie blokują)**: strzałki `→` między krokami Start, przykład pytania Analityka, ton `success` chipa `APPROVED`, lewy akcent kroku 01, wariant secondary przycisku w pasku Start.
