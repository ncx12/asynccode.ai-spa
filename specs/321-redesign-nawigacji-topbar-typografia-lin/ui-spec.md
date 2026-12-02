# UI Spec: Redesign nawigacji (topbar) — typografia linków, hierarchia przycisków i spójność kontrolek

**Branch**: `321-redesign-nawigacji-topbar-typografia-lin` · **Powiązane**: `spec.md` (FR-001…FR-008, AC-1…AC-8), `plan.md`, `tasks.md`
**Pliki**: `src/styles/sections.css` (blok „Top-Bar”, `.theme-toggle`, reguły `.topbar*` w media queries), `src/styles/tokens.css`, `src/App.tsx` (wyłącznie `is-active` / `aria-current`), `src/hooks/useActiveSection.ts`.
**Język UI**: English (US), treści bez zmian. Dokument po polsku.

> Ten dokument jest **wizualnym kontraktem** dla `visual_ui_review`. Doprecyzowuje `spec.md` w miejscach, w których liczby ze `spec.md` nie mieszczą się w budżecie szerokości (sekcja 6). **Przy rozbieżności w wartościach wizualnych (padding, gap, wysokość pigułki hover) obowiązuje ten dokument**; kontrakty testowe AC-1…AC-8 zostają bez zmian.

---

## 1. Kierunek wizualny

Prosty i nowoczesny (Filar 7), w duchu istniejącego design systemu: monochromatyczna baza (`--color-fg` / `--color-bg`), pille `--radius-pill`, obramowania 1px, ciche stany hover. Zgłoszenie nie narzuca innego kierunku.

Zasady:
1. **Jeden casing w całym pasku**: sentence case (dokładnie jak w `NAV_LINKS`), `letter-spacing: normal`. Bez wersalików.
2. **Jedna wysokość**: każda kontrolka ma 44px (`--topbar-control-h`) i jest wyśrodkowana w pionie w pasku 64px (`--topbar-h`, bez zmian) → po 10px marginesu nad i pod.
3. **Trzy poziomy akcji**: link nawigacji (tylko tekst) → przycisk ikonowy / Log in (drugorzędne: ghost lub ramka) → **jedno** pełne CTA „Book a live demo” (Filar 3).
4. **Kolor akcentu tylko dla focusa** (`--color-accent`). Aktywna sekcja i hover korzystają z `--color-fg` i `--color-bg-card-hover`, więc pasek nie konkuruje z hero.

## 2. Anatomia (kolejność DOM = kolejność wizualna, bez zmian)

```
Desktop ≥1280
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ [asyncode.ai logo]     How it works  SpecKit  Review  Telemetry  …  Pricing    (☾) Log in [Book a live demo] │
│  .topbar-brand          .topbar-nav (flex:1, wycentrowana)            .topbar-actions          │
└──────────────────────────────────────────────────────────────────────────────────────────┘
                                ▔▔▔▔▔ ← wskaźnik aktywnej sekcji (2px, pod tekstem)

Small desktop 1024–1279          [◆] How it works  SpecKit  …  Pricing   (☾) Log in [Book a live demo]
Tablet / mobile <1024            [◆]                         (☰) (☾) Log in [Book a live demo]
                                 └ panel .topbar-nav.is-open pod paskiem (lista pionowa)
```

`◆` = znak logo (`.topbar-logo-mobile`, 23×28). Przycisk menu zostaje w obecnym miejscu w DOM (przed akcjami). **Nie zmieniamy kolejności wizualnej przez `order`**, żeby kolejność fokusu odpowiadała kolejności na ekranie (WCAG 2.4.3).

## 3. Tokeny

### 3.1 Istniejące tokeny (bez zmian wartości)

| Rola | Token | Dark | Light |
|---|---|---|---|
| Tekst linku w spoczynku | `--color-fg-muted` | `#e4e4e7` | `#334155` |
| Tekst hover / aktywny / Log in | `--color-fg` | `#ffffff` | `#0f172a` |
| Tło hover / active / aktywny wiersz panelu | `--color-bg-card-hover` | `#27272a` | `#f1f5f9` |
| Wypełnienie CTA | `--color-fg` | `#ffffff` | `#0f172a` |
| Wypełnienie CTA (hover) | `--color-fg-muted` | `#e4e4e7` | `#334155` |
| Tekst CTA | `--color-fg-inverse` | `#000000` | `#ffffff` |
| Ramka przycisków ikonowych | `--color-border` → hover `--color-border-hover` | `#27272a` → `#71717a` | `#e5e7eb` → `#cbd5e1` |
| Focus ring | `--color-accent` | `#ffffff` | `#2f5bff` |
| Tło paska po scrollu / panelu | `--color-bg-topbar` | `rgba(0,0,0,.88)` | `rgba(255,255,255,.88)` |

### 3.2 Nowe tokeny (`src/styles/tokens.css`, oba bloki motywu, zgodnie z FR-006)

| Token | Dark | Light |
|---|---|---|
| `--color-topbar-rest-border` | `rgba(255, 255, 255, 0.08)` | `rgba(15, 23, 42, 0.08)` |
| `--color-topbar-rest-scrim` | `rgba(0, 0, 0, 0.55)` | `rgba(255, 255, 255, 0.72)` |

### 3.3 Zmienne lokalne na `.topbar` (nie globalne)

| Zmienna | Wartość | Użycie |
|---|---|---|
| `--topbar-control-h` | `44px` | min-height linków, wysokość wszystkich przycisków i kontrolek ikonowych |
| `--topbar-link-pill-h` | `32px` | wysokość **widocznej** pigułki hover linku (`::before`); obszar kliknięcia nadal 44px |

Siatka: wszystkie odstępy z `--space-4/8/12/16/20/24` (wielokrotności 4px).

## 4. Typografia

| Element | Rozmiar | Waga | Line-height | Casing / tracking | Cyfry |
|---|---|---|---|---|---|
| `.topbar-link` (≥1024) | `--text-small` 14px | 500 | 1 | sentence case / `normal` | — |
| `.topbar-link` (panel <1024) | `--text-body` 16px | 500 | 1 | sentence case / `normal` | — |
| `.topbar-login` | 14px (≤400: `--text-xs` 12px) | 500 | 1 | sentence case / `normal` | — |
| `.topbar-cta` | 14px (≤400: 12px) | **600** | 1 | sentence case / `normal` | — |

Linki i przyciski mają **ten sam rozmiar (14px)** na desktopie, więc rytm jest wspólny. CTA wyróżnia się wypełnieniem i wagą 600, a nie rozmiarem. Rezygnujemy z 11px (`--text-eyebrow`) i 12px dla linków w zakresie 1024–1279, bo były nieczytelne.

## 5. Komponenty i stany

### 5.1 Link nawigacji `.topbar-link`

| Właściwość | Wartość |
|---|---|
| Obszar kliknięcia | `min-height: var(--topbar-control-h)`; `padding-inline: var(--space-8)` (wszystkie szerokości ≥1024) |
| Kształt | `position: relative`; `border-radius: var(--radius-pill)`; `white-space: nowrap` |
| Pigułka hover (`::before`) | `content:''`; `position:absolute`; `inset-inline: 0`; `top: 50%`; `height: var(--topbar-link-pill-h)`; `transform: translateY(-50%)`; `border-radius: var(--radius-pill)`; `background-color: transparent`; `z-index: -1` (link dostaje `isolation: isolate`, żeby tekst był nad pigułką) |
| Wskaźnik aktywnej sekcji (`::after`) | `position:absolute`; `inset-inline: var(--space-8)`; `bottom: var(--space-4)`; `height: 2px`; `border-radius: var(--radius-pill)`; `background-color: currentColor`; spoczynek `opacity:0; transform: scaleX(0.4)` |

> Dlaczego pigułka 32px w `::before`, a nie tło całego linku? Przy `padding-inline: 8px` tło o wysokości 44px dawałoby przysadziste „tabletki” (np. „Review” ≈ 62×44). Pigułka 32px wygląda proporcjonalnie, a cel dotykowy zostaje 44px. To doprecyzowanie FR-001: stan hover nadal używa `--color-bg-card-hover`.

| Stan | Tekst | Pigułka `::before` | Wskaźnik `::after` |
|---|---|---|---|
| Rest | `--color-fg-muted` | transparent | ukryty |
| Hover | `--color-fg` | `--color-bg-card-hover` | bez zmian |
| Active (`:active`) | `--color-fg` | `--color-bg-card-hover` | bez zmian |
| Focus-visible | bez zmian | bez zmian | bez zmian; **globalny** outline `2px solid var(--color-accent)` z `globals.css`, bez nadpisywania i bez `overflow:hidden` na przodkach (`.topbar-nav` ≥1024 nie może mieć `overflow` ≠ `visible`) |
| Aktywna sekcja (`.is-active`, `aria-current="location"`) | `--color-fg` | transparent (hover nadal dokłada pigułkę) | `opacity:1; transform: scaleX(1)` |

Przejścia: `color`, `background-color` (na `::before`), `opacity` i `transform` (na `::after`), wszystkie `var(--transition-fast)`.

### 5.2 Kontener linków `.topbar-nav` (≥1024)
`display:flex; align-items:center; justify-content:center; flex:1 1 auto; min-width:0;` `gap: var(--space-4)` (≥1280) / `0` (1024–1279). Pigułki sąsiednich linków się nie stykają, bo `::before` zajmuje szerokość jednego linku, a hover jest aktywny tylko na jednym.

### 5.3 Akcja drugorzędna: „Log in” `.topbar-login` (ghost)

| Stan | Tło | Ramka | Tekst |
|---|---|---|---|
| Rest | `transparent` | `1px solid transparent` (zachowuje geometrię) | `--color-fg`, waga 500 |
| Hover / Active | `--color-bg-card-hover` | transparent | `--color-fg` |
| Focus-visible | — | — | globalny outline akcentu |

`min-height: var(--topbar-control-h)`; `min-width: 44px`; `border-radius: var(--radius-pill)`; `padding-inline: var(--space-12)` (≥1024).

### 5.4 Główne CTA: „Book a live demo” `.topbar-cta` (solid, jedyny Primary w pasku)

| Stan | Tło | Ramka | Tekst | Ruch |
|---|---|---|---|---|
| Rest | `--color-fg` | `--color-fg` | `--color-fg-inverse`, 600 | — |
| Hover | `--color-fg-muted` | `--color-fg-muted` | `--color-fg-inverse` | — |
| Active | jak hover | jak hover | jak hover | `transform: translateY(1px)` |
| Focus-visible | jak rest | — | — | globalny outline akcentu (offset ≥2px, odcięty od wypełnienia) |

`min-height: var(--topbar-control-h)`; `border-radius: var(--radius-pill)`; `padding-inline: var(--space-16)` (≥1024). **Zakaz** `transparent` w `.topbar-cta:hover` (AC-3): CTA nie może zachowywać się na hover jak przycisk drugorzędny.

### 5.5 Kontrolki ikonowe: `.theme-toggle` i `.topbar-menu-toggle` (osobne reguły CSS)

| Stan | Tło | Ramka | Ikona |
|---|---|---|---|
| Rest | `transparent` | `1px solid var(--color-border)` | `--color-fg` (16px, `currentColor`) |
| Hover | `--color-bg-card-hover` | `--color-border-hover` | `--color-fg` |
| Active | jak hover | jak hover | — |
| Focus-visible | — | — | `outline: 2px solid var(--color-accent); outline-offset: 3px` |
| `aria-pressed="true"` (ThemeToggle, light) | bez osobnego stylu: stan komunikuje ikona (słońce/księżyc) i `aria-pressed` | | |

Rozmiar `width = height = var(--topbar-control-h)` (koło 44×44), `border-radius: var(--radius-pill)`, `flex-shrink:0`. W `.topbar-actions` ThemeToggle ma `margin-inline-end: var(--space-4)`, żeby oddzielić go od pary przycisków tekstowych (0 przy ≤400). Glif `☰`/`×` przycisku menu zostaje (logika i markup bez zmian), `font-size: 20px`.

> Kontrast ramki `--color-border` jest niski (≈1.3–1.5:1), ale komponent rozpoznaje się po glifie o kontraście ≥15:1, więc WCAG 1.4.11 jest spełnione przez ikonę. Ramka pełni rolę wyłącznie dekoracyjną/rytmiczną.

### 5.6 Pasek `.topbar`: separacja od hero

| Stan | Tło | Dolna ramka | Blur |
|---|---|---|---|
| Rest (nad hero, `scrollY ≤ 80`) | `background-image: linear-gradient(to bottom, var(--color-topbar-rest-scrim), transparent)` | `--color-topbar-rest-border` | brak |
| `is-scrolled` / `is-menu-open` | `--color-bg-topbar`, `background-image: none` | `--color-border` | `blur(12px)` |

Przejście `background-color`, `border-color` `var(--transition-mid)` (gradientu się nie animuje, więc zmiana jest natychmiastowa i bez migotania). Zakaz `will-change`, `background-attachment`, `perspective` (kontrakty testów hero).

## 6. Responsywność: budżet szerokości (bez zawijania i nakładania)

Szerokość treści paska = `min(100vw, 1200px) − 2 × --container-pad-x` (pad = `clamp(16px, 5vw, 48px)`): **1104px** przy ≥1200, **928px** przy 1024, ~**351px** przy 390.
Szacunek tekstu przy 14px/500 (Inter / SF / Segoe): 7 etykiet ≈ **440px**, „Log in” ≈ 38px, „Book a live demo” (600) ≈ 118px. Font Inter nie jest ładowany (stos `--font-stack` kończy się na fontach systemowych), więc budżety mają zapas ≥5% na szersze fonty systemowe.

| Zakres | Logo | Linki: padding / gap | Akcje: Login / CTA padding, gap | `.topbar-inner` gap | Suma (szac.) / dostępne |
|---|---|---|---|---|---|
| **≥1280** | pełne (155px) | `8px` / `4px` | `12px` / `16px`, gap `8px`, toggle `+4px` | `16px` | ≈1039 / 1104 ✅ (zapas 65) |
| **1200–1279** | znak (44px hit) | `8px` / `0` | jw. | `12px` | ≈892 / 1104 ✅ |
| **1024–1199** | znak | `8px` / `0` | jw. | `12px` + `.topbar-inner { padding-inline: var(--space-24) }` | ≈892 / 976 ✅ (zapas 84) |
| **640–1023** (hamburger) | znak przy <640, pełne 640–1023 (jak obecnie) | panel | `12px` / `16px`, gap `8px` | `8px` | ✅ |
| **401–639** | znak | panel | `12px` / `16px`, gap `8px` | `8px` | ≈343 / 351 przy 390 ✅* |
| **360–400** | znak | panel | font 12px; `8px` / `12px`; gap `4px`; toggle margin 0 | `8px` | ≈319 / 324 przy 360 ⚠️ ciasno |
| **≤359** (brzeg) | znak | panel | Login `4px` + `min-width:44px`, CTA `8px`, gap `0` | `0` + `.topbar-actions { margin-inline-start: var(--space-8) }`; `.topbar-inner { padding-inline: var(--space-8) }` | ≈298 / 304 przy 320 ⚠️ |

\* 401–639 dotyczy szerokości 414/430 (≈372–390px treści), a ≤400 przejmuje 390/375/360.

Zasady wspólne:
- `white-space: nowrap` na linkach i przyciskach; `.topbar-actions { flex-shrink: 0 }`; `.topbar-brand { flex-shrink: 0 }`.
- Pełne logo → znak przy 1024–1279 to jedyna zmiana widoczności elementu (zgodnie z FR-005). Żadna akcja nie jest ukrywana na żadnej szerokości.
- Doprecyzowanie względem `spec.md` FR-005: `padding-inline` linków to **8px również ≥1280** (12px + gap 4px przekraczało budżet 1104px o ~7px przy pełnym logo), Log in to 12px, a CTA 16px. Dla 1024–1199 dochodzi lokalne zmniejszenie paddingu `.topbar-inner` do 24px, żeby mieć zapas na fonty systemowe. Pozostałe AC bez zmian.
- **Szerokości oznaczone ⚠️ są obowiązkowym punktem wizualnego audytu.** Jeśli przy 320 lub 360 dojdzie do przepełnienia, dopuszczalna poprawka to wyłącznie dalsze zmniejszenie odstępów (`gap`, padding `.topbar-inner`). Nie wolno: ukrywać akcji, skracać etykiet, schodzić poniżej 44px ani używać `text-overflow: ellipsis` na CTA.

### 6.1 Panel menu mobilnego `.topbar-nav.is-open` (<1024, logika bez zmian)

| Właściwość | Wartość |
|---|---|
| Kontener | jak obecnie (`--color-bg-topbar`, blur, `1px --color-border`, `--radius-md`, `padding: var(--space-8)`) + **`max-height: calc(100dvh - var(--topbar-h) - var(--space-16)); overflow-y: auto`** (overflow w orientacji poziomej: 7×44 + 16 = 324px) |
| Link | 16px / 500, sentence case, `justify-content: flex-start`, `padding: var(--space-12) var(--space-16)`, `border-radius: var(--radius-sm)`, `min-height: 44px`, pełna szerokość |
| Pigułka `::before` | w panelu wyłączona (`display:none`); hover/active ustawia tło bezpośrednio na linku: `--color-bg-card-hover` |
| Aktywny | tło `--color-bg-card-hover`, tekst `--color-fg`, wskaźnik `::after` jako **pionowy pasek po lewej**: `inset-block: var(--space-12); inset-inline-start: var(--space-4); inset-inline-end: auto; width: 2px; height: auto; bottom: auto; transform: none` |
| Gap między linkami | `0` (wiersze 44px stykają się, separację daje padding) |

## 7. Ruch (`prefers-reduced-motion`)

Wszystkie nowe przejścia mają ≤200ms (`--transition-fast` 150ms, `--transition-mid` 200ms), ease-out, bez animacji layoutu. Dedykowany blok w sekcji Top-Bar:

```css
@media (prefers-reduced-motion: reduce) {
  .topbar, .topbar-link, .topbar-link::before, .topbar-link::after,
  .topbar-login, .topbar-cta, .theme-toggle, .topbar-menu-toggle { transition: none; }
  .topbar-cta:active { transform: none; }
  .topbar-link::after { transform: none; } /* wskaźnik pojawia się tylko przez opacity */
}
```

## 8. Dostępność

| Wymaganie | Realizacja |
|---|---|
| Cele dotykowe ≥44px | wszystkie linki, przyciski i kontrolki: wysokość 44px; Log in `min-width: 44px`; kontrolki ikonowe 44×44 |
| Focus-visible | globalny `:focus-visible` (2px `--color-accent`); `.theme-toggle` / `.topbar-menu-toggle` `outline-offset: 3px`; nic go nie przycina (brak `overflow` na `.topbar-nav` ≥1024 i na `.topbar-inner`) |
| Kolejność fokusu | brand → (menu <1024) → linki (gdy panel otwarty / ≥1024) → ThemeToggle → Log in → CTA, zgodna z kolejnością wizualną |
| Aktywna sekcja | `aria-current="location"` tylko na aktywnym linku; wskaźnik wizualny nie opiera się wyłącznie na kolorze (dodatkowo pasek 2px) |
| Nazwy dostępne | bez zmian: `aria-label` brand, menu (`Open menu`/`Close menu`, `aria-expanded`, `aria-controls`), ThemeToggle (`Toggle theme`, `aria-pressed`); ikony SVG `aria-hidden` |
| Klawiatura | Escape zamyka panel (istniejąca logika), Enter aktywuje link/przycisk natywnie |

### 8.1 Kontrast (WCAG AA)

| Para | Dark | Light |
|---|---|---|
| Link rest (`--color-fg-muted`) na hero/pasku (`#09090b` / `#ffffff`) | ≈16:1 | ≈10.4:1 |
| Link hover (`--color-fg`) na `--color-bg-card-hover` | ≈15:1 | ≈16:1 |
| CTA rest: `--color-fg-inverse` na `--color-fg` | 21:1 | ≈17.8:1 |
| CTA hover: `--color-fg-inverse` na `--color-fg-muted` | ≈16:1 | ≈10.3:1 |
| Focus ring `--color-accent` na tle paska | ≈19:1 | ≈5.2:1 (≥3:1 ✅) |
| Wskaźnik aktywnej sekcji (`currentColor` = `--color-fg`) | ≈19:1 | ≈17:1 |

## 9. Kompletność stanów (Filar 2, w zastosowaniu do nawigacji)

| Stan | Znaczenie w topbarze | Zachowanie |
|---|---|---|
| Loading | brak operacji async; motyw ustawiony przed renderem (`data-theme`) | ThemeToggle renderuje od razu właściwą ikonę; brak spinnerów |
| Empty | żadna z 7 sekcji nie przecina pasma scroll-spy (hero, #shift, #use-cases, #contact, stopka) | brak `.is-active` i `aria-current`, linki w stanie rest |
| Error | brak `IntersectionObserver` (stare przeglądarki, jsdom, SSR) | hook zwraca `null`, nawigacja działa bez wskaźnika, brak błędów w konsoli |
| Populated / Overflow | 7 długich etykiet + 3 akcje; krótki viewport w panelu | budżety z sekcji 6, `nowrap` bez zawijania; panel `max-height` + `overflow-y: auto` |

## 10. Checklista dla `visual_ui_review`

Szerokości: **1440×900** i **390×844** (obowiązkowe) oraz 1920, 1280, 1200, 1024, 768, 360, 320. Każdą sprawdzić w motywie dark i light.

- [ ] Linki w sentence case, 14px, bez trackingu; jedna linia, wycentrowane między logo a akcjami; brak nakładania z akcjami (szczególnie 1024 i 1280).
- [ ] 1024–1279: znak logo zamiast pełnego logo; linki nadal 14px.
- [ ] Wszystkie kontrolki mają jednakową wysokość 44px, ThemeToggle i menu to koła 44px, Log in jest ghostem bez ramki, CTA jest jedynym wypełnionym elementem.
- [ ] Hover CTA nie „gaśnie” (wypełnienie zostaje, zmienia się tylko odcień); hover linku pokazuje pigułkę 32px.
- [ ] Przed scrollem widać subtelną linię i cień pod paskiem, a po scrollu > 80px pełne tło z blur. W light mode separację daje głównie linia, co jest akceptowalne.
- [ ] Przejście Tab przez cały pasek: focus widoczny i nieprzycięty w obu motywach.
- [ ] Przewijanie: wskaźnik przechodzi kolejno po 7 sekcjach; w hero i #contact żaden link nie jest aktywny.
- [ ] <1024: panel `is-open` z linkami 16px, aktywny wiersz z lewym paskiem; w orientacji poziomej (844×390) panel się przewija.
- [ ] 360 i 320: znak logo, ☰, ☾, Log in i CTA w jednej linii, bez poziomego scrolla strony.
- [ ] `prefers-reduced-motion: reduce`: brak przejść w topbarze.

**Blokery P0/P1** to: zawijanie lub nakładanie w paśmie 1024–1440 lub przy 390, kontrolka poniżej 44px, brak lub ucięcie focusa, wersaliki lub tracking w linkach, przezroczysty hover CTA, brak separacji paska w dark mode. Pozostałe uwagi to P2.

## 11. Poza zakresem

Etykiety, `href` i kolejność `NAV_LINKS`; logika menu mobilnego (stan, Escape, resize ≥1024, zamykanie po kliknięciu, glif ☰/×); `ThemeToggle.tsx` (markup i logika); `--topbar-h`; stopka; nowe zależności i fonty.
