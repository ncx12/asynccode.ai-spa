# Kontrakt UI/UX: Sekcja Comparison — odblask pod tabelą prześwitujący przez komórki

- **Gałąź**: `401-sekcja-comparison-odblask-pod-tabela-prz`
- **Zakres komponentu**: `#comparison` (`src/components/Comparison.tsx` — bez zmian w strukturze TSX/DOM; warstwa wizualna realizowana wyłącznie w `src/styles/tokens.css` i `src/styles/sections.css`)
- **Zasada nadrzędna**: Pełna zgodność z istniejącym Design Systemem projektu (Dark/Light Mode, zero obcych bibliotek, zero inline `style`).

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

### Istniejące tokeny i wzorce do reużycia (bez duplikacji)
- **Paleta bazowa i tekstowa (`src/styles/tokens.css`)**:
  - **Dark (`:root`)**: `--color-bg` (`#000000`), `--color-bg-soft` (`#09090b`), `--color-bg-card` (`#18181b`), `--color-bg-card-hover` (`#27272a`), `--color-fg` (`#ffffff`), `--color-fg-muted` (`#e4e4e7`), `--color-fg-subtle` (`rgba(228, 228, 231, 0.78)`), `--color-border` (`#27272a`).
  - **Light (`:root[data-theme='light']`)**: `--color-bg` (`#ffffff`), `--color-bg-soft` (`#f8fafc`), `--color-bg-card` (`#ffffff`), `--color-bg-card-hover` (`#f1f5f9`), `--color-fg` (`#0f172a`), `--color-fg-muted` (`#334155`), `--color-fg-subtle` (`rgba(51, 65, 85, 0.78)`), `--color-border` (`#e5e7eb`).
- **Paleta brandowa i wzorzec odblasku (`#the-shift`)**:
  - `--brand-primary` (`#2f5bff`), `--brand-accent` (`#5b7bff`), `--color-accent-brand` (`#8ea2ff` w dark / `#2f5bff` w light), `--color-accent-brand-soft` (`rgba(142, 162, 255, 0.14)` w dark / `rgba(47, 91, 255, 0.1)` w light).
  - Istniejący wzorzec `.section-shift .shift-grid::before` oraz animacja `@keyframes shiftGlowDrift` sterowana czasem `--shift-glow-speed` (`18s`).
- **Typografia, odstępy i promienie**:
  - Fonty: `--font-stack` (tekst), `--font-mono` (etykiety mobilne `data-label` oraz inline `<code>`).
  - Rozmiary: `--text-small` (`14px`), `--text-xs` (`12px`), `--text-eyebrow` (`11px`).
  - Odstępy (siatka 4/8 px): `--space-4`, `--space-8`, `--space-12`, `--space-16`, `--space-48`, `--space-96`.
  - Promienie: `--radius-md` (`12px`) dla kart w widoku mobilnym (`<= 767px`); na desktopie kontener `.comparison-table-wrap` zachowuje dotychczasową ostrą ramkę `1px solid var(--color-border)`.

### Nowe tokeny semantyczne (`src/styles/tokens.css`)
Definiowane w `:root` (Dark Mode) oraz nadpisywane w `:root[data-theme='light']` (Light Mode):

| Token | Wartość w Dark Mode (`:root`) | Wartość w Light Mode (`:root[data-theme='light']`) | Przeznaczenie |
| :--- | :--- | :--- | :--- |
| `--comparison-glow-primary` | `rgba(47, 91, 255, 0.34)` | `rgba(47, 91, 255, 0.22)` | Główny akcent radialnego odblasku pod tabelą (silniejszy punkt po stronie kolumny `asyncode.ai`) |
| `--comparison-glow-secondary` | `rgba(91, 123, 255, 0.22)` | `rgba(91, 123, 255, 0.14)` | Drugorzędny, miękki punkt odblasku rozlewający się na pozostałe kolumny |
| `--comparison-glow-blur` | `64px` | `64px` (dziedziczone z `:root`) | Promień rozmycia gaussowskiego warstwy odblasku (`40px` w `@media (max-width: 639px)`) |
| `--comparison-cell-bg` | `color-mix(in srgb, var(--color-bg-soft) 72%, transparent)` | `color-mix(in srgb, var(--color-bg-card) 76%, transparent)` | Półprzezroczyste tło standardowych komórek (`td`, `tbody th` desktop) oraz kart wierszy (`tbody tr` mobile) |
| `--comparison-head-bg` | `color-mix(in srgb, var(--color-bg-card) 76%, transparent)` | `color-mix(in srgb, var(--color-bg-soft) 80%, transparent)` | Półprzezroczyste tło nagłówków kolumn (`thead th` desktop) oraz nagłówków kart (`tbody th` mobile) |
| `--comparison-asyncode-bg` | `color-mix(in srgb, var(--color-bg-card) 68%, var(--color-accent-brand-soft))` | `color-mix(in srgb, var(--color-bg-card-hover) 72%, var(--color-accent-brand-soft))` | Półprzezroczyste, subtelnie podbite akcentem brandowym tło wyróżnionej kolumny `.comparison-asyncode` (desktop i mobile) |

> **Zakaz obcych stylów**: Zero nowych kolorów spoza palety `#2f5bff` / `#5b7bff` / tokenów bazowych, zero inline `style` w `src/components/Comparison.tsx`.

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### Separacja CTA i struktura sekcji
Sekcja `#comparison` jest sekcją informacyjno-porównawczą i **nie wprowadza żadnych nowych przycisków CTA** (Primary / Secondary / Destructive CTA nie występują wewnątrz tabeli porównawczej; główna hierarchia wizualna opiera się na kontraście typograficznym i podbiciu kolumny `asyncode.ai`).

### Architektura warstw (Stacking Context & Wireframe)
```text
.comparison-table-wrap  [position: relative; isolation: isolate; border: 1px solid var(--color-border); overflow: hidden]
├── ::before            [z-index: 0; position: absolute; inset: 0; pointer-events: none]
│                       Warstwa ambientowego odblasku:
│                       - 2 punkty radial-gradient (--comparison-glow-primary @ ~78% 45%,
│                         --comparison-glow-secondary @ ~24% 72%)
│                       - filter: blur(var(--comparison-glow-blur))
│                       - animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate
└── table.comparison-table  [z-index: 1; position: relative; background: transparent]
    ├── thead > tr > th              [background: var(--comparison-head-bg)]
    │   └── th.comparison-asyncode   [background: var(--comparison-asyncode-bg); font-weight: 600]
    └── tbody > tr
        ├── th[scope="row"]          [background: var(--comparison-cell-bg); color: var(--color-fg)]
        ├── td (konkurencja)         [background: var(--comparison-cell-bg); color: var(--color-fg-muted)]
        └── td.comparison-asyncode   [background: var(--comparison-asyncode-bg); color: var(--color-fg); font-weight: 600]
```

### Hierarchia wizualna powierzchni
1. **Najwyższy priorytet wzrokowy**: kolumna `asyncode.ai` (`.comparison-asyncode`) — mocniejszy punkt odblasku pod prawą stroną tabeli + `--comparison-asyncode-bg` z subtelnym tintem `--color-accent-brand-soft` + grubszy font (`600`) i główny kolor tekstu `--color-fg`.
2. **Poziom nagłówków**: `thead th` (desktop) oraz `tbody th` (mobile) — `--comparison-head-bg`, wyraźnie oddzielone linią `1px solid var(--color-border)`.
3. **Poziom tła porównawczego**: standardowe komórki konkurencji (`td`) — `--comparison-cell-bg` i stonowany tekst `--color-fg-muted`, przepuszczające miękki odblask bez konkurowania z kolumną `asyncode.ai`.

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Tabela porównawcza renderuje statyczny zbiór danych (`COMPARISON_ROWS` w `src/components/Comparison.tsx`), bez asynchronicznych zapytań sieciowych ani formularzy. Dla kompletności kontraktu (4-State Completeness + stany motywu i dostępności warstwy wizualnej) definiuje się następujące stany:

| Stan | Zachowanie UI / Warstwy odblasku |
| :--- | :--- |
| **1. Loading / Pending State** | Nie dotyczy asynchronicznego pobierania (dane statyczne SSR/SPA renderowane natychmiastowo). Podczas animacji wejścia sekcji (`.section-fade.will-animate` → `.is-visible`) warstwa odblasku pojawia się płynnie razem z kontenerem `.comparison-table-wrap` bez migotania (`isolation: isolate` zapobiega artefaktom kompozycji). |
| **2. Empty State** | Nie dotyczy operacji filtrowania (tabela posiada stały zbiór 10 wierszy). Gdyby lista wierszy była pusta, `.comparison-table-wrap` zachowuje poprawną strukturę nagłówka `<thead>` i obramowanie, a `::before` pozostaje przycięte do wysokości kontenera (`overflow: hidden` / `overflow: clip`). |
| **3. Error / Validation & Fallback State** | Brak formularzy i błędów walidacji. **Fallback graficzny**: w trybie wysokiego kontrastu systemu (`@media (forced-colors: active)`) pseudoelement `.comparison-table-wrap::before` jest ukrywany (`display: none`), aby nie zaburzać systemowych kolorów kontrastowych. W starszych przeglądarkach bez wsparcia `color-mix()` komórki opierają się na czytelnym tekście względem tła sekcji bez utraty struktury siatki. |
| **4. Populated / Overflow State (Dark, Light, Reduced Motion)** | - **Dark Mode & Light Mode**: Wszystkie 10 wierszy, w tym rozbudowane komórki z wieloma zdaniami i znacznikami `<code>` (np. `spec.md`, `awaiting_user_input`, `*.asyncode.dev`), zawijają tekst przez `overflow-wrap: break-word` bez rozpychania kolumn (`table-layout: fixed`).<br>- **Reduced Motion**: Dla `@media (prefers-reduced-motion: reduce)` animacja `shiftGlowDrift` na `.comparison-table-wrap::before` jest całkowicie wyłączona (`animation: none`), a odblask pozostaje statycznym, miękkim tłem.<br>- **Interakcje użytkownika**: `pointer-events: none` na `::before` gwarantuje pełną swobodę zaznaczania tekstu, kopiowania nazw plików `<code>` i przewijania strony. |

---

## 4. Responsywność (Desktop `1440x900` & Mobile `390x844`)

- **Desktop (`>= 1024px`, w tym `1440x900`)**:
  - `.comparison-table-wrap`: `width: 100%; min-width: 0; position: relative; isolation: isolate; border: 1px solid var(--color-border); overflow: hidden;`.
  - `.comparison-table`: `position: relative; z-index: 1; table-layout: fixed;`, pierwsza kolumna `24%`, pozostałe 4 kolumny dzielą pozostałą szerokość równo; padding komórek `var(--space-16)`.
  - Odblask `.comparison-table-wrap::before` jest dokładnie przycięty krawędzią `1px` kontenera tabeli (zero wyciekania poza obrys tabeli).
- **Tablet (`768px–1023px`)**:
  - Zachowany układ tabelaryczny z mniejszą czcionką (`--text-xs`), pierwszą kolumną `22%` i paddingiem `var(--space-12) var(--space-8)`; półprzezroczystość komórek i przycięcie odblasku działają identycznie jak na desktopie.
- **Mobile (`<= 767px`, w tym `390x844`)**:
  - `.comparison-table-wrap`: `border: 0; overflow: clip;` — kluczowa zmiana z `overflow: visible` na `overflow: clip`, dzięki czemu rozmyta warstwa `::before` (`filter: blur(...)`) nie rozszerza szerokości dokumentu i nie powoduje poziomego scrollbara na `390px`.
  - Na bardzo wąskich ekranach (`<= 639px`) zmniejszyć `--comparison-glow-blur` do `40px` (analogicznie do `.section-shift` z `--shift-glow-blur: 40px`), aby odblask pozostał skoncentrowany pod kolumną kart.
  - Układ kart wierszy (`tbody tr`):
    - `tbody tr`: `background: var(--comparison-cell-bg);` (zamiast nieprzezroczystego `--color-bg-card`), zachowane `border: 1px solid var(--color-border)`, `border-radius: var(--radius-md)` i `margin-bottom: var(--space-16)`.
    - `tbody th`: `background: var(--comparison-head-bg);` (zamiast `--color-bg-soft`).
    - `tbody td`: `background: transparent;` — **ważne**: brak podwójnego nakładania półprzezroczystego `--comparison-cell-bg` na tło karty `tbody tr`, dzięki czemu prześwitywanie odblasku ma jednolitą intensywność.
    - `tbody td.comparison-asyncode`: `background: var(--comparison-asyncode-bg);` (zamiast `--color-bg-card-hover`), z wyraźnym rozróżnieniem od pozostałych wierszy karty.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- **Kontrast w Dark Mode i Light Mode (WCAG AA/AAA)**:
  - **Dark Mode**: Na szczycie odblasku (`rgba(47, 91, 255, 0.34)` rozmyte pod 72% `#09090b` / 68% `#18181b`) efektywne tło komórki pozostaje bardzo ciemne (`#0a0d1a`–`#1c2033`), zapewniając kontrast:
    - `--color-fg` (`#ffffff`): `> 15:1` (WCAG AAA),
    - `--color-fg-muted` (`#e4e4e7`): `> 12:1` (WCAG AAA),
    - `--color-fg-subtle` (`rgba(228, 228, 231, 0.78)`): `> 8:1` (WCAG AAA).
  - **Light Mode**: Na szczycie odblasku (`rgba(47, 91, 255, 0.22)` rozmyte pod 76% `#ffffff` / 72% `#f1f5f9`) efektywne tło komórki pozostaje jasne (`#eef2ff`–`#f7f9ff`), zapewniając kontrast:
    - `--color-fg` (`#0f172a`): `> 14:1` (WCAG AAA),
    - `--color-fg-muted` (`#334155`): `> 8.5:1` (WCAG AAA),
    - `--color-fg-subtle` (`rgba(51, 65, 85, 0.78)`): `> 5.5:1` (WCAG AA).
- **Semantyka tabeli i czytniki ekranu**:
  - Warstwa odblasku jest czysto dekoracyjnym pseudoelementem CSS (`::before` z `content: ''`), więc jest niewidoczna dla drzewa dostępności (brak zbędnych węzłów DOM i brak potrzeby `aria-hidden`).
  - Bez zmian pozostają: `aria-labelledby="comparison-heading"`, `<caption className="visually-hidden">`, `scope="col"`, `scope="row"` oraz `data-label` dla widoku mobilnego.
- **Ruch i preferencje systemowe**:
  - `@media (prefers-reduced-motion: reduce)` wyłącza animację dryfu (`animation: none`).
  - `@media (forced-colors: active)` ukrywa dekoracyjny odblask (`display: none`).
- **Nawigacja klawiaturą i interakcje**:
  - `pointer-events: none` i `z-index: 0` na `::before` gwarantują, że warstwa nie przechwytuje zdarzeń myszy/dotyku, zaznaczania tekstu ani fokusu klawiatury.

---

## 6. Kontrakt Micro-copy

Zadanie dotyczy wyłącznie warstwy wizualnej (odblask i półprzezroczyste powierzchnie komórek). **Cały istniejący micro-copy w `src/components/Comparison.tsx` (język angielski — natywny język interfejsu landing page) pozostaje w 100% bez zmian**:
- Eyebrow: `HOW WE COMPARE`
- Nagłówek `<h2>`: `Why teams choose an async factory over single-agent tools.`
- Lead: `Not one agent with one prompt — a factory that takes large tickets, Epics and full specs from specification to a merged, reviewed Pull Request, with every step visible and costed.`
- Ukryty opis tabeli (`<caption>`): `Capabilities across IDE copilots, cloud agents, review bots, and asyncode.ai`
- Nagłówki kolumn: `Capability`, `IDE Copilots (Cursor / Copilot)`, `Black-Box Cloud Agents (Devin / Factory)`, `PR Review Bots (CodeRabbit / Greptile)`, `asyncode.ai`.

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

### Kierunek estetyczny
- **Adaptacja do promptu i języka wizualnego strony**: Prompt wskazuje wyraźnie na subtelny, ambientowy odblask brandowy pod tabelą, spójny z istniejącymi sekcjami strony (`#the-shift`, `#cost-control`). Zastosowano styl **Simple & Modern Dark/Light Enterprise**: czysta siatka z obramowaniami `1px solid var(--color-border)`, brak krzykliwych gradientów czy ciężkich cieni, miękka poświata (`blur(64px)`) pełniąca rolę dyskretnej głębi zamiast dominującego ozdobnika.

### Guidelines graficzne i rzemiosło wizualne
- **Siatka odstępów `4px`/`8px` i wyrównanie optyczne**: Zachowanie istniejących rytmów (`--space-16` w komórkach desktop, `--space-12`/`--space-16` w kartach mobilnych, `--space-16` między kartami), wyrównanie tekstu komórek do lewej i górnej krawędzi (`text-align: left; vertical-align: top`).
- **Harmonia kolorystyczna `60-30-10` i gradacja powierzchni**:
  - `60%` neutralne tło strony (`--color-bg`),
  - `30%` półprzezroczyste powierzchnie komórek (`--comparison-cell-bg`, `--comparison-head-bg`) budujące głębię przez subtelną różnicę jasności i przepuszczalności,
  - `10%` oszczędnie dozowany akcent brandowy (`#2f5bff` / `#5b7bff` w warstwie `::before` oraz delikatny tint `--color-accent-brand-soft` w kolumnie `asyncode.ai`).
- **Typografia**: Zachowana skala typograficzna (`--text-small` / `line-height: 1.5` w tabeli, `--text-lead` max `60ch` w nagłówku sekcji); czytelne odróżnienie metadanych kolumn (`.comparison-col-detail`, `12px`, italic, `--color-fg-subtle`) oraz etykiet mobilnych (`--font-mono`, `11px`, uppercase).
