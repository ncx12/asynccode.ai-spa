# Kontrakt Projektowy UI/UX: Hero — animowana siatka kropek nad gradientem

**Gałąź funkcjonalna**: `250-hero-animowana-siatka-kropek-nad-gradien`  
**Rola**: UI/UX Designer (`design_ui`)  
**Status**: Zatwierdzony kontrakt dla etapu implementacji  
**Powiązane artefakty**: `specs/250-hero-animowana-siatka-kropek-nad-gradien/spec.md`, `specs/250-hero-animowana-siatka-kropek-nad-gradien/plan.md`, `specs/250-hero-animowana-siatka-kropek-nad-gradien/tasks.md`

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Projekt bazuje w 100% na istniejącym systemie tokenów CSS zdefiniowanym w `src/styles/tokens.css`, stylach sekcji w `src/styles/sections.css` oraz globalnych regułach w `src/styles/globals.css`. Obowiązuje bezwzględny zakaz wprowadzania zewnętrznych bibliotek UI, stylów inline (`[style]` w DOM musi pozostać równe `0`), nowych kolorów spoza zatwierdzonej palety oraz jakichkolwiek modyfikacji w `src/components/Hero.tsx`, `src/App.tsx` i `src/styles/globals.css`.

### Reżim kolorystyczny (Monochrome Dark Enterprise)
Landing page `asyncode.ai` działa wyłącznie w trybie ciemnym (`html { color-scheme: dark; }` w `src/styles/globals.css`; aplikacja nie posiada przełącznika Light Mode). Wszystkie powierzchnie, kontrasty i warstwy mieszania są projektowane dla ciemnego tła sekcji Hero z pełnym poszanowaniem strażnika palety hex w `tests/landing-page-ui.test.tsx`.

### Istniejące tokeny Design Systemu do zachowania i reużycia (`src/styles/tokens.css`)
- **Powierzchnie i tło Hero**:
  - `--color-bg: #000000` (główne tło strony),
  - `--color-bg-soft: #09090b`, `--hero-bg: #09090b` (solidny fallback tła `.section-hero.has-gradient`),
  - `--color-bg-card: #18181b`, `--color-bg-card-hover: #27272a` (nieprzezroczyste powierzchnie `.hero-eyebrow`, `.hero-arch-item`, `.hero-board-frame`).
- **Gradienty i tekstura w `.section-hero.has-gradient::before`** (bez zmian):
  - `--brand-primary: #2f5bff`, `--brand-accent: #5b7bff`,
  - `--hero-bg-start: rgba(47, 91, 255, 0.3)` (poświata radialna),
  - `--hero-bg-end: rgba(91, 123, 255, 0.16)` (akcent stożkowy),
  - `--hero-noise` (statyczny szum `feTurbulence` 120×120 px, `opacity='0.06'`).
- **Typografia i kolory tekstu**:
  - `--color-fg: #ffffff`, `--color-fg-muted: #e4e4e7`, `--color-fg-subtle: rgba(228, 228, 231, 0.78)`, `--color-fg-inverse: #000000`,
  - `--font-stack` (Inter / Geist / system-ui), `--font-mono` (JetBrains Mono / ui-monospace),
  - skale `--text-h1`, `--text-lead`, `--text-body`, `--text-xs`, `--text-eyebrow` oraz interlinie `--lh-heading`, `--lh-lead`, `--lh-body`.
- **Obramowania, promienie, cienie i odstępy (siatka 4px/8px)**:
  - `--color-border: #27272a`, `--color-border-hover: #71717a`,
  - `--radius-sm: 8px`, `--radius-lg: 16px`, `--radius-pill: 9999px`,
  - `--shadow-visual` (obrys `1px` + głęboki cień pod `.hero-board-frame`),
  - `--space-4` do `--space-96`, `--topbar-h: 64px`, `--container-max: 1200px`, `--container-pad-x: clamp(16px, 5vw, 48px)`.

### Nowe tokeny do dodania w `src/styles/tokens.css` (obok `--hero-noise`)

```css
--hero-dots: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='1.25' fill='white' fill-opacity='0.2'/%3E%3C/svg%3E");
--hero-dots-size: 24px;
--hero-dots-speed: 28s;
```

- **Reguła higieny palety**: w data-URL SVG należy użyć słowa kluczowego `fill='white'` (nie `#ffffff` ani `%23ffffff`), co eliminuje problemy ze znakiem `#` w URL oraz gwarantuje zgodność ze strażnikiem palety hex w `tests/landing-page-ui.test.tsx`.
- **Skalarność `--hero-dots-size`**: wartość musi pozostać pojedynczą długością (`24px`), ponieważ jest reużywana w `calc(var(--hero-dots-size) * 4)` dla obu osi X i Y w `@keyframes heroDotsDrift`.

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### Drzewo komponentów i stos warstw (`Stacking Context`) w `#hero`

Struktura JSX w `src/components/Hero.tsx` nie ulega żadnej zmianie. Izolowany kontekst nakładania na `.section-hero.has-gradient` (`position: relative; isolation: isolate; overflow: hidden;`) porządkuje warstwy od spodu do wierzchu:

```text
section#hero.section-hero.has-gradient.section-fade (isolation: isolate, overflow: hidden, tło --hero-bg: #09090b)
├── ::before  [z-index: -1, inset: 0, pointer-events: none] — STATYCZNY szum + ciemny scrim L→R + radial + conic, maska 0→96px
├── ::after   [z-index: -1, inset: 0, pointer-events: none] — ANIMOWANA siatka kropek (--hero-dots, screen, opacity: 0.6), maska 0→96px
└── div.container.hero-grid [domyślna warstwa treści > z-index: -1]
    ├── div.hero-copy
    │   ├── span.hero-eyebrow                 (tło --color-bg-card, obrys 1px --color-border)
    │   ├── h1#hero-heading.hero-title        (kolor --color-fg)
    │   ├── p.hero-lead                       (kolor --color-fg-muted, <strong> i <code>)
    │   ├── div.hero-actions
    │   │   ├── a.cta-btn                     [Primary CTA: "See it on your backlog" -> #contact]
    │   │   └── a.cta-btn-secondary           [Secondary CTA: "Explore the pipeline" -> #how]
    │   └── ul.hero-arch-strip
    │       └── 5 × li.hero-arch-item         (tło --color-bg-card, obrys 1px --color-border)
    └── figure.hero-visual [position: relative, z-index: 1]
        ├── div.hero-board-frame              (tło --color-bg-card, shadow --shadow-visual)
        │   └── img.hero-board-img            (/assets/img/board.png, 1600×1530, eager)
        └── figcaption.hero-board-caption     (kolor --color-fg-subtle)
```

Ponieważ oba pseudo-elementy mają `z-index: -1`, a `::after` występuje w porządku drzewa po `::before`, siatka kropek renderuje się **nad** gradientem i szumem z `::before`, lecz **pod** całą zawartością tekstową, przyciskami CTA i wizualizacją `.hero-visual`. Deklaracja `isolation: isolate` na `.section-hero.has-gradient` zamyka `mix-blend-mode: screen` wyłącznie wewnątrz sekcji Hero.

### Kontrakt CSS dla warstwy `::after` i animacji w `src/styles/sections.css`

Bezpośrednio po regule `.section-hero.has-gradient::before` należy dodać:

```css
.section-hero.has-gradient::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: var(--hero-dots);
  background-size: var(--hero-dots-size);
  background-repeat: repeat;
  mix-blend-mode: screen;
  opacity: 0.6;
  animation: heroDotsDrift var(--hero-dots-speed) linear infinite;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);
  mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);
}

@keyframes heroDotsDrift {
  from {
    background-position: 0 0;
  }

  to {
    background-position: calc(var(--hero-dots-size) * 4) calc(var(--hero-dots-size) * 4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .section-hero.has-gradient::after {
    animation: none;
    opacity: 0.4;
  }
}
```

**Krytyczne ograniczenia implementacyjne (zgodność ze strażnikami w `tests/landing-page-ui.test.tsx`)**:
1. **Brak komentarza CSS przed `.section-hero.has-gradient::after`**: strażnik gradientów w teście parsuje selektory wyrażeniem `/([^{}]+)\{([^{}]*?(?:linear|radial|conic)-gradient\s*\([^{}]*?)\}/gi` i wymaga `selector.startsWith('.section-hero')`. Wstawienie komentarza `/* ... */` pomiędzy `}` bloku `::before` a `.section-hero.has-gradient::after` spowoduje, że dopasowany ciąg zacznie się od `/*`, co złamie test.
2. **Zakaz animacji na selektorze głównym i `::before`**: reguły `.section-hero.has-gradient` oraz `.section-hero.has-gradient::before` muszą pozostać całkowicie pozbawione słów kluczowych `animation`, `transition` i `@keyframes`.
3. **Kolejność kaskady dla reduced motion**: blok `@media (prefers-reduced-motion: reduce)` dla `.section-hero.has-gradient::after` ma identyczną specyficzność co reguła bazowa, dlatego musi znajdować się **po** niej w pliku `src/styles/sections.css`.

### Geometria wektorowa wzoru SVG (`--hero-dots`)
- **Wymiary kafla**: `width='24' height='24'` (układ współrzędnych 1:1 odpowiadający `24×24` jednostkom użytkownika; przy powtarzaniu `background-size: 24px` z `width='24' height='24'` odwzorowanie w CSS jest bezstratne i ostre na każdym DPR).
- **Czystość ścieżki**: pojedynczy element geometryczny `<circle cx='12' cy='12' r='1.25' fill='white' fill-opacity='0.2'/>` wycentrowany dokładnie w środku kafla `(12, 12)`.
- **Brak artefaktów brzegowych**: promień `1.25` pozostawia `10.75px` marginesu od każdej krawędzi kafla `24×24`, co całkowicie wyklucza przycinanie okręgów i migotanie na szwach kafelkowania (`background-repeat: repeat`).
- **Kinematyka pętli**: przesunięcie o `calc(var(--hero-dots-size) * 4)` (`96px` w prawo i `96px` w dół w ciągu `28s`, ok. `3.43 px/s` na oś) stanowi całkowitą wielokrotność rozmiaru kafla (`4 × 24px`), zapewniając bezszwowy powrót z klatki końcowej do `0 0` oraz płynny ruch bez widocznych przeskoków co 1 piksel.

### Hierarchia wizualna i separacja akcji CTA (Prawo Hicka)
- **Primary CTA (jedyny główny akcent sekcji Hero)**: `a.cta-btn` (`See it on your backlog`, `href="#contact"`) — pełne białe wypełnienie (`background-color: var(--color-fg)`), czarny tekst (`--color-fg-inverse`), zaokrąglenie `--radius-pill`, `min-height: 44px`. Nieprzezroczysta powierzchnia przycisku gwarantuje, że animowana siatka kropek nigdy nie prześwituje pod tekstem głównego CTA.
- **Secondary CTA (akcja pomocnicza)**: `a.cta-btn-secondary` (`Explore the pipeline`, `href="#how"`) — styl obrysowy (`border: 1px solid var(--color-border-hover)`, `background-color: transparent`, tekst `--color-fg`), na `:hover` przechodzący w nieprzezroczyste `--color-bg-card` z białym obrysem `--color-fg`.
- **Destructive CTA**: nie dotyczy (brak akcji niszczących w obrębie statycznej strony produktowej).

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Ponieważ funkcja modyfikuje wyłącznie dekoracyjną warstwę tła CSS na statycznej sekcji marketingowej (bez zapytań asynchronicznych, formularzy ani dynamicznych kolekcji danych), matryca obejmuje stany renderowania widoku oraz warianty środowiskowe i degradacji zasobu wektorowego:

| Stan | Zachowanie warstwy Hero i zasobu `--hero-dots` |
| --- | --- |
| **1. Loading / Pending State** (Inicjalizacja i pierwsze malowanie) | Brak stanu ładowania sieciowego i brak spinnerów/skeletonów: wzór SVG jest osadzony inline jako `data:image/svg+xml` w `src/styles/tokens.css`. Renderuje się natychmiast wraz z arkuszem CSS (zero nowych żądań HTTP, brak FOUC). Główny obraz `img.hero-board-img` zachowuje `width={1600}` `height={1530}` oraz `loading="eager"`, chroniąc LCP i utrzymując `CLS = 0`. |
| **2. Empty / Reduced-Motion State** (Stan wyciszonego ruchu) | Sekcja Hero posiada stałą treść kanoniczną (brak pustych list rekordów). Dla użytkowników z aktywną preferencją `@media (prefers-reduced-motion: reduce)` warstwa `.section-hero.has-gradient::after` przechodzi w deterministyczny stan statyczny: `animation: none;` oraz obniżone krycie `opacity: 0.4;` (efektywna alfa kropki spada z `0.12` do `0.08`). |
| **3. Error / Fallback State** (Degradacja wsparcia CSS) | Brak formularzy i błędów walidacji. W przypadku braku wsparcia dla `mix-blend-mode: screen`, `mask-image` lub zmiennych CSS, sekcja `.section-hero.has-gradient` zachowuje twardy fallback `background-color: #09090b; background-color: var(--hero-bg);`. Nawet bez maski górnej niska alfa kropek (`0.2 × 0.6 = 0.12`) nie obniża kontrastu tekstu poniżej WCAG AA. |
| **4. Populated / Overflow & Surface State** (Pełne obciążenie treścią i warianty powierzchni) | `.section-hero.has-gradient` posiada `overflow: hidden;`, a `::after` jest pozycjonowany przez `inset: 0` i animowany wyłącznie przez `background-position` (bez powiększania warstwy przez `transform`), co eliminuje jakiekolwiek ryzyko wyjścia poza obrys kontenera. Długie frazy w `.hero-eyebrow`, `.hero-lead code` i `.hero-arch-item` pozostają chronione przez `min-width: 0`, `max-width: 100%`, `flex-wrap: wrap` oraz `overflow-wrap: anywhere`. Sam wzór SVG jest czysto monochromatyczny (`fill='white'`) i dedykowany dla powierzchni Dark Mode aplikacji. |

---

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

Układ sekcji Hero oraz warstwa siatki kropek muszą zachować pełną integralność wizualną w całym zakresie od `375px` / `390×844` (Mobile) przez `640px`, `768px` i `1024px` aż po `1440×900` (Desktop):

- **Skalowalność wektorowa wzoru i stały rytm kafla**:
  - `--hero-dots-size: 24px` obowiązuje jednolicie na desktopie i mobile. Na ekranie `390×844` daje czytelny rytm ~16 kolumn kropek, a na `1440×900` dokładnie 60 kolumn, bez zagęszczania w „szum” na małych ekranach i bez rozmycia na wyświetlaczach Retina (`2x`/`3x` DPR).
  - Nie modyfikujemy istniejących wektorowych znaków marki: favicon `/favicon.svg` (`16×16`), mobilny sygnet `/assets/brand/asyncode-mark-color.svg` (`23×28` poniżej `640px`), desktopowy logotyp `/assets/brand/asyncode-logo-color.svg` (`155×28` od `640px`) oraz monochromatyczne logo w stopce (`/assets/brand/asyncode-logo-mono-white.svg`, `133×24`) pozostają bez zmian.
- **Nieruchoma maska przejścia pod Sticky Topbar**:
  - Zarówno na Desktopie (`1440×900`), jak i na Mobile (`390×844`), górne `96px` warstwy `::after` jest wygaszane maską `linear-gradient(180deg, transparent 0%, #000000 96px)` (wraz z prefiksem `-webkit-mask-image`), identycznie jak w `::before`. Ponieważ animowany jest `background-position`, a nie geometria elementu, maska stoi nieruchomo i chroni czytelność nawigacji `.topbar` (`height: 64px`) przed ostrym odcięciem kropek.
- **Zachowanie istniejących reguł układu i zawijania w `#hero` (bez zmian)**:
  - `>= 1024px`: `.hero-grid` w układzie dwukolumnowym `minmax(0, 1fr) minmax(0, 1fr)` z `gap: var(--space-64)`.
  - `< 1024px`: `.hero-grid` przechodzi w jedną kolumnę `minmax(0, 1fr)` z `gap: var(--space-48)`.
  - `< 640px`: padding sekcji zmniejsza się do `var(--space-40) 0 var(--space-64)`, a `.hero-actions` przyjmuje `width: 100%`.
  - `< 480px`: przyciski wewnątrz `.hero-actions > *` rozciągają się do `width: 100%`, układając się w kolumnę bez nakładania i bez obcinania etykiet.
  - Pasek `.hero-arch-strip` zachowuje `display: flex; flex-wrap: wrap; gap: var(--space-8)`, a każdy `.hero-arch-item` ma `min-width: 0; max-width: 100%; overflow-wrap: anywhere`.
- **Płynność na urządzeniach mobilnych**:
  - Animacja `background-position` wywołuje repaint obszaru Hero (bez przeliczania layoutu i bez wpływu na CLS). Podczas weryfikacji końcowej należy potwierdzić brak przycięć i migotania na viewportach `375px` / `390×844` oraz `1440×900` (w razie zauważalnego przycinania na mobile należy to zaraportować, nie zmieniając cicho mechanizmu na `transform`).

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

### Kontrast tekstu (WCAG 2.1 AA >= 4.5:1) na tle z kropkami
W najjaśniejszym punkcie sekcji Hero (prawa strona bez ciemnego scrimu: `--hero-bg` `#09090b` + pełne `--hero-bg-end` + pełne `--hero-bg-start` + sam środek białej kropki o efektywnej alfie `0.2 × 0.6 = 0.12` w trybie `mix-blend-mode: screen`) wyliczone współczynniki kontrastu wynoszą:

| Token tekstu i zastosowanie w `#hero` | Kontrast obok kropki | Kontrast na środku kropki | Wymóg WCAG AA |
| --- | --- | --- | --- |
| `--color-fg` (`#ffffff`) — `h1.hero-title`, `strong`, tekst `.cta-btn-secondary` | **12.48 : 1** | **8.75 : 1** | >= 4.5 : 1 (PASS) |
| `--color-fg-muted` (`#e4e4e7`) — `.hero-lead`, `.hero-eyebrow`, `.hero-arch-item` | **9.84 : 1** | **6.90 : 1** | >= 4.5 : 1 (PASS) |
| `--color-fg-subtle` (`rgba(228, 228, 231, 0.78)`) — `figcaption.hero-board-caption` | **6.61 : 1** | **4.91 : 1** | >= 4.5 : 1 (PASS) |

- **Twarda granica bezpieczeństwa kontrastu**: zabrania się podnoszenia `fill-opacity` w `--hero-dots` powyżej `0.2` oraz `opacity` w `.section-hero.has-gradient::after` powyżej `0.6`, ponieważ obniżyłoby to kontrast najdelikatniejszego tekstu (`.hero-board-caption`) w stronę granicy `4.5:1`.
- Elementy `.hero-eyebrow`, `.hero-arch-item` oraz znaczniki `code` posiadają nieprzezroczyste tła powierzchniowe (`#18181b` / `#09090b`), a `.cta-btn` ma pełne białe tło `#ffffff` z czarnym tekstem `#000000`, dzięki czemu są całkowicie odseparowane od wzoru kropek. Należy wizualnie zweryfikować czytelność `.cta-btn-secondary` (`background-color: transparent`) na tle Hero.

### Semantyka dekoracyjna, wskaźnik i czytniki ekranu
- Siatka kropek jest czysto dekoracyjna i renderowana wyłącznie w pseudo-elemencie `::after` z `content: ''` oraz `pointer-events: none;`.
- Nie dodaje węzłów do drzewa dostępności (AOM), nie wymaga `role="img"` ani `<title>`, nie przechwytuje kliknięć myszą/dotykiem w przyciski CTA i nie utrudnia zaznaczania tekstu w sekcji Hero.
- Wszystkie istniejące atrybuty dostępności w `src/components/Hero.tsx` pozostają nienaruszone (`aria-labelledby="hero-heading"`, pojedynczy `h1#hero-heading`, `ul[aria-label="Platform architecture highlights"]`, pełny opisowy `alt` na `img.hero-board-img`).

### Wrażliwość na ruch (`prefers-reduced-motion`) i klawiatura
- Przy `@media (prefers-reduced-motion: reduce)` animacja `heroDotsDrift` jest całkowicie wyłączana (`animation: none;`), a krycie siatki obniżane do `opacity: 0.4;`.
- **Świadoma decyzja zakresowa dot. WCAG 2.2.2 (Pause, Stop, Hide)**: zgodnie z `spec.md`, interfejs nie wprowadza dedykowanego przycisku pauzy animacji (obowiązuje zakaz zmian w JSX/DOM); bardzo powolny, niskokontrastowy dryf dekoracyjny (`28s`, alfa `0.12`) respektuje systemowe ustawienie `prefers-reduced-motion: reduce`.
- **Nawigacja klawiaturą**: ścieżka tabulacji (`Skip to content` -> nawigacja `.topbar` -> `See it on your backlog` -> `Explore the pipeline`), obsługa klawisza `Enter` na linkach, `Escape` zamykający mobilne menu oraz globalny wskaźnik `:focus-visible` (`outline: 2px solid var(--color-accent); outline-offset: 3px;`) pozostają bez zmian.

---

## 6. Kontrakt Micro-copy

Językiem interfejsu użytkownika aplikacji klienta jest **angielski (`en-US`)**.

### Warstwa interfejsu użytkownika (`src/components/Hero.tsx` — zero zmian w copy)
Żaden tekst, etykieta ani atrybut `alt` w DOM nie podlega modyfikacji. W sekcji Hero muszą pozostać nienaruszone następujące wartości kanoniczne:
- **Eyebrow**: `AUTONOMOUS SPEC-TO-PR ORCHESTRATION`
- **Nagłówek `h1#hero-heading`**: `Stop babysitting AI in your IDE. Delegate tickets. Ship reviewed PRs.`
- **Primary CTA**: `See it on your backlog` (`href="#contact"`)
- **Secondary CTA**: `Explore the pipeline` (`href="#how"`)
- **Atrybut listy architektury**: `aria-label="Platform architecture highlights"` oraz 5 elementów `HERO_ARCHITECTURE_ITEMS`
- **Obraz `board.png`**: istniejący atrybut `alt` (`Supplied asyncode.ai brand identity board showing light and dark wordmark variants, app icon scaling, spinner-and-cursor mark construction, color palette swatches, and alternative mark concepts`) oraz podpis `figcaption` (`Supplied asyncode.ai brand identity board — wordmark variants, icon scaling, mark construction, and palette swatches`)
- **Komunikaty pustych stanów / błędów**: nie dotyczą (statyczny widok bez formularzy i zapytań API).

### Kontrakt aktualizacji briefu dokumentacyjnego (`docs/landing-page-brief.md` — zadanie T005)
W pliku `docs/landing-page-brief.md` (w okolicach linii `33`, `54` oraz `253`), gdzie tło `.section-hero.has-gradient` jest obecnie opisane jako w pełni statyczne („static decorative hero background” / „zero animation”), należy zaktualizować opis w języku angielskim (`en-US`), precyzując dwuwarstwową budowę tła:
1. **Warstwa `::before` pozostaje statyczna**: inline data-URI noise, poziomy ciemny scrim od lewej do prawej oraz tokenowe gradienty `radial`/`conic` (`--hero-bg-start`, `--hero-bg-end`) nad jednolitym tłem `--hero-bg` (`#09090B`).
2. **Warstwa `::after` dodaje subtelną siatkę kropek**: półprzezroczysty biały wzór SVG (`--hero-dots`, `mix-blend-mode: screen`, `opacity: 0.6`) powoli dryfujący po przekątnej w cyklu `28s` (`--hero-dots-speed`), z tą samą górną maską zanikania `96px`, przechodzący w tryb całkowicie statyczny (`animation: none`, `opacity: 0.4`) dla `prefers-reduced-motion: reduce`, przy zachowaniu kontrastu tekstu `>= 4.5:1`.

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

### Adaptacja kierunku estetycznego do promptu i marki `asyncode.ai`
- Kierunek wizualny łączy precyzyjną estetykę **Monochrome Dark Enterprise** z subtelnym motywem siatki technicznej (*engineering precision grid*).
- Zamiast efektownych, rozpraszających animacji cząsteczkowych lub dynamicznych gradientów, nieruchoma poświata w `::before` zyskuje delikatną, białą matrycę kropek w `::after`, której ruch (`~3.43 px/s` w każdej osi, pełny obrót pętli `28s`) jest ledwie wyczuwalnym tłem peryferyjnym i nie konkuruje z nagłówkiem `H1` ani przyciskiem `See it on your backlog`.

### Guidelines graficzne i rzemiosło wizualne (Visual Craft)
- **Ścisła siatka `4px`/`8px` i wyrównanie optyczne**:
  - Rozmiar kafla `--hero-dots-size: 24px` (`3 × 8px`), dystans pełnego cyklu animacji `96px` (`12 × 8px`) oraz wysokość górnej maski zanikania `96px` (`12 × 8px`, obejmująca `64px` wysokości sticky topbara + `32px` płynnego przejścia) są wielokrotnościami bazowej siatki `8px`.
  - Kropka w SVG jest wycentrowana w `(12, 12)`, dzięki czemu matryca zachowuje symetrię osiową niezależnie od punktu przycięcia kontenera.
- **Skala typograficzna, czytelna szerokość wiersza i `tabular-nums`**:
  - Nagłówek `H1` (`max-width: 20ch`) i lead (`.hero-lead`, `max-width: 58ch` — w optymalnym paśmie czytelności poniżej 60–75 znaków) pozostają nienaruszone.
  - Wszystkie tokeny techniczne (`code`, `.hero-eyebrow`, `.hero-arch-item`, `.hero-board-caption`) korzystają wyłącznie ze zmiennej `var(--font-mono)` (zabrania się wpisywania literału `monospace` w `src/styles/sections.css` — egzekwowane przez test regresyjny), a elementy numeryczne i `code` zachowują `font-variant-numeric: tabular-nums`.
- **Harmonia kolorystyczna `60-30-10`, gradacja powierzchni i spójność ikonografii**:
  - Balans barw pozostaje nienaruszony: dominujące głębokie czernie `#000000` / `#09090b` (60%), strukturalne powierzchnie kart `#18181b` z obrysami `1px solid #27272a` (30%) oraz oszczędny akcent (10% — biel `#ffffff` na głównych CTA i ściśle wyizolowany niebieski gradient w `::before` sekcji Hero oraz logo nagłówka).
  - Zastosowanie białych kropek (`fill='white'`) z `mix-blend-mode: screen` buduje naturalną głębię warstwową: nad ciemnym scrimem pod kolumną tekstu po lewej kropki są maksymalnie wyciszone, natomiast nad niebieską poświatą radialno-stożkową po prawej stronie nabierają subtelnej świetlistości, bez dodawania ani jednego nowego koloru do systemu.
  - Istniejąca rodzina ikon obrysowych (`src/components/icons/StrokeIcon.tsx`) oraz logotypy marki pozostają bez zmian.
