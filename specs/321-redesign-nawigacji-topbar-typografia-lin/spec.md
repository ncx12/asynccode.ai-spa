# Specyfikacja: Redesign nawigacji (topbar) — typografia linków, hierarchia przycisków i spójność kontrolek

**Branch**: `321-redesign-nawigacji-topbar-typografia-lin`
**Zakres kodu**: `src/App.tsx` (header), `src/styles/sections.css` (blok „Top-Bar” + responsywne reguły `.topbar*` / `.theme-toggle`), `src/styles/tokens.css` (2 nowe tokeny topbara), nowy hook `src/hooks/useActiveSection.ts`, testy `tests/landing-page-ui.test.tsx` + nowy `tests/topbar-navigation.test.tsx`.
**Język UI**: English (US) — bez zmian treści. Specyfikacja po polsku.

## Cel

Uporządkować wygląd górnej nawigacji: spokojna, czytelna typografia linków (sentence case zamiast UPPERCASE + tracking), jednoznaczna hierarchia akcji (ThemeToggle → Log in jako akcja drugorzędna → „Book a live demo” jako główne CTA), jeden wspólny rytm i kształt kontrolek (wysokość 44px, pill), subtelna separacja paska od hero przed przewinięciem oraz wyróżnienie aktywnej sekcji. Działa w motywie dark i light, na desktopie, tablecie i mobile (menu hamburger).

## Diagnoza stanu obecnego (kod)

| Element | Obecnie | Problem |
|---|---|---|
| `.topbar-link` | `14px`, `500`, `uppercase`, `letter-spacing: 0.08em`; w 1024–1279: `11px` / `0.03em` | 7 pozycji wersalikami — gęsto, agresywnie, 11px trudne do czytania; niespójne z przyciskami pisanymi normalnie |
| `.topbar-login` | pill 44px, obramowanie `--color-border-hover`, tekst `--color-fg` | wygląda prawie jak CTA (outline vs fill) — słaba hierarchia |
| `.topbar-cta` | pill 44px, wypełnienie `--color-fg`; hover → **przezroczysty** | główne CTA traci wypełnienie na hover (zachowuje się jak przycisk drugorzędny) |
| `.theme-toggle` | `32×32`, `--radius-sm` (8px), tło `--color-bg-card` | inna wysokość i kształt niż pille 44px; cel dotykowy < 44px |
| `.topbar-menu-toggle` | 44px pill, obramowanie `--color-border-hover` | inna ramka niż ThemeToggle |
| `.topbar` (przed scrollem) | tło i dolna ramka `transparent` | brak separacji od hero |
| Aktywna sekcja | brak | użytkownik nie wie, gdzie jest na stronie |

## User Stories

### US1 — Czytelne, spokojne linki nawigacji (P1)
Jako odwiedzający czytam linki nawigacji pisane normalnie (sentence case, jak w `NAV_LINKS`), w czytelnym rozmiarze, z wyraźnym stanem hover i focus.

### US2 — Jasna hierarchia akcji (P1)
Jako odwiedzający od razu widzę, że „Book a live demo” to główna akcja, a „Log in” to akcja drugorzędna dla istniejących klientów.

### US3 — Spójne kontrolki (P1)
Jako użytkownik (także dotykowy) widzę ThemeToggle, przycisk menu, „Log in” i CTA w jednej linii o tej samej wysokości 44px i tym samym kształcie pill.

### US4 — Wyróżnienie aktywnej sekcji (P2)
Jako odwiedzający przewijający stronę widzę w nawigacji, która z 7 sekcji z `NAV_LINKS` jest aktualnie czytana (desktop i rozwinięte menu mobilne); czytniki ekranu dostają `aria-current`.

### US5 — Separacja paska od hero (P2)
Jako odwiedzający już przed przewinięciem widzę, gdzie kończy się pasek nawigacji, bez zasłaniania hero pełnym tłem.

## Wymagania funkcjonalne

### FR-001 — Typografia linków `.topbar-link`
- Zachowane: etykiety, `href`, kolejność i liczba (7) linków z `NAV_LINKS`; `min-height: 44px`; `white-space: nowrap`.
- **Brak** `text-transform: uppercase` (wielkość liter z `NAV_LINKS`, tj. sentence case) i `letter-spacing: normal` — we **wszystkich** breakpointach (także w media queries).
- Desktop/tablet (≥1024px): `font-size: var(--text-small)` (14px) we wszystkich szerokościach ≥1024 (rezygnacja z 11px/12px), `font-weight: 500`, `line-height: 1`, kolor spoczynkowy `var(--color-fg-muted)`.
- Kształt: `border-radius: var(--radius-pill)`, `padding-inline: var(--space-12)` (≥1280px) / `var(--space-8)` (1024–1279px); odstęp między linkami `gap: var(--space-4)` (pola hover nie zlewają się, ale nav nie rośnie).
- Stany:
  - `:hover` → `color: var(--color-fg)` + `background-color: var(--color-bg-card-hover)`,
  - `:focus-visible` → globalny outline `2px solid var(--color-accent)` z `outline-offset` (zachowany, niczym nieprzycinany),
  - `:active` → `background-color: var(--color-bg-card-hover)` i `color: var(--color-fg)`,
  - aktywna sekcja (`.is-active` / `aria-current="location"`) → `color: var(--color-fg)` + wskaźnik: 2px pasek pod tekstem (`::after`, `background-color: currentColor`, wyśrodkowany, szerokość ~ szerokość tekstu minus padding, `border-radius: var(--radius-pill)`).
- Przejścia: tylko `color` i `background-color` (`var(--transition-fast)`) + `transform`/`opacity` wskaźnika; wszystkie wyłączone w `@media (prefers-reduced-motion: reduce)` (FR-007).

### FR-002 — Hierarchia akcji `.topbar-actions`
Kolejność DOM bez zmian: `ThemeToggle` → `a.topbar-login` („Log in”, `https://panel.asyncode.ai`) → `a.topbar-cta` („Book a live demo”, `#contact`).
- Wspólne dla przycisków: `min-height: var(--topbar-control-h)` (44px), `border-radius: var(--radius-pill)`, `font-size: var(--text-small)`, `line-height: 1`, **sentence case**, `letter-spacing: normal`, `white-space: nowrap`.
- **Log in — akcja drugorzędna (ghost)**: `border-color: transparent`, `background-color: transparent`, `color: var(--color-fg)`, `font-weight: 500`, `padding-inline: var(--space-16)`. Hover: `background-color: var(--color-bg-card-hover)`. Active: jak hover. Bez obramowania w stanie spoczynku.
- **Book a live demo — główne CTA (solid)**: `background-color: var(--color-fg)`, `color: var(--color-fg-inverse)`, `border-color: var(--color-fg)`, `font-weight: 600`, `padding-inline: var(--space-20)`. Hover: **zachowuje wypełnienie** — `background-color: var(--color-fg-muted)`, `border-color: var(--color-fg-muted)`, `color: var(--color-fg-inverse)` (kontrast: dark `#000` na `#e4e4e7` ≈ 16:1; light `#fff` na `#334155` ≈ 10:1). Active: `transform: translateY(1px)` (wyłączony przy reduced motion). Zakaz reguły hover ustawiającej `background-color: transparent` dla `.topbar-cta`.
- Odstęp między akcjami: `gap: var(--space-8)`; ThemeToggle wizualnie oddzielony od pary przycisków dodatkowym `margin-inline-end: var(--space-4)`.

### FR-003 — Ujednolicone kontrolki ikonowe (`.theme-toggle`, `.topbar-menu-toggle`)
- Obie: `width` i `height` = `var(--topbar-control-h)` (44px), `border-radius: var(--radius-pill)`, `border: 1px solid var(--color-border)`, `background: transparent`, `color: var(--color-fg)`, `flex-shrink: 0`.
- Hover: `background: var(--color-bg-card-hover)`, `border-color: var(--color-border-hover)`.
- Focus-visible: `outline: 2px solid var(--color-accent)`, `outline-offset: 3px` (jak dotychczas dla `.theme-toggle`).
- `ThemeToggle.tsx` — bez zmian logiki i markupu (`button.theme-toggle`, `aria-label="Toggle theme"`, `aria-pressed`, ikony 16px).
- `.topbar-menu-toggle` zachowuje `display: none` ≥1024px i `inline-flex` <1024px oraz całą logikę menu.

### FR-004 — Rytm i token wysokości kontrolek
- Nowa lokalna właściwość na `.topbar`: `--topbar-control-h: 44px` — używana przez `.topbar-link` (min-height), `.topbar-login`, `.topbar-cta`, `.theme-toggle`, `.topbar-menu-toggle`. Wszystkie kontrolki topbara mają tę samą wysokość i są wyrównane do środka (`align-items: center`).
- `.topbar-nav` ≥1024px: `flex: 1 1 auto`, `justify-content: center`, `min-width: 0` — linki wycentrowane między logo a akcjami.
- `.topbar-inner` `gap: var(--space-16)` (≥1024px) / `var(--space-8)` (<1024px).

### FR-005 — Responsywność (bez zawijania i nakładania)
Typowe szerokości: 1920, 1440, 1280, 1200, 1024 (desktop/small desktop), 768–1023 (tablet), 360–430 (mobile), oraz 320 jako przypadek brzegowy.
- **≥1280px**: pełne logo (`.topbar-logo-desktop`), linki 14px, `padding-inline: var(--space-12)`.
- **1024–1279px**: zamiast pełnego logo wyświetlane jest kompaktowe logo-znak (`.topbar-logo-desktop { display: none }`, `.topbar-logo-mobile { display: block }`) — oszczędza ~130px i pozwala zachować 14px dla linków; `padding-inline: var(--space-8)`; przyciski `padding-inline: var(--space-12)` (login) / `var(--space-16)` (CTA), font 14px.
- **<1024px (menu hamburger)**: rozwijany panel `.topbar-nav.is-open` (logika bez zmian): linki `font-size: var(--text-body)` (16px), sentence case, `padding: var(--space-12) var(--space-16)`, `border-radius: var(--radius-sm)`, wyrównanie do lewej, hover/active jak FR-001; aktywna sekcja w panelu: `background-color: var(--color-bg-card-hover)` + `color: var(--color-fg)` + wskaźnik jako 2px pasek po lewej (zamiast pod tekstem). W pasku: znak logo + ThemeToggle + Log in + CTA + przycisk menu, wszystkie 44px.
- **≤400px**: przyciski `font-size: var(--text-xs)`, Log in `padding-inline: var(--space-8)`, CTA `padding-inline: var(--space-12)`, `.topbar-actions` `gap: var(--space-4)`, `margin-inline-end` ThemeToggle = 0.
- **≤359px**: CTA `padding-inline: var(--space-8)`, Log in `padding-inline: var(--space-4)`; cele dotykowe nadal ≥44px wysokości (szerokość Log in ≥44px dzięki `min-width: 44px`).
- Wszędzie: `white-space: nowrap` na linkach i przyciskach; żaden element nie zawija się do drugiej linii.

### FR-006 — Separacja paska od hero (stan spoczynkowy)
- Nowe tokeny w `src/styles/tokens.css`, w `:root` (dark) **i** `:root[data-theme='light']`:
  - `--color-topbar-rest-border`: dark `rgba(255, 255, 255, 0.08)`, light `rgba(15, 23, 42, 0.08)`,
  - `--color-topbar-rest-scrim`: dark `rgba(0, 0, 0, 0.55)`, light `rgba(255, 255, 255, 0.72)`.
- `.topbar` (bez `is-scrolled`): `border-bottom-color: var(--color-topbar-rest-border)` + `background-image: linear-gradient(to bottom, var(--color-topbar-rest-scrim), transparent)`.
- `.topbar.is-scrolled, .topbar.is-menu-open`: jak dotychczas (`--color-bg-topbar`, blur, `--color-border`) + `background-image: none`.
- Bez `will-change`, `background-attachment`, `perspective` (kontrakty z `tests/hero-parallax-tilt.test.tsx`).

### FR-007 — Ruch i dostępność
- Nowe przejścia (linki, wskaźnik aktywnej sekcji, przyciski, kontrolki ikonowe) używają wyłącznie `var(--transition-fast)` / `var(--transition-mid)`.
- Dedykowany blok `@media (prefers-reduced-motion: reduce)` w sekcji Top-Bar ustawia `transition: none` dla `.topbar`, `.topbar-link`, `.topbar-link::after`, `.topbar-login`, `.topbar-cta`, `.theme-toggle`, `.topbar-menu-toggle` oraz `transform: none` dla `.topbar-cta:active` (niezależnie od globalnej reguły w `globals.css`).
- Kontrast AA (≥4.5:1 tekst, ≥3:1 obramowania/wskaźnik/focus) w obu motywach — wykorzystywane wyłącznie istniejące tokeny `--color-fg`, `--color-fg-muted`, `--color-fg-inverse`, `--color-bg-card-hover`, `--color-border*`, `--color-accent` (już zweryfikowane AA w `tokens.css`).
- Tylko tokeny `var(--…)` w nowych deklaracjach koloru w `sections.css` (surowe `rgba()` wyłącznie w `tokens.css`).

### FR-008 — Aktywna sekcja (scroll-spy)
- Nowy hook `useActiveSection(ids)` w `src/hooks/useActiveSection.ts` zwraca `id` aktualnie czytanej sekcji spośród 7 `href` z `NAV_LINKS` (bez `#`) albo `null`.
- Mechanizm: jeden `IntersectionObserver` z `rootMargin: '-64px 0px -60% 0px'` (pasek pod topbarem, górne ~40% viewportu) obserwuje elementy `document.getElementById(id)`; aktywna = **pierwsza w kolejności `ids`** spośród aktualnie przecinających pasek; gdy żadna nie przecina (hero, #shift, #use-cases, #contact, stopka) → `null`.
- Brak `IntersectionObserver` (jsdom/SSR) → hook zwraca `null` i nic nie rejestruje; cleanup → `disconnect()`.
- `src/App.tsx`: link, którego `href === '#' + activeId`, dostaje klasę `is-active` i `aria-current="location"`; pozostałe nie mają atrybutu `aria-current`. Logika menu mobilnego (`isMobileNavOpen`, Escape, resize, zamykanie po kliknięciu) bez zmian.

## Kryteria akceptacji (automatycznie testowalne)

- **AC-1**: `NAV_LINKS` i wyrenderowane `.topbar-nav a` identyczne jak dotychczas (etykiety, `href`, kolejność); akcje `['Log in', 'Book a live demo']`; ThemeToggle pierwszy w `.topbar-actions`.
- **AC-2**: W całym `sections.css` żadna reguła, której selektor zawiera `.topbar-link`, nie zawiera `text-transform: uppercase` ani `letter-spacing` różnego od `normal`; bazowa reguła `.topbar-link` ma `font-size: var(--text-small)`, a w żadnym media query ≥1024 nie spada do `--text-xs`/`--text-eyebrow`.
- **AC-3**: `.topbar-login` bazowo ma `border-color: transparent` i `background-color: transparent`; `.topbar-cta` ma `font-weight: 600` i wypełnienie `--color-fg`; reguła `.topbar-cta:hover` nie zawiera `transparent`.
- **AC-4**: `.theme-toggle` i `.topbar-menu-toggle` mają `width`/`height: var(--topbar-control-h)` i `border-radius: var(--radius-pill)`; `.topbar` definiuje `--topbar-control-h: 44px`; `.theme-toggle` nie zawiera `32px` ani `--radius-sm`.
- **AC-5**: Tokeny `--color-topbar-rest-border` i `--color-topbar-rest-scrim` zdefiniowane w obu blokach motywu; bazowa `.topbar` ich używa; `.topbar.is-scrolled` ma `background-image: none`.
- **AC-6**: Istnieje blok `@media (prefers-reduced-motion: reduce)` zawierający `.topbar-link` z `transition: none`.
- **AC-7**: Hook: z mockiem `IntersectionObserver` przecięcie `#pricing` ustawia `is-active` + `aria-current="location"` tylko na linku `#pricing`; przecięcie `#how` i `#speckit` jednocześnie → aktywny `#how`; brak przecięć → żaden link bez `aria-current`; unmount → `disconnect`; brak `IntersectionObserver` → brak błędów i brak `aria-current`.
- **AC-8**: `npm run typecheck`, `npm test`, `npm run build` — zielone.

## Checklista ręcznego QA (dla człowieka / etap `visual_ui_review` — NIE zadania Developera)

- [ ] 1920 / 1440 / 1280 / 1200 / 1024 px, dark + light: linki w jednej linii, wycentrowane, nic się nie nakłada ani nie zawija; przy 1024–1279 widoczny znak logo.
- [ ] 768 i 1023 px: hamburger, panel `is-open` czytelny (16px), aktywna sekcja z paskiem po lewej.
- [ ] 430 / 390 / 375 / 360 / 320 px: znak logo, ThemeToggle, Log in, CTA i przycisk menu w jednej linii, wszystkie o tej samej wysokości.
- [ ] Hierarchia: CTA wyraźnie dominuje, Log in czytany jako akcja drugorzędna; hover CTA nie „gaśnie”.
- [ ] Przed scrollem widać subtelną linię i cieniowanie pod paskiem, nie konkurujące z hero; po scrollu pełne tło z blur.
- [ ] Tab przez cały topbar: widoczny focus na każdym elemencie (dark i light), niczym nieprzycięty.
- [ ] Przewijanie przez sekcje: wskaźnik aktywnej sekcji przesuwa się poprawnie; w hero/#shift/#use-cases/#contact żaden link nie jest aktywny.
- [ ] Z `prefers-reduced-motion: reduce` brak animacji przejść w topbarze.

## Poza zakresem

Zmiana etykiet, `href` i kolejności `NAV_LINKS`; logika menu mobilnego (stan, Escape, resize ≥1024, zamykanie po kliknięciu); zmiany w stopce; zmiana treści przycisków; nowe zależności npm; zmiana `--topbar-h` (64px).
