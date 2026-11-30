# Kontrakt Projektowy UI/UX (`ui-spec.md`)

- **Feature Branch**: `260-herodotfield-plynna-modulacja-koloru-kro`
- **Tytuł funkcji**: HeroDotField: Płynna modulacja koloru kropek w zależności od wysokości fałdy + ciemniejsze kropki w jasnym motywie
- **Rola**: SpecKit UI/UX Designer (`design_ui`)
- **Status**: Binding UI/UX Design Contract
- **Powiązane artefakty**: `specs/260-herodotfield-plynna-modulacja-koloru-kro/spec.md`, `specs/260-herodotfield-plynna-modulacja-koloru-kro/plan.md`, `specs/260-herodotfield-plynna-modulacja-koloru-kro/tasks.md`
- **Zakres wizualny**: Wyłącznie warstwa animowanego i statycznego tła kropek w głównej sekcji `#hero` (`src/styles/tokens.css`, `src/components/HeroDotField.tsx`, `src/lib/heroDotSimulation.ts`). Zakaz modyfikacji jakichkolwiek innych komponentów, układów i sekcji interfejsu.

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Projekt opiera się w 100% na natywnym systemie Custom Properties projektu w `src/styles/tokens.css` oraz rygorystycznym strażniku palety `tokensHexPalette` w `tests/landing-page-ui.test.tsx`. Obowiązuje całkowity zakaz wprowadzania obcych bibliotek UI, stylów inline (`[style]` w DOM musi pozostać równe `0`) oraz kolorów spoza kanonicznej palety projektu.

### 1.1 Komponenty i moduły reużywane oraz rozszerzane

| Plik w repozytorium | Rola w Design Systemie | Kontrakt zmian wizualnych |
|---|---|---|
| `src/styles/tokens.css` | Kanoniczny słownik tokenów Dark (`:root`) i Light (`:root[data-theme='light']`) | **Rozszerzenie**: dodanie tokenów grzbietu fali (`--hero-dot-field-crest-color`, `--hero-dot-field-crest-alpha`) oraz przyciemnienie bazy i fallbacku SVG w motywie `light`. |
| `src/components/HeroDotField.tsx` | Dekoracyjna warstwa `<canvas class="hero-dot-field" aria-hidden="true">` | **Rozszerzenie**: odczyt tokenów grzbietu w `readCssTokens()`, prekomputacja 24-poziomowej palety LUT w `syncTokens()` i wsadowe rysowanie kubełkowe (`HERO_DOT_ELEVATION_BUCKETS = 24`) w `draw()`. |
| `src/lib/heroDotSimulation.ts` | Silnik fizyki siatki kropek i fali interaktywnej | **Rozszerzenie**: wyliczanie znormalizowanej wysokości fałdy `waveElevation: Float32Array` (`[0, 1]`) spójnej z fazą, amplitudą i soczewką kursora/dotyku. |
| `src/components/Hero.tsx` | Kontener `<section id="hero" class="section-hero has-gradient section-fade">` | **Bez zmian** (reużycie pełnego układu, typografii, przycisków CTA i ramki `board.png`). |
| `src/components/ThemeToggle.tsx` | Przełącznik motywu `html[data-theme="dark" \| "light"]` w `.topbar-actions` | **Bez zmian** (współpracuje natywnie z istniejącym `MutationObserver` w `HeroDotField`). |
| `src/styles/globals.css`, `src/styles/sections.css` | Reset, A11y, maski krawędziowe i układ responsywny | **Bez zmian** (zachowanie maski górnej `linear-gradient(180deg, transparent 0%, #000000 96px)` i reguł `prefers-reduced-motion`). |

### 1.2 Kontrakt tokenów kolorystycznych i geometrycznych (Dark Mode vs Light Mode)

Wszystkie wartości `#hex` należą do zatwierdzonego zbioru `tokensHexPalette` (`#ffffff`, `#000`, `#71717a`, `#09090b`):

| Token CSS (`src/styles/tokens.css`) | Motyw Dark (`:root` / `html[data-theme='dark']`) | Motyw Light (`:root[data-theme='light']`) | Przeznaczenie wizualne |
|---|---|---|---|
| `--hero-bg` | `#09090b` *(bez zmian)* | `#ffffff` *(bez zmian)* | Dominujące tło sekcji `#hero` |
| `--hero-scrim-start` / `--hero-scrim-mid` | `rgba(9, 9, 11, 0.9)` / `rgba(9, 9, 11, 0.68)` *(bez zmian)* | `rgba(255, 255, 255, 0.9)` / `rgba(255, 255, 255, 0.68)` *(bez zmian)* | Ochrona kontrastu lewej kolumny copy (`.hero-copy`) |
| `--hero-dot-field-color` | `#ffffff` *(bez zmian — wymóg nienaruszalności bazy dark)* | `#000` *(bez zmian)* | Kolor bazowy kropki w najniższym punkcie doliny fali (`waveElevation = 0`) |
| `--hero-dot-field-alpha` | `0.2` *(bez zmian — wymóg nienaruszalności bazy dark)* | **`0.26`** *(zmiana z `0.14` — lekko przyciemnione kropki w jasnym motywie)* | Krycie bazowe kropki w dolinie fali (`waveElevation = 0`) |
| `--hero-dot-field-crest-color` | **`#ffffff`** *(nowy token)* | **`#71717a`** *(nowy token z neutralnej skali zinc projektu)* | Docelowy kolor kropki na szczycie fałdy (`waveElevation = 1`) |
| `--hero-dot-field-crest-alpha` | **`0.46`** *(nowy token)* | **`0.16`** *(nowy token)* | Docelowe krycie kropki na szczycie fałdy (`waveElevation = 1`) |
| `--hero-dot-field-radius` | `1.25` (`1.25px`, bez zmian) | dziedziczy `1.25` z `:root` | Promień pojedynczej kropki na siatce |
| `--hero-dot-field-gap` | `var(--hero-dots-size)` (`24px`, wielokrotność siatki `8px`) | dziedziczy `24px` z `:root` | Odstęp oczka regularnej siatki kropek |
| `--hero-dots` (fallback SVG) | `circle cx='12' cy='12' r='1.25' fill='white' fill-opacity='0.2'` *(bez zmian)* | `circle cx='12' cy='12' r='1.25' fill='black' fill-opacity='0.2'` *(zmiana `fill-opacity` z `0.12` na `0.2`)* | Statyczny/CSS-owy wzór siatki dla `prefers-reduced-motion: reduce` oraz stanu przed inicjalizacją Canvas |
| `--hero-dots-blend` | `screen` *(bez zmian)* | `multiply` *(bez zmian)* | Tryb mieszania warstwy fallbacku `::after` |

### 1.3 Krzywa gradacji jasności na ekranie (Monotoniczność luminancji)

Interpolacja palety w `syncTokens()` przebiega liniowo po `24` dyskretnych kubełkach wysokości (`HERO_DOT_ELEVATION_BUCKETS = 24`, parametr `t = b / 23` dla `b ∈ {0..23}`):

1. **Motyw Dark (`#09090b` tło bazowe)**:
   - Dolina (`b = 0`, `t = 0.0`): `#ffffff` @ `alpha = 0.20` → wypadkowy odcień `rgb(58, 58, 60)` (`#3a3a3c`) — **100% zgodności z dotychczasowym motywu dark**.
   - Poziom spoczynkowy (`t = 0.5`): `#ffffff` @ `alpha = 0.33` → wypadkowy odcień `rgb(90, 90, 91)` (`#5a5a5b`).
   - Grzbiet fałdy (`b = 23`, `t = 1.0`): `#ffffff` @ `alpha = 0.46` → wypadkowy odcień `rgb(122, 122, 123)` (`#7a7a7b`).
   - Ponieważ RGB bazy i grzbietu są identyczne (`255, 255, 255`), wszystkie 24 kubełki zachowują dokładny łańcuch `ctx.fillStyle = '#ffffff'`, modulując wyłącznie `ctx.globalAlpha`.

2. **Motyw Light (`#ffffff` tło bazowe)**:
   - Dolina (`b = 0`, `t = 0.0`): `#000` @ `alpha = 0.26` → wypadkowy odcień `rgb(189, 189, 189)` (`#bdbdbd`, efektywna ciemność `26.0%` wobec dawnego `14.0%` / `#dbdbdb`).
   - Poziom spoczynkowy (`t = 0.5`): `rgb(57, 57, 61)` @ `alpha = 0.21` → wypadkowy odcień `rgb(213, 213, 214)` (`#d5d5d6`, efektywna ciemność `16.3%` — wyższa czytelność średnia niż dotychczasowe `14.0%`).
   - Grzbiet fałdy (`b = 23`, `t = 1.0`): `rgb(113, 113, 122)` (`#71717a`) @ `alpha = 0.16` → wypadkowy odcień `rgb(232, 232, 234)` (`#e8e8ea`, efektywna ciemność `8.9%` — plastycznie rozjaśniony grzbiet na jasnym tle).
   - Pochodna luminancji kompozytu po wysokości `dL/dt > 0` w całym przedziale `[0, 1]` — jasność rośnie ściśle monotonicznie wraz z wysokością fałdy.

### 1.4 Reużywane tokeny spójności układu (Spacing, Typografia, Promienie, Cienie)

Żadne tokeny typografii (`--font-stack`, `--font-mono`, `--text-h1`..`--text-eyebrow`), odstępów (`--space-4`..`--space-128`), zaokrągleń (`--radius-sm`..`--radius-pill`) ani cieni (`--shadow-card`, `--shadow-visual`) nie są modyfikowane. Siatka kropek zachowuje ścisłe powiązanie z rytmem `8px` poprzez `--hero-dots-size: 24px` (`3 × 8px`).

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### 2.1 Drzewo komponentów i warstwowanie Z-Index w sekcji `#hero`

```text
<section id="hero" class="section-hero has-gradient section-fade" aria-labelledby="hero-heading" data-dot-field="active">
├── ::before (z-index: -1, pointer-events: none)
│   └── Szum fractalNoise + poziomy scrim ochronny pod tekst + subtelny radial/conic brand glow + maska górna 96px
├── ::after (z-index: -1, pointer-events: none)
│   └── Statyczny/dryfujący wzór SVG var(--hero-dots) — wygaszany (opacity: 0) gdy data-dot-field="active"
├── <canvas class="hero-dot-field" aria-hidden="true" /> (z-index: -1, pointer-events: none, maska górna 96px)
│   └── [ZAKRES ZMIANY] Siatka kropek 24px z 24-kubełkową modulacją jasności fałdy
└── <div class="container hero-grid"> (z-index: 0/1 — warstwa treści pierwszoplanowej, BEZ ZMIAN)
    ├── <div class="hero-copy">
    │   ├── <span class="hero-eyebrow">AUTONOMOUS SPEC-TO-PR ORCHESTRATION</span>
    │   ├── <h1 id="hero-heading" class="hero-title">...</h1>
    │   ├── <p class="hero-lead">...</p>
    │   ├── <div class="hero-actions">
    │   │   ├── [Primary CTA]   <a href="#contact" class="cta-btn">See it on your backlog</a>
    │   │   └── [Secondary CTA] <a href="#how" class="cta-btn-secondary">Explore the pipeline</a>
    │   └── <ul class="hero-arch-strip" aria-label="Platform architecture highlights">...</ul>
    └── <figure class="hero-visual"> (z-index: 1)
        ├── <div class="hero-board-frame"><img src="/assets/img/board.png" ... /></div>
        └── <figcaption class="hero-board-caption">...</figcaption>
```

### 2.2 Hierarchia wizualna, prawo Hicka i ochrona czytelności akcji CTA

1. **Separacja tła od treści i CTA**: Warstwa `HeroDotField` pełni wyłącznie rolę subtelną, ambientową (`z-index: -1`, `pointer-events: none`). Nawet na szczycie fałdy (`waveElevation = 1`, ugięcie soczewki pod kursorem `amplitudeSwell = 0.25`) maksymalne krycie kropek (`0.46` w Dark Mode, `0.16` przy `#71717a` w Light Mode) oraz poziomy scrim `::before` (`90% → 68%` krycia tła pod kolumną `.hero-copy`) gwarantują bezwzględną dominację wizualną nagłówka `H1` oraz pojedynczego głównego akcentu **Primary CTA** (`.cta-btn`: pełne wypełnienie `--color-fg` z tekstem `--color-fg-inverse`).
2. **Hierarchia CTA (nienaruszona)**:
   - **Primary CTA**: `See it on your backlog` (`.cta-btn`) — jedyny pierwszorzędny przycisk o wysokim kontraście w sekcji Hero.
   - **Secondary CTA**: `Explore the pipeline` (`.cta-btn-secondary`) — przycisk obrysowy o transparentnym tle (`border: 1px solid var(--color-border-hover)`).
   - **Destructive CTA**: brak akcji niszczących w tym widoku.
3. **Geometria prymitywów graficznych (Canvas 2D & SVG Fallback)**:
   - W fallbacku SVG (`--hero-dots`): kafel `width='24' height='24'`, pojedynczy okrąg `<circle cx='12' cy='12' r='1.25' />` wycentrowany optycznie w siatce `24×24px`.
   - Na `<canvas class="hero-dot-field">`: idealnie okrągłe ścieżki wektorowe `ctx.arc(cx, cy, r, 0, 2 * Math.PI)` poprzedzone `ctx.moveTo(cx + r, cy)` (eliminacja artefaktów linii łączących między kropkami wewnątrz ścieżki wsadowej kubełka), skalowane macierzą `ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0)` dla ostrości Retina (`MAX_DPR = 2`).

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Ponieważ `HeroDotField` jest reaktywną warstwą graficzną Canvas 2D sterowaną cyklem życia przeglądarki, motywem i wskaźnikiem, kompletność 4 stanów obejmuje pełny cykl inicjalizacji, wygaszenia/fallbacku, odporności na błędy danych wejściowych oraz stanu pełnego obciążenia:

| Stan | Wyzwalacz / Warunek | Oczekiwane zachowanie wizualne i techniczne |
|---|---|---|
| **1. Loading / Pending / Off-screen State** *(Inicjalizacja, hydratacja, karta w tle, poza viewportem)* | Przed zamontowaniem efektu `useEffect`, gdy sekcja `#hero` jest poza ekranem (`intersecting === false`) lub gdy `document.hidden === true`. | Przed ustawieniem `data-dot-field="active"` widoczny jest natychmiastowy, bezopóźnieniowy wzór CSS `::after` (`--hero-dots`, w Light Mode z podniesionym `fill-opacity='0.2'`). W momencie aktywacji `syncSize()` od razu wylicza `waveElevation` (`stepDots(field, 0, ...)`), eliminując nieoświetloną „płaską” pierwszą klatkę. Gdy karta lub sekcja opuszcza widok, `stopLoop()` natychmiast zatrzymuje `requestAnimationFrame` (`0%` obciążenia CPU/GPU w tle), a po powrocie płynnie wznawia animację z zachowaniem limitera `dtMs <= 100`. |
| **2. Empty / Reduced-Motion / Zero-Wave State** *(Brak ruchu, `prefers-reduced-motion: reduce`, `amplitudePx: 0` lub tryb `'jitter'`)* | Ustawienie systemowe `prefers-reduced-motion: reduce`, brak wsparcia `CanvasRenderingContext2D` (np. czysty JSDOM), lub wywołanie symulacji z `amplitudePx <= 0` / `mode: 'jitter'`. | Przy `prefers-reduced-motion: reduce`: `deactivate()` czyści Canvas, usuwa `data-dot-field`, a CSS ustawia `.section-hero .hero-dot-field { display: none; }` i wyświetla spokojny, nieruchomy wzór `::after` (`animation: none; opacity: 0.4`) z poprawionym kontrastem w Light Mode (`fill-opacity='0.2'`). Przy `amplitudePx <= 0` lub `mode: 'jitter'`: wszystkie wartości `waveElevation[i]` wynoszą `0`, dzięki czemu 100% niepulsujących kropek trafia do kubełka `0` i renderuje się w pojedynczym przebiegu `ctx.fill()` dokładnym kolorem bazowym motywu. |
| **3. Error / Fallback / Invalid-Token State** *(Brak arkuszy CSS, uszkodzone wartości Custom Properties, gwałtowne przerwanie gestu)* | Puste lub niepoprawne tokeny CSS (`NaN`, wartości spoza `[0, 1]`, nieznany format koloru), brak kontekstu 2D, `touchcancel` lub wyjście kursora (`mouseleave`). | **Zero wyjątków i zero migotania**: `acquireCanvas2dContext()` bezpiecznie kończy działanie przy braku wsparcia Canvas 2D (bez błędów w konsoli). `readCssTokens()` obcina wartości alfa do `[0, 1]`, przy nierozpoznanym kolorze bazowym wraca do `#ffffff`, a przy braku tokenów grzbietu wyprowadza bezpieczny cel z luminancji względnej bazy (`L >= 0.5` → `#ffffff` z `min(1, alpha * 2.3)`; `L < 0.5` → rozjaśnienie RGB o `45%–48%` w stronę bieli z `max(0.05, alpha * 0.62)`). Zdarzenia `mouseleave` / `touchend` / `touchcancel` łagodnie wygaszają `follower.engagement` do `0` bez skoku jasności na granicy `phaseSettled`. |
| **4. Populated / Active Wave & High-Density Overflow State** *(Pełna fala + soczewka kursora/dotyku, przełączanie Dark/Light, duże ekrany 4K/Retina)* | Aktywna fala na dużych viewportach (aż do limitu `MAX_DOTS = 4000` przy `MAX_DPR = 2`), dynamiczna zmiana rozmiaru okna (`ResizeObserver`) oraz przełączanie `ThemeToggle`. | Dla gęstych siatek `createDotField()` automatycznie zwiększa efektywny odstęp oczka powyżej `gap`, aby nigdy nie przekroczyć budżetu `MAX_DOTS = 4000`. Renderowanie `draw()` używa wyłącznie prealokowanych tablic `Int32Array` (`bucketHead[24]`, `bucketNext[4000]`), wykonując maksymalnie `24` wywołania `ctx.fill()` na klatkę przy `0 B` alokacji na stercie (`CAP_FPS = 60`). Przy zmianie rozmiaru okna `transferDotFieldState()` przenosi fazę i natychmiast przelicza `nextField.waveElevation`, a przy przełączeniu `ThemeToggle` `MutationObserver` przelicza tablicę LUT w `syncTokens()` i natychmiast przerysowuje bieżącą klatkę w nowym motywie. |

---

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

Układ sekcji `#hero` oraz warstwa `HeroDotField` muszą zachować pełną integralność wizualną i wydajnościową na wszystkich szerokościach ekranu (bez poziomego przepełnienia — chronionego globalnie przez `overflow-x: clip` oraz `overflow: hidden` na `.section-hero.has-gradient`):

1. **Desktop (`1440×900` i wyższe rozdzielczości HiDPI)**:
   - Siatka `.hero-grid` renderuje dwie kolumny `minmax(0, 1fr) minmax(0, 1fr)` z odstępem `var(--space-64)` (`64px`).
   - Canvas `.hero-dot-field` wypełnia `100% × 100%` obrysu sekcji (`inset: 0`), skalując bufor rastrowy przez `currentDpr = Math.min(window.devicePixelRatio || 1, 2)` (dla `1440×~760` daje ok. `61 × 33 ≈ 2013` kropek przy `gap = 24px` — bezpiecznie poniżej `MAX_DOTS = 4000`).
   - Ruch myszy (`pointerKind = 'mouse'`) uruchamia jednocześnie płynną paralaksę (`PARALLAX_SMOOTH_MS = 180`, `PARALLAX_PX_PER_DEG = 1.5`) oraz soczewkę ugięcia fałdy (`lensRadiusPx = 140`, `amplitudeSwell = 0.25`), w której lokalnie wypiętrzone grzbiety subtelnie jaśnieją zgodnie z `waveElevation`.

2. **Tablet i Mobile (`390×844` oraz wąskie viewporty `≤ 400px`)**:
   - Poniżej `1024px` `.hero-grid` przechodzi w układ jednokolumnowy `minmax(0, 1fr)` z `gap: var(--space-48)`, poniżej `640px` padding sekcji zmniejsza się do `var(--space-40) 0 var(--space-64)`, a poniżej `480px` przyciski w `.hero-actions` rozciągają się do `width: 100%` z bezpiecznym zawijaniem (`flex-wrap: wrap`, `min-width: 0`).
   - Na `390×844` (ok. `18 × 37 ≈ 666` kropek) `ResizeObserver` dynamicznie dopasowuje bufor Canvas do wysokości jednokolumnowej sekcji Hero bez rozciągania proporcji kropek (każda kropka zachowuje promień `1.25px` w jednostkach CSS).
   - Interakcja dotykowa (`touchstart`, `touchmove`, `touchend`, `touchcancel` z pasywnymi listenerami `{ passive: true }`, nieblokującymi natywnego przewijania strony, oraz strażnikiem `TOUCH_MOUSE_GUARD_MS = 800`) płynnie przemieszcza i rozjaśnia fałdę pod palcem użytkownika.

3. **Skalowalność wektorowa i ostrość prymitywów**:
   - Zarówno kropki na Canvasie (`ctx.arc` z transformacją `currentDpr`), jak i okręgi SVG w `--hero-dots` (`viewBox`/wymiary `24×24`, `r='1.25'`) są czysto geometryczne, wolne od rozmytych tekstur rastrowych. Istniejące w projekcie ikony (`16×16` w `ThemeToggle`) oraz logotypy marki w `Header`/`Footer` pozostają w 100% nienaruszone.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

1. **Semantyka dekoracyjna Canvas**:
   - Element `<canvas className="hero-dot-field" aria-hidden="true" />` MUSI zachować atrybut `aria-hidden="true"`, brak `tabIndex` oraz styl `pointer-events: none`. Warstwa animacji jest całkowicie przezroczysta dla czytników ekranu, drzewa dostępności (AOM) oraz kolejności fokusowania `Tab`.
2. **Kontrast treści i odznak (WCAG AA/AAA w Light i Dark Mode)**:
   - **Light Mode (`#ffffff`)**: Zwiększenie bazowego krycia kropek z `0.14` do `0.26` (`#bdbdbd` w dolinach, `#e8e8ea` na grzbietach) sprawia, że wzór fali staje się wyraźnie czytelny jako detal architektoniczny tła, a jednocześnie pozostaje na tyle jasny (oraz dodatkowo przytłumiony scrimem `rgba(255, 255, 255, 0.9 → 0.68)`), że tekst pierwszoplanowy `#0f172a` (`--color-fg`) i `#334155` (`--color-fg-muted`) utrzymuje współczynnik kontrastu znacznie przekraczający wymogi WCAG AAA (`> 10:1`).
   - **Dark Mode (`#09090b`)**: Doliny zachowują `#ffffff` @ `0.20` (`#3a3a3c`), a grzbiety osiągają `#ffffff` @ `0.46` (`#7a7a7b` poza scrimem i ok. `#242426` pod scrimem `0.9`), utrzymując wysoki kontrast białego tekstu `#ffffff` i `#e4e4e7` bez efektu olśnienia.
3. **Poszanowanie `prefers-reduced-motion` i ochrona przed migotaniem (WCAG 2.3.1)**:
   - Pełne poszanowanie `(prefers-reduced-motion: reduce)`: pętla `rAF` nie uruchamia się (lub ulega natychmiastowej dezaktywacji przy zmianie ustawienia systemowego w locie), a użytkownik widzi wyłącznie nieruchomy wzór tła.
   - W trybie aktywnym modulacja jasności jest ściśle ograniczona tym samym limiterem szybkości fazy co geometria (`maxStep = (omega + maxPhaseSlewRadPerSec) * dt`), co wyklucza gwałtowne błyski lub migotanie przekraczające próg `3 Hz`.
4. **Nawigacja klawiaturą i `:focus-visible`**:
   - Brak zmian w obsłudze klawiatury: link `Skip to content` (`href="#hero"`), przycisk `ThemeToggle` (`aria-label="Toggle theme"`, `aria-pressed`, aktywowany `Enter`/`Space`), menu mobilne (zamykane `Escape` ze zwrotem fokusu) oraz przyciski CTA w `#hero` zachowują widoczny obrys `:focus-visible` (`outline: 2px solid var(--color-accent); outline-offset: 3px`).

---

## 6. Kontrakt Micro-copy

Interfejs aplikacji `asyncode.ai` jest prowadzony w języku angielskim (**EN technical product copy**). Niniejsza funkcja modyfikuje wyłącznie czysto wizualną, dekoracyjną warstwę tła `HeroDotField` i **nie wprowadza żadnych nowych tekstów widocznych dla użytkownika, komunikatów ani etykiet**.

Jednocześnie obowiązuje ścisły **kontrakt nienaruszalności istniejącego micro-copy i atrybutów A11y** (weryfikowany przez `tests/landing-page-ui.test.tsx`):

| Element UI | Obowiązująca treść / atrybut (BEZ ZMIAN) |
|---|---|
| Canvas `HeroDotField` | `<canvas class="hero-dot-field" aria-hidden="true">` *(brak tekstu wewnętrznego, brak `role="img"`, brak `aria-label`)* |
| Przełącznik motywu (`ThemeToggle`) | `aria-label="Toggle theme"`, `aria-pressed="true"` (w `light`) / `"false"` (w `dark`) |
| Eyebrow sekcji Hero | `AUTONOMOUS SPEC-TO-PR ORCHESTRATION` |
| Nagłówek główny `H1` (`#hero-heading`) | `Stop babysitting AI in your IDE. Delegate tickets. Ship reviewed PRs.` |
| Przyciski CTA w Hero | Primary: `See it on your backlog` (`href="#contact"`) · Secondary: `Explore the pipeline` (`href="#how"`) |
| Pasek architektury (`ul.hero-arch-strip`) | `aria-label="Platform architecture highlights"` + 5 kanonicznych elementów `HERO_ARCHITECTURE_ITEMS` |
| Ilustracja `board.png` i podpis | Niezmieniony atrybut `alt` oraz `<figcaption class="hero-board-caption">` |
| Konsola przeglądarki / Błędy | Zakaz logowania surowych ostrzeżeń lub błędów technicznych (w tym `Not implemented` dla Canvas w JSDOM). |

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

### 7.1 Adaptacja estetyczna do promptu użytkownika w ramach stylu Simple & Modern Enterprise UI

Prompt użytkownika precyzyjnie definiuje oczekiwany efekt plastyczny:
- **Subtelna głębia przestrzenna (2.5D/3D) poprzez światłocień fałdy**: Dotychczasowa animacja komunikowała falowanie wyłącznie zagęszczeniem geometrycznym kropek. Wprowadzenie płynnej modulacji koloru proporcjonalnie do `waveElevation` symuluje miękkie światło padające od góry na pofałdowaną tkaninę/siatkę techniczną — grzbiety fałdy łagodnie rozświetlają się ku górze, a doliny pozostają zakotwiczone w odcieniu bazowym.
- **Korekta czytelności w Light Mode bez naruszania Dark Mode**: W jasnym motywie dotychczasowe krycie `0.14` powodowało wrażenie „wypranego”, niemal niewidocznego tła. Podniesienie bazy do `0.26` i wyprowadzenie grzbietów do chłodnej neutralnej szarości `#71717a` (`alpha: 0.16`) przywraca wyrazistą strukturę inżynieryjnej siatki na białym tle `#ffffff`, zachowując 100% dotychczasowej bazy w motywie ciemnym (`#ffffff` @ `0.20`).
- **Minimalizm i brak szumu wizualnego (*Less is More*)**: Zamiast jaskrawych, wielobarwnych gradientów tęczowych lub ciężkich efektów poświaty (`shadowBlur` na Canvasie jest **zakazany** zarówno ze względów estetycznych, jak i wydajnościowych), modulacja operuje wyłącznie czystą, monochromatyczną gradacją luminancji i krycia.

### 7.2 Przestrzeganie Guidelines Graficznych i Visual Craft Best Practices

1. **Siatka `4px`/`8px` i wyrównanie optyczne**:
   - Rozstaw kropek `--hero-dot-field-gap: 24px` stanowi dokładną wielokrotność `8px` (`3 × 8px`), a maska zanikania górnej krawędzi (`96px = 12 × 8px`) płynnie integruje tło Hero z nawigacją `Topbar` (`--topbar-h: 64px = 8 × 8px`), zapobiegając ostrym odcięciom kropek pod belką nagłówka.
2. **Harmonia kolorystyczna `60-30-10` i subtelna gradacja warstw**:
   - Dominujące tło (`60%`: `#09090b` w Dark / `#ffffff` w Light) oraz powierzchnie wtórne i neutralna siatka kropek (`30%`: skala `#18181b`–`#71717a` w Dark / `#f8fafc`–`#71717a` w Light) tworzą spokojną bazę dla oszczędnie dozowanego akcentu (`10%`: `#ffffff` / `#2f5bff` oraz subtelna poświata radialna za `board.png`).
3. **Jakość rzemiosła renderowania (`24` kubełki bez efektu pasmowania — *Zero Banding*)**:
   - Podział przedziału wysokości `[0, 1]` na `HERO_DOT_ELEVATION_BUCKETS = 24` kroków oznacza skok krycia o zaledwie `~0.011` na kubełek w Dark Mode (`(0.46 - 0.20) / 23`) oraz zmianę luminancji o `< 0.8%` na kubełek w Light Mode. Dla dyskretnych kropek o promieniu `1.25px` oddalonych o `24px` przejście między kubełkami jest dla ludzkiego oka całkowicie ciągłe i pozbawione pasmowania (*mach banding*), przy jednoczesnym utrzymaniu żelaznego budżetu `≤ 24` wywołań `ctx.fill()` na klatkę i `60 FPS`.
4. **Spójność typograficzna i ikonograficzna strony**:
   - Skala typograficzna (`--text-h1` z `max-width: 20ch`, `--text-lead` z `max-width: 58ch`, `font-variant-numeric: tabular-nums` w elementach `<code>`) oraz jednolita grubość obrysu ikon (`strokeWidth="1.5"`) w całym serwisie pozostają nienaruszone.
