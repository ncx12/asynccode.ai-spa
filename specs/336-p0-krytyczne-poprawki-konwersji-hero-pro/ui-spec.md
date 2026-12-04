# UI Spec — 336 P0: Hero produktowy, ścieżka „Start building”, /terms i /privacy, Time Points bez Roadmap

**Branch**: `336-p0-krytyczne-poprawki-konwersji-hero-pro`
**Źródła**: `spec.md` (US1–US5, FR-001..012), `plan.md`
**Design System**: `src/styles/tokens.css` (dark domyślny, `:root[data-theme='light']`), klasy bazowe z `src/styles/sections.css` (`.cta-btn`, `.cta-btn-secondary`, `.hero-arch-*`, `.topbar-*`, `.section-*`), ikony `StrokeIcon`.
**Styl**: Simple & Modern (prompt nie narzuca innego kierunku) — monochromatyczna baza, akcent marki `--color-accent-brand`, sukces `--color-accent-success`, ramki `1px`, `--shadow-visual`, siatka 4/8 px.

> Zasada nadrzędna: **zero nowych kolorów hex w komponentach**. Wszystkie kolory, promienie, odstępy i fonty pochodzą z tokenów. Nowe pliki CSS: `src/styles/hero-product.css`, `src/styles/legal.css`.

---

## 0. Inwentarz tokenów używanych w tej funkcji

| Rola | Token | Dark | Light | Kontrast (tekst vs tło karty) |
| --- | --- | --- | --- | --- |
| Tło okna / karty | `--color-bg-card` | `#18181b` | `#ffffff` | — |
| Tło wiersza wewnętrznego | `--color-bg-soft` | `#09090b` | `#f8fafc` | — |
| Tekst główny | `--color-fg` | `#fff` | `#0f172a` | AAA |
| Tekst drugorzędny | `--color-fg-muted` | `#e4e4e7` | `#334155` | AAA / ≥ 10:1 |
| Tekst pomocniczy (min. 12 px) | `--color-fg-subtle` | — | — | ≥ 4.5:1 (istniejące użycie) |
| Ramka | `--color-border` / `--color-border-hover` | `#27272a` / `#71717a` | `#e5e7eb` / `#cbd5e1` | dekoracyjna |
| Status `APPROVED` (tekst + ikona) | `--color-accent-success` na `--color-accent-success-soft` | `#4ade80` | `#15803d` | 10.17:1 / ≥ 5:1 |
| Akcent pipeline (aktywna/ukończona rola – obwódka ikony) | `--color-accent-brand` | `#8ea2ff` | `#2f5bff` | ≥ 4.5:1 |
| Mono (URL, koszt, branch) | `--font-mono` + `font-variant-numeric: tabular-nums` | | | |
| Cień okna | `--shadow-visual` | | | |
| Promień okna / chipów / badge | `--radius-lg` / `--radius-sm` / `--radius-pill` | | | |

---

## 1. Topbar (landing) — `src/App.tsx`

### Struktura akcji (kolejność od lewej, bez zmian klas)
`ThemeToggle` · `a.topbar-login` **Log in** → `https://panel.asyncode.ai/login` · `a.topbar-cta` **Start building** → `https://panel.asyncode.ai/register`

- Jedyny primary w topbarze = `.topbar-cta`. `Log in` pozostaje ghost (`.topbar-login`).
- Ta sama karta (brak `target="_blank"`), `onClick` zamykający menu mobilne zostaje.
- Etykieta celowo krótka (`Start building`, 14 znaków vs poprzednie 16 w „Book a live demo”) → istniejące breakpointy `≤ 480px` / `≤ 359px` (`font-size: --text-xs`, `padding-inline` 12/8 px) mieszczą się bez zmian CSS. **Nie** zmieniać tekstu na dłuższy na mobile.
- `LiveChatFab` usunięty (import, render, plik, reguły `.livechat-fab*`). Prawy dolny róg viewportu ma być pusty.

### Stany
| Stan | Zachowanie |
| --- | --- |
| Rest / scrolled | bez zmian (`.topbar.is-scrolled`) |
| Hover / focus-visible | istniejące style `.topbar-cta:hover`, `:focus-visible` globalny ring |
| Mobile menu open | CTA widoczne obok toggle'a — bez zmian |
| Loading / Empty / Error | n/d (linki zewnętrzne, nawigacja przeglądarki) |

---

## 2. Hero — `src/components/Hero.tsx` + `src/components/HeroProductWindow.tsx`

### 2.1 Kolumna copy (`.hero-copy`)

```
[ eyebrow pill ]  SELF-SERVE SPEC-TO-PR FACTORY
h1#hero-heading   Describe a feature.
                  <span.hero-title-line>Ship a tested, previewed PR—without opening an IDE.</span>
p.hero-lead       (1–2 zdania, ≤ 58ch)
.hero-actions     [ Start building now ]  [ Book a live demo ]
ul.hero-arch-strip (aria-label="Why teams start today")
                  Start in 2 minutes · Built-in Factory Constitutions · Run 5+ tickets in parallel · BYOK (0% markup) or Managed AI
```

- **Eyebrow**: `SELF-SERVE SPEC-TO-PR FACTORY` (zachowuje klasę `.hero-eyebrow`; tekst opcjonalny — dopuszczalne pozostawienie obecnego, testy nie mogą go wymagać).
- **h1**: dokładnie „Describe a feature. Ship a tested, previewed PR—without opening an IDE.” (em dash `—` bez spacji). `max-width: 20ch` z `.hero-title` zostaje — przy 56 px tytuł łamie się na 3–4 linie; to akceptowalne. Druga linia w `.hero-title-line` (blok).
- **Lead** (rekomendowany copy, ≤ 2 zdania):
  „**asyncode.ai** turns plain-language tickets into merge-ready Pull Requests. A multi-LLM pipeline across **Claude, OpenAI, and Gemini** writes the code in an isolated `git worktree`, runs cross-model and visual review, and hands you a live preview.”
- **CTA** (jeden primary):
  - `a.cta-btn` **Start building now** → `https://panel.asyncode.ai/register`
  - `a.cta-btn-secondary` **Book a live demo** → `#contact`
- **Pasek wartości**: reużyj `.hero-arch-strip` / `.hero-arch-item` (mono, `--text-xs`, chip `--radius-sm`). Stała `HERO_VALUE_ITEMS` (4 elementy, w tej kolejności). Separator `·` NIE jest renderowany w DOM — rozdzielenie zapewnia `gap: --space-8` chipów. Chipy zawijają się (`flex-wrap`) — na 390 px oczekiwane 2–3 rzędy.

### 2.2 Kolumna wizualna — okno produktu (`figure.hero-visual > div.hero-product-window`)

Usunąć `img[src="/assets/img/board.png"]`, `figcaption.hero-board-caption`, `.hero-board-frame`. Brak jakiegokolwiek widocznego podpisu pod oknem.

#### Anatomia (desktop, kolumna ~560 px)

```
┌──────────────────────────────────────────────────────────────┐
│ ● ● ●   asyncode.ai — feat/checkout-coupons        [● Live]   │  .hero-product-chrome
├──────────────────────────────────────────────────────────────┤
│ AI INTAKE                                                    │  .hero-product-label
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ “Add coupon codes to checkout with server-side           │ │  .hero-product-intake
│ │  validation and a success toast.”                        │ │  (blockquote, --color-bg-soft)
│ └──────────────────────────────────────────────────────────┘ │
│ PIPELINE                                                     │
│ (✓) Architect → (✓) Designer → (✓) Developer → (✓) Reviewer  │  ol.hero-product-pipeline
├──────────────────────────────────────────────────────────────┤
│ [✓ APPROVED]   Preview  https://app--feat.asyncode.dev       │  .hero-product-result
│                Cost     $3.85 · 86% KV-Cache                 │  dl.hero-product-meta
└──────────────────────────────────────────────────────────────┘
```

#### Elementy i style

| Element | Markup | Styl (tokeny) |
| --- | --- | --- |
| Okno | `div.hero-product-window` (ref → `useHeroTilt`) | `background: --color-bg-card`; `border: 1px solid --color-border`; `border-radius: --radius-lg`; `box-shadow: --shadow-visual`; `overflow: hidden`; hover → `border-color: --color-border-hover` (`--transition-mid`) |
| Chrome | `div.hero-product-chrome` | `display:flex; align-items:center; gap: --space-12; padding: --space-12 --space-16; border-bottom: 1px solid --color-border; background: --color-bg-soft` |
| Kropki okna | 3× `span.hero-product-dot` w `span[aria-hidden="true"]` | 8×8 px, `--radius-pill`, `background: --color-border-hover` (monochrom — **bez** macOS-owej czerwieni/żółci/zieleni, by nie wprowadzać obcej palety) |
| Tytuł okna | `span.hero-product-title` | mono `--text-xs`, `--color-fg-muted`, `min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap` |
| Znacznik Live (opcjonalny) | `span.hero-product-live` | pill, mono `--text-eyebrow` uppercase, kolor `--color-accent-success`, tło `--color-accent-success-soft`; kropka 6 px. Bez animacji pulsowania (reduced-motion friendly z definicji). `margin-inline-start: auto` |
| Ciało | `div.hero-product-body` | `padding: --space-20`; `display:grid; gap: --space-16` |
| Etykiety sekcji | `p.hero-product-label` | mono `--text-eyebrow` (11 px), `font-weight:600`, `letter-spacing:0.08em`, uppercase, `--color-fg-subtle`* |
| Intake | `blockquote.hero-product-intake > p` | `padding: --space-12 --space-16`; `background: --color-bg-soft`; `border: 1px solid --color-border`; `border-radius: --radius-sm`; `--text-small`, `line-height: --lh-body`, `--color-fg`; `overflow-wrap:anywhere` |
| Pipeline | `ol.hero-product-pipeline` (`aria-label="Agent pipeline"`) z `li.hero-product-role[data-state="done"]` × 4 (z `HOW_ROLES`) | `display:flex; flex-wrap:wrap; align-items:center; gap: --space-8`. Każdy `li`: chip `inline-flex; gap: --space-4; padding: --space-4 --space-8 (lewa 6px dopuszczalna optycznie → zostaw 4/8); border:1px solid --color-border; border-radius: --radius-pill; --text-xs; font-weight:500; --color-fg-muted` |
| Ikona roli | `StrokeIcon size={14}` (check `M20 6 9 17l-5-5`), `aria-hidden` | `color: --color-accent-success`; `stroke-width` z `StrokeIcon` (spójnie z resztą strony) |
| Strzałka | `span.hero-product-arrow[aria-hidden="true"]` `→` między chipami (renderowana w `li` jako `::after` lub osobny `span` w `li`, NIE jako osobny `li`) | `--color-fg-subtle`, `--text-xs` |
| Wynik | `div.hero-product-result` | `border-top: 1px solid --color-border; padding: --space-16 --space-20; display:flex; flex-wrap:wrap; align-items:flex-start; gap: --space-12 --space-24` |
| Status | `p.hero-product-status` z `StrokeIcon` check + tekst `APPROVED` | pill: `padding: --space-4 --space-12`; `border-radius: --radius-pill`; `background: --color-accent-success-soft`; `color: --color-accent-success`; `border: 1px solid currentColor` (≥ 3:1 jako element nie-tekstowy); mono `--text-xs`, `font-weight:700`, `letter-spacing: 0.06em` |
| Meta | `dl.hero-product-meta` z parami `dt`/`dd` (`Preview`, `Cost`) | grid `grid-template-columns: auto minmax(0,1fr); gap: --space-4 --space-12; flex: 1 1 220px; min-width:0`. `dt`: `--text-xs`, `--color-fg-subtle`*. `dd`: mono `--text-xs`, `--color-fg`, `tabular-nums` |
| URL preview | `dd > code.hero-product-url` — **nieklikalny** tekst | `overflow-wrap:anywhere` (URL nie może rozpychać okna na 320 px); bez podkreślenia; kolor `--color-accent-brand` (sygnał „link-like”, AA w obu motywach) |
| Koszt | `dd > span.hero-product-cost` → `$3.85 · 86% KV-Cache` | mono, `tabular-nums`, `--color-fg` |

\* `--color-fg-subtle` jest dopuszczalny wyłącznie dla tekstów ≥ 11 px z `font-weight ≥ 600` (etykiety) lub ≥ 12 px; jeśli developer zmierzy < 4.5:1 w Light na `--color-bg-card`, użyć `--color-fg-muted`.

#### Semantyka / A11y
- `figure.hero-visual` → `aria-label="asyncode.ai product preview: a plain-language ticket flows through Architect, Designer, Developer and Reviewer to an approved, previewed pull request"`. **Nie** `role="img"` — treść (lista ról, status, URL, koszt) pozostaje dostępna dla czytników.
- Dekoracyjne: kropki, ikony check, strzałki, kropka „Live” → `aria-hidden="true"`.
- Każda rola ma tekst nazwy roli widoczny; stan „done” komunikowany ikoną (dekoracyjną) + wspólnym statusem `APPROVED` — dodatkowo `li` może mieć `visually-hidden` „completed” (opcjonalne; nie wymagane w testach).
- Okno **nie** zawiera elementów fokusowalnych (to ilustracja produktu). Tab z `Book a live demo` przechodzi do następnej sekcji.
- Brak tekstu w obrazie — wszystko to prawdziwy tekst (skalowanie, tłumaczenie, kontrast).

#### Tilt / motion
- `useHeroTilt(sectionRef, productWindowRef)`; reguły tilt przeniesione z `.hero-board-*` do `hero-product.css`:
  - `@media (min-width:1024px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`: `.hero-visual { perspective: 1000px }`, `.hero-product-window { transform: rotateX(var(--hero-tilt-x,0deg)) rotateY(var(--hero-tilt-y,0deg)) translateZ(0); transition: transform 240ms ease-out; will-change: transform; }`.
  - `@media (prefers-reduced-motion: reduce)` oraz `≤ 1023px` → `transform: none`.
- Brak animacji wejścia wewnątrz okna (statyczna kompozycja — „stan końcowy” przepływu). Fade sekcji `.section-fade` pozostaje bez zmian.

### 2.3 Responsywność Hero

| Viewport | Układ |
| --- | --- |
| ≥ 1024 px (1440×900) | 2 kolumny (`.hero-grid` bez zmian, gap 64). Okno wyrównane do środka pionowo względem copy. Tilt aktywny. |
| 768–1023 px | 1 kolumna (istniejący breakpoint), okno pod copy, `max-width: 640px`, wyśrodkowane? — **nie**, wyrównane do lewej krawędzi kontenera jak copy (spójna oś). |
| ≤ 480 px (390×844) | `.hero-product-body` padding `--space-16`; chrome padding `--space-12`; znacznik `Live` ukryty (`display:none`) by tytuł okna miał miejsce; pipeline zawija się (zwykle 2×2) — strzałki na końcach rzędów są dopuszczalne; `.hero-product-result` przechodzi w kolumnę (`flex-direction: column`). |
| 320 px | Brak poziomego scrolla: `min-width:0` na wszystkich dzieciach grid/flex, `overflow-wrap:anywhere` na URL i intake, tytuł okna z ellipsis. |

### 2.4 Stany (Filar 2)
| Stan | Rozstrzygnięcie |
| --- | --- |
| Loading | n/d — komponent statyczny, zero sieci/obrazów; brak skeletonu. Okno renderuje się natychmiast (poprawa LCP vs 1600×1530 PNG). |
| Empty | n/d — dane są stałymi w komponencie. |
| Error | n/d — brak zasobów zewnętrznych do załadowania. |
| Overflow | Długi tytuł okna → ellipsis; długi URL → zawijanie; długi intake → naturalne zawijanie, maks. 2–3 linie na desktopie (copy ≤ 100 znaków). |

### 2.5 Meta (index.html)
- `og:image` / `twitter:image` → `https://asyncode.ai/assets/img/telemetry-decisions.png`, + `og:image:width` `2588`, `og:image:height` `1774`, `og:image:alt` = „asyncode.ai telemetry dashboard showing the detailed history of AI decisions with per-step token and cost accounting”. Żadnej referencji do `board.png` w `index.html`.

---

## 3. Pricing — `src/components/Pricing.tsx` (tylko dane + 1 linia stopki)

### CTA per plan (renderowane istniejącym `.pricing-cta`, kolejność: primary, potem secondary)
| Plan | Primary (`.cta-btn`) | Secondary (`.cta-btn-secondary`) |
| --- | --- | --- |
| Starter $49 | Get started → `https://panel.asyncode.ai/register?plan=starter` | Book a live demo → `#contact` |
| Team $149 (featured) | Get started → `…/register?plan=team` | Book a live demo → `#contact` |
| Agency / Scale $399 | **Get started** → `…/register?plan=agency` | **Book a live demo** → `#contact` |
| Enterprise from $999 | Contact sales → `#contact` | — |

- Agency zyskuje drugi przycisk → wysokość stopki karty = Starter/Team. Upewnić się, że kontener CTA w karcie ma `margin-top:auto` (CTA wyrównane do dołu na wspólnej linii w siatce 4 kolumn) — jeśli już tak jest, brak zmian CSS.
- Mobile: przyciski 100% szerokości stosowo (istniejące zachowanie).

### Stopka „Typical raw API token spend”
```
Typical raw API token spend: ~$0.35–$2 (Fast-Track / Lite fix) · ~$3.50–$5.50 (Full feature with spec, tests & Cross-Model Review).
~20 shipped PRs/month ≈ $45–$75 in raw API tokens.
```
- Kwoty w `.pricing-compare-spend-amount` (istniejąca klasa; dopilnować `tabular-nums` + `white-space: nowrap`, by `~$3.50–$5.50` nie łamało się w środku).
- ROI jako osobny `p.pricing-compare-footnote-line` (trzecia linia) z `<strong>ROI benchmark:</strong>` + `span.pricing-compare-roi` — czytelniej niż doklejanie do już długiej linii; kolor jak reszta stopki.
- En dash `–` w zakresach, `≈` jako znak (nie „~=”).

---

## 4. Final CTA — `src/components/FinalCta.tsx`
- Eyebrow `GET STARTED` (bez zmian). Heading bez zmian lub krótszy wariant: „Ready to put your backlog on async autopilot?” — zostaje.
- Body (rekomendacja): „Create your workspace in two minutes, connect a repository, and run your first ticket—or book a live demo and we'll run three real tickets from your backlog together.”
- Akcje: `a.cta-btn` **Start building now** → `https://panel.asyncode.ai/register`; `a.cta-btn-secondary` **Book a live demo** → `mailto:hello@asyncode.ai?subject=asyncode.ai%20Live%20Demo%20Request`.
- Usunięty „View sample workflow” (Hick: max 2 akcje).

---

## 5. Telemetry — `src/components/ProductVisuals.tsx`

### Karta Config Checkpoints
```
┌──────────────────────────────────────────────────────────┐
│ [✓ Included in Team]  (opcjonalny chip success)          │
│ Config Checkpoints (Time Points)                  (h3)   │
│ Before vs. After Config Checkpoints — measure exact Δ    │
│ cost, P95 latency, success rate, and review loops after  │
│ every settings change.                                   │
└──────────────────────────────────────────────────────────┘
```
- Klasy: `.telemetry-roadmap*` → `.telemetry-checkpoints`, `-head`, `-title`, `-desc` (rename in place, ta sama geometria).
- Usunąć: `span.roadmap-badge`, `#time-points-status` (`visually-hidden`), `aria-describedby`, reguły `.roadmap-badge`.
- Jeżeli dotychczasowa karta miała przerywaną ramkę / przygaszony styl „planned” — zmienić na pełną kartę (`border: 1px solid --color-border`, `background: --color-bg-card`, pełne `--color-fg`), by wizualnie nie sugerowała „wkrótce”.
- Chip `Included in Team` (opcjonalny, rekomendowany jako sygnał wdrożenia): pill mono `--text-eyebrow` uppercase, `--color-accent-success` / `--color-accent-success-soft`. Testy nie mogą go wymagać.

### Język atrybutów
- `figure.visuals-figure[aria-label]` = „asyncode.ai telemetry dashboard preview”.
- `img.visuals-img[alt]` = „asyncode.ai telemetry dashboard showing the detailed history of AI decisions with per-step token and cost accounting”.
- Zero polskich znaków w atrybutach w całym `src/`.

---

## 6. Strony prawne `/terms`, `/privacy` — `src/pages/LegalPage.tsx` + `src/styles/legal.css`

### Layout
```
┌ header.topbar.legal-topbar ───────────────────────────────────────────┐
│ [logo → /]                                 [ThemeToggle] [Back to home]│
└───────────────────────────────────────────────────────────────────────┘
main#main-content.legal-page
  article.container.legal-article  (max-width: 72ch treści)
    p.section-eyebrow   LEGAL
    h1                  Terms of Service | Privacy Policy
    p.legal-updated     Last updated: December 4, 2026   (mono, tabular-nums, --color-fg-subtle)
    p.legal-intro       (lead, --text-lead, --color-fg-muted)
    nav.legal-toc[aria-label="On this page"]
      ol › a[href="#acceptance"] …   (karta --color-bg-card, border, --radius-md)
    section#<id>.legal-section › h2 + p + ul
    …
    section#contact › … a[href="mailto:hello@asyncode.ai"]
Footer (sectionHrefPrefix="/")
```

### Typografia i rytm
| Element | Styl |
| --- | --- |
| `.legal-page` | `padding-top: calc(var(--topbar-h) + var(--space-64))`; `padding-bottom: --space-96`; tło `--color-bg` |
| `.legal-article` | treść w kolumnie `max-width: 72ch` (wyrównana do lewej krawędzi kontenera na desktopie; wewnątrz `.container`) |
| `h1` | `--text-h2` (stron prawnych nie krzyczymy rozmiarem H1 landing'u), `font-weight:700`, `--lh-heading`, `letter-spacing:-0.02em` |
| `.legal-intro` | `--text-lead`, `--lh-lead`, `--color-fg-muted`, `margin-top: --space-16` |
| `.legal-toc` | `margin-block: --space-32 --space-48`; `padding: --space-20 --space-24`; karta; `ol` 2 kolumny ≥ 768 px (`columns: 2; column-gap: --space-32`), 1 kolumna mobile; linki `--text-small`, `--color-fg-muted`, hover `--color-fg` + underline |
| `h2` | `--text-h3`, `font-weight:600`, `--lh-subhead`, `margin-top: --space-48`, `scroll-margin-top: calc(var(--topbar-h) + var(--space-24))` (kotwice nie chowają się pod fixed topbarem) |
| `p`, `li` | `--text-body`, `--lh-body`, `--color-fg-muted`; odstęp między akapitami `--space-12`; `ul` z `padding-left: --space-20`, `li + li` `--space-8` |
| Linki w treści | `--color-accent-brand`, underline `text-underline-offset: 3px`, hover grubsza linia |
| `strong` | `--color-fg` |

### Topbar strony prawnej
- Reużywa `.topbar` (tło, blur, wysokość). Bez nawigacji sekcji i bez hamburgera.
- Logo `a[href="/"]` `aria-label="asyncode.ai home"` (desktop: pełny logotyp, mobile: sygnet — te same klasy co landing).
- `a.cta-btn-secondary.legal-back[href="/"]` „Back to home” z `StrokeIcon` strzałką w lewo (`aria-hidden`) — secondary, bo na stronie prawnej nie ma primary CTA sprzedażowego (świadomie: dokument, nie lejek). Na ≤ 359 px dopuszczalne skrócenie do samej ikony + `aria-label="Back to home"` — rekomendacja: utrzymać tekst „Home” jeśli brakuje miejsca.

### Treść (minimum sekcji — `src/constants/legal.ts`)
**Terms of Service**: `acceptance` Acceptance of terms · `account` Your account & access security · `plans` Plans & billing (flat team fee, never per-seat) · `ai-usage` AI usage: BYOK & Managed AI (BYOK — 0% markup, paid directly to your provider; Managed AI — transparent token billing, no hidden margins) · `ownership` Your code & outputs (you own repositories, specs, PRs) · `acceptable-use` Acceptable use · `availability` Availability & limitation of liability · `termination` Termination · `changes` Changes to these terms · `contact` Contact (`hello@asyncode.ai`).
**Privacy Policy**: `data-we-collect` (account, repository code processed in isolated worktrees, usage telemetry) · `purpose` · `api-keys` (BYOK keys encrypted at rest, never shown in UI or logs) · `subprocessors` (LLM providers you choose: Anthropic, OpenAI, Google; hosting) · `retention` Retention & deletion · `rights` Your rights (GDPR) · `local-storage` (only theme preference in `localStorage`) · `contact`.

Micro-copy: zwięzłe zdania, brak żargonu prawniczego tam, gdzie da się prościej; bez placeholderów typu „[Company name]” w widocznym tekście — jeśli brak nazwy podmiotu, używać „asyncode.ai” („we”, „us”).

### Stany strony prawnej
| Stan | Rozstrzygnięcie |
| --- | --- |
| Loading | n/d — treść statyczna w bundlu. |
| Empty | n/d. |
| Error / nieznana ścieżka | Nieznany pathname → landing (bez 404). |
| Overflow | długie słowa / adresy e-mail: `overflow-wrap: anywhere` w `.legal-article`; TOC zawija tekst linków. |
| Deep link `#section` | `scroll-margin-top`; `useEffect` przewija do góry tylko gdy brak `location.hash`. |

### A11y
- `skip-link` „Skip to content” → `#main-content` (jak landing).
- Jeden `h1`, kolejne `h2` bez przeskoków.
- `document.title` = `Terms of Service — asyncode.ai` / `Privacy Policy — asyncode.ai`.
- Fokus widoczny na wszystkich linkach TOC i treści (globalny `:focus-visible`).

---

## 7. Stopka — `src/components/Footer.tsx`

```
footer-top:     [logo]  tagline   |  nav sekcji  |  socials
footer-bottom:  © 2026 asyncode.ai. All rights reserved.     Terms of Service · Privacy Policy
```
- `.footer-bottom` → `display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap: --space-12 --space-24` (desktop); ≤ 640 px → `flex-direction: column; justify-content:center` (wyśrodkowane, jak obecnie `text-align:center`).
- `span.footer-copyright` (tekst bez zmian).
- `nav.footer-legal[aria-label="Legal"]` → `a[href="/terms"]` „Terms of Service”, `a[href="/privacy"]` „Privacy Policy”; `display:flex; gap: --space-16`; `--text-xs`; kolor `--color-fg-subtle`, hover/focus `--color-fg` + underline. Bez separatora `·` w DOM (gap wystarcza). Cel dotyku: `padding-block: --space-4` (wysokość ≥ 24 px — WCAG 2.2 target size minimum).
- Na stronach prawnych `sectionHrefPrefix="/"` → linki sekcji `/#how`, logo `/#hero`.
- Na `/terms` aktywny link „Terms of Service” dostaje `aria-current="page"` (opcjonalne, rekomendowane).

---

## 8. Checklist wizualnego audytu (dla `visual_ui_review`)

**P0/P1 (blokujące)**
- [ ] Hero nie pokazuje `board.png` ani podpisu brand-boardu; okno produktu z 4 rolami, `APPROVED`, URL, kosztem jest widoczne i czytelne w Dark i Light.
- [ ] Brak poziomego scrolla strony na 320 / 390 px (Hero, Pricing, stopka, /terms, /privacy).
- [ ] W każdym widoku dokładnie jeden primary CTA na kontekst (topbar, Hero, karta Pricing, Final CTA).
- [ ] Hrefy CTA zgodne z tabelami §1–§4.
- [ ] Brak `Roadmap` / `Planned feature` w `#telemetry`; brak FAB livechat.
- [ ] `/terms` i `/privacy` renderują stronę prawną z topbarem (logo → `/`, ThemeToggle, Back to home), `h1`, TOC, sekcjami i stopką z linkami prawnymi.
- [ ] Kontrast tekstu ≥ 4.5:1, statusu/ramek statusu ≥ 3:1 w obu motywach.

**P2 (nieblokujące)**
- Optyczne wyrównanie ikon check w chipach ról, chip „Included in Team”, `aria-current` w stopce, skrócenie „Back to home” na ≤ 359 px.
