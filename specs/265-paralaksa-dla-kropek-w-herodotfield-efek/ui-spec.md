# Kontrakt Projektowy UI/UX: Paralaksa dla kropek w HeroDotField (efekt głębi przy ruchu myszką/tilt)

**Feature Branch**: `265-paralaksa-dla-kropek-w-herodotfield-efek`  
**Rola**: UI/UX Designer (`design_ui`)  
**Powiązane artefakty**: `specs/265-paralaksa-dla-kropek-w-herodotfield-efek/spec.md`, `specs/265-paralaksa-dla-kropek-w-herodotfield-efek/plan.md`, `specs/265-paralaksa-dla-kropek-w-herodotfield-efek/tasks.md`  
**Główne moduły UI**: `src/components/HeroDotField.tsx`, `src/hooks/useHeroTilt.ts`, `src/components/Hero.tsx`, `src/lib/heroDotSimulation.ts`  

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Projekt ściśle przestrzega zasady **Design System First & Zero Foreign Styles** (Filar 1). Nie wprowadzamy żadnych zewnętrznych bibliotek UI/animacji, żadnych nowych tokenów CSS, żadnych stylów inline na elemencie `<canvas>` ani modyfikacji w `src/styles/tokens.css`, `src/styles/globals.css` czy `src/styles/sections.css`.

### 1.1. Reużywane komponenty i moduły architektury UI

| Moduł | Rola w systemie wizualnym | Kontrakt reużycia w zadaniu #265 |
| :--- | :--- | :--- |
| `src/components/Hero.tsx` | Główna sekcja otwierająca landing page (`#hero`, `.section-hero.has-gradient.section-fade`) | Renderuje `<HeroDotField areaRef={sectionRef} />` (z domyślnie aktywną paralaksą `enableParallax = true`) oraz makietę `.hero-board-img` podpiętą do `useHeroTilt(sectionRef, boardImgRef)`. Bez zmian struktury DOM i klas CSS. |
| `src/components/HeroDotField.tsx` | Dekoracyjna warstwa tła Canvas 2D (`.hero-dot-field`, `aria-hidden="true"`) | Rozszerzenie interfejsu `HeroDotFieldProps` o `enableParallax?: boolean` (domyślnie `true`). Wykorzystuje wygładzony wykładniczo (`PARALLAX_SMOOTH_MS = 180`) offset 2D `(smoothParaX, smoothParaY)` dla wszystkich kropek (24 kubełki elewacji fali + `pulsePool`) bez zmiany modulacji koloru i alfa. |
| `src/hooks/useHeroTilt.ts` | Kanoniczne źródło prawdy dla nachylenia 2D w sekcji Hero | Udostępnia `HERO_TILT_MAX_DEG = 3`, `HERO_TILT_MEDIA_QUERY`, bezalokacyjne funkcje `computeHeroCursorTilt` i `computeHeroOrientationTilt` (`HERO_DEVICE_TILT_MAX_DEG = 30`, `HERO_MOBILE_SCROLL_COOLDOWN_MS = 180`) oraz `useHeroTiltController()`. Zachowuje 100% kompatybilności wstecznej `useHeroTilt(areaRef, targetRef)` dla `--hero-tilt-x` / `--hero-tilt-y` na `.hero-board-img`. |
| `src/lib/heroDotSimulation.ts` | Silnik fizyki siatki kropek i fali | Dostarcza jedyny dozwolony współczynnik konwersji kąta na przesunięcie pikselowe: `PARALLAX_PX_PER_DEG = 1.5`. Zakaz duplikowania tej stałej lub wprowadzania arbitralnych mnożników. |
| `src/lib/heroPointerFollower.ts` | Krytycznie tłumiony wskaźnik soczewki fali (`createPointerFollower`, `setPointerTarget`) | Ognisko przyciągania kursora/dotyku kompensuje przesunięcie paralaksy (`pointerX - cachedBoundsLeft - smoothParaX`, `pointerY - cachedBoundsTop - smoothParaY`), aby lokalne ugięcie fali pozostawało precyzyjnie pod kursorem/palcem. |

### 1.2. Tokeny kolorystyczne i geometryczne (Dark Mode & Light Mode — nienaruszalne)

Wszystkie tokeny zdefiniowane w `src/styles/tokens.css` pozostają w 100% bez zmian i są dynamicznie odczytywane przez `readCssTokens(canvas)` oraz synchronizowane przy zmianie atrybutu `html[data-theme]`:

| Token CSS (`src/styles/tokens.css`) | Dark Mode (`:root`) | Light Mode (`:root[data-theme='light']`) | Przeznaczenie wizualne |
| :--- | :--- | :--- | :--- |
| `--hero-bg` | `#09090b` | `#ffffff` | Dominujące tło sekcji Hero (60% w regule 60-30-10). |
| `--hero-scrim-start` / `--hero-scrim-mid` | `rgba(9, 9, 11, 0.9)` / `rgba(9, 9, 11, 0.68)` | `rgba(255, 255, 255, 0.9)` / `rgba(255, 255, 255, 0.68)` | Warstwa ochronna kontrastu pod lewą kolumną copy (`.hero-copy`). |
| `--hero-dot-field-color` | `#ffffff` | `#000` | Bazowy kolor RGB kropek we wszystkich 24 kubełkach (`paletteColors[0..23]`) oraz w `pulsePool`. |
| `--hero-dot-field-alpha` | `0.2` | `0.26` | Bazowe krycie kropek dla pasma `t >= 0.3` (`HERO_DOT_TROUGH_BAND_END = 0.3`, kubełki `7..23`). |
| `--hero-dot-field-trough-alpha` | `0.08` | `0.36` | Krycie dna doliny fali (`b = 0`), interpolowane funkcją `smoothstep(0, 0.3, t)` w kubełkach `0..6`. |
| `--hero-dot-field-radius` | `1.25` (px) | `1.25` (px, dziedziczone) | Promień pojedynczej kropki na Canvasie (skalowany przez `currentDpr <= 2`). |
| `--hero-dot-field-gap` / `--hero-dots-size` | `24px` | `24px` (dziedziczone) | Odstęp oczka symetrycznej siatki kropek (wielokrotność siatki `8px`: `3 * 8px`). |
| `--hero-dots-speed-parallax` | `56s` | `56s` (dziedziczone) | Okres dryfu globalnego (gdy fala wyłączona) / CSS fallback paralaksy. |
| `--space-4` .. `--space-96` | `4px` .. `96px` | `4px` .. `96px` | Ścisła siatka odstępów `4px`/`8px`, w tym górna maska zanikania `96px` (`--space-96`). |
| `--radius-sm` / `--radius-lg` / `--radius-pill` | `8px` / `16px` / `9999px` | `8px` / `16px` / `9999px` | Promienie zaokrągleń chipów `.hero-arch-item`, ramki `.hero-board-frame` oraz przycisków CTA. |
| `--font-stack` / `--font-mono` | `Inter, Geist, ...` / `'JetBrains Mono', ...` | identyczne | Rodziny krojów pisma dla narracji Hero i technicznych metadanych architektury. |

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### 2.1. Drzewo komponentów i warstwowość Z-index sekcji `#hero`

Warstwa `HeroDotField` pełni wyłącznie rolę subtelną, drugoplanową — buduje głębię przestrzenną za treścią, nigdy nie przechwytuje zdarzeń wskaźnika (`pointer-events: none`) i nigdy nie konkuruje wizualnie z nagłówkiem H1 ani przyciskami CTA:

```
section#hero.section-hero.has-gradient.section-fade [ref=sectionRef, data-dot-field="active"]
├── ::before (z-index: -1, pointer-events: none) → szum, scrim czytelności tekstu, radial/conic brand glow, maska górna 96px
├── ::after  (z-index: -1, pointer-events: none) → statyczny/CSS fallback kropek (wygaszony opacity: 0 gdy data-dot-field="active")
├── canvas.hero-dot-field [aria-hidden="true", z-index: -1, pointer-events: none, maska górna 96px]
│     └── Warstwa głębi 2D: siatka kropek + fala + soczewka kursora + paralaksa 2D (±4.5 px/oś)
└── div.container.hero-grid (max-width: 1200px, grid 1fr / 1fr na desktopie, gap: 64px)
      ├── div.hero-copy (lewa kolumna — główny ciężar informacyjny i decyzyjny)
      │     ├── span.hero-eyebrow
      │     ├── h1#hero-heading.hero-title
      │     ├── p.hero-lead
      │     ├── div.hero-actions
      │     │     ├── a.cta-btn (Primary CTA — jedyny pierwszorzędny akcent akcji w Hero)
      │     │     └── a.cta-btn-secondary (Secondary CTA — akcja eksploracyjna o niższym kontraście tła)
      │     └── ul.hero-arch-strip > li.hero-arch-item × 5
      └── figure.hero-visual (prawa kolumna, z-index: 1)
            ├── div.hero-board-frame (perspective: 1000px na desktopie)
            │     └── img.hero-board-img [ref=boardImgRef] → 3D tilt rotateX(--hero-tilt-x) rotateY(--hero-tilt-y) (±3°)
            └── figcaption.hero-board-caption
```

### 2.2. Hierarchia wizualna i separacja akcji CTA (Filar 3 — Prawo Hicka)

- **Primary CTA (`.cta-btn` — `"See it on your backlog"`)**: Jedyny pełny, wysoko-kontrastowy przycisk w sekcji Hero (`background-color: var(--color-fg)`, `color: var(--color-fg-inverse)`, `border-radius: var(--radius-pill)`, `min-height: 44px`, `padding: 16px 32px`). Skupia wzrok użytkownika jako główna konwersja.
- **Secondary CTA (`.cta-btn-secondary` — `"Explore the pipeline"`)**: Styl obrysowy / Ghost (`background-color: transparent`, `border: 1px solid var(--color-border-hover)`, `color: var(--color-fg)`, `min-height: 44px`, `padding: 16px 24px`). Wyraźnie podporządkowany wizualnie względem Primary CTA.
- **Destructive CTA**: Brak akcji niszczących w sekcji Hero (widok czysto prezentacyjno-nawigacyjny).
- **Rola paralaksy w hierarchii**: Przesunięcie kropek jest celowo mikroskopijne i ograniczone fizycznie do **maksymalnie `±4.5 px` w każdej osi** (`3° × 1.5 px/deg`), co tworzy koherentne wrażenie dwuplanowej głębi względem nachylającej się o `±3°` makiety `.hero-board-img`, nie odciągając uwagi od bloku `.hero-copy` ani CTA.

### 2.3. Geometria wektorowa / Canvas 2D i matematyka paralaksy

1. **Układ współrzędnych nachylenia (`src/hooks/useHeroTilt.ts`)**:
   - **Kursor / dotyk (`computeHeroCursorTilt`)**: dla obrysu sekcji Hero `(left, top, width > 0, height > 0)` znormalizowane wychylenie względem środka wynosi:
     - `nx = clamp(-1, 1, ((clientX - left) / width) * 2 - 1)`
     - `ny = clamp(-1, 1, ((clientY - top) / height) * 2 - 1)`
     - `tiltXDeg = nx * HERO_TILT_MAX_DEG` (`[-3°, +3°]`, dodatnie w prawo)
     - `tiltYDeg = ny * HERO_TILT_MAX_DEG` (`[-3°, +3°]`, dodatnie w dół)
   - **Sensor orientacji mobilnej (`computeHeroOrientationTilt`)**: dla skończonych wartości liczbowych `gamma` (przechył lewo/prawo) i `beta` (pochył przód/tył), przy `HERO_DEVICE_TILT_MAX_DEG = 30`:
     - `nx = clamp(-1, 1, gamma / 30)`
     - `ny = clamp(-1, 1, beta / 30)`
     - `tiltXDeg = nx * HERO_TILT_MAX_DEG` (`[-3°, +3°]`)
     - `tiltYDeg = ny * HERO_TILT_MAX_DEG` (`[-3°, +3°]`)
   - **Priorytet źródeł wejścia**: aktywny wskaźnik na obszarze Hero (`hasPointer === true`, mysz lub nieprzewijający dotyk) ma pierwszeństwo przed odczytem żyroskopu/akcelerometru (`hasOrientation`), co zapobiega konfliktom dwóch źródeł jednocześnie.
2. **Konwersja na piksele i wygładzanie czasowe (`src/components/HeroDotField.tsx`)**:
   - Wyłącznie za pomocą stałej `PARALLAX_PX_PER_DEG = 1.5` z `src/lib/heroDotSimulation.ts`:
     - `targetParaX = tiltXDeg * PARALLAX_PX_PER_DEG` (`∈ [-4.5 px, +4.5 px]`)
     - `targetParaY = tiltYDeg * PARALLAX_PX_PER_DEG` (`∈ [-4.5 px, +4.5 px]`, maksymalnie `≈ 6.364 px` po przekątnej w narożnikach)
   - Filtr wykładniczy w `tick()` ze stałą czasową `PARALLAX_SMOOTH_MS = 180`:
     - `paraAlpha = dtMs > 0 ? 1 - Math.exp(-dtMs / 180) : 1`
     - `smoothParaX += (targetParaX - smoothParaX) * paraAlpha`
     - `smoothParaY += (targetParaY - smoothParaY) * paraAlpha`
   - Współrzędne środka każdej kropki `i` w `draw(driftX, driftY)` (zarówno w 24 batchowanych ścieżkach `ctx.arc`, jak i w indywidualnych przebiegach `pulsePool`):
     - `cx = baseX[i] + offsetX[i] + drawOffsetX`
     - `cy = baseY[i] + offsetY[i] + drawOffsetY`
     - gdzie `drawOffsetX = ENABLE_WAVE ? smoothParaX : driftOut.x + smoothParaX` oraz `drawOffsetY = ENABLE_WAVE ? smoothParaY : driftOut.y + smoothParaY`.

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Ponieważ `HeroDotField` jest dekoracyjną, interaktywną warstwą Canvas 2D bez formularzy ani zapytań sieciowych, reguła **4-State Interaction Completeness** (Filar 2) definiuje kompletny cykl życia renderowania, degradacji i stanów interakcji wejściowej:

| Stan | Warunek wejścia / Wyzwalacz | Oczekiwane zachowanie wizualne i techniczne |
| :--- | :--- | :--- |
| **1. Loading / Pending State** (Pre-mount & Inicjalizacja pętli) | Pierwszy render SSR/CSR przed wykonaniem `useEffect`, przed wejściem w `IntersectionObserver` lub przed pierwszą klatką `requestAnimationFrame`. | Widoczny jest natywny fallback CSS `.section-hero.has-gradient::after` (`--hero-dots`, identyczny promień `1.25px` i siatka `24px`). W momencie `activate()` ustawiane jest `data-dot-field="active"` (wygaszające `::after` bez mignięcia), a `smoothParaX = 0`, `smoothParaY = 0` zapewniają start siatki dokładnie z pozycji spoczynkowej `(0, 0)` bez skoku przy pierwszej klatce. |
| **2. Empty / Neutral / Disabled State** (`prefers-reduced-motion: reduce`, `enableParallax={false}`, brak aktywnego wejścia, opuszczenie viewportu) | a) Użytkownik ma włączone `prefers-reduced-motion: reduce`;<br>b) Przekazano prop `enableParallax={false}`;<br>c) Brak ruchu myszy/sensora lub `mouseleave` / `touchend`;<br>d) `IntersectionObserver` zgłasza `isIntersecting = false` lub `document.hidden = true`. | a) Dla `reduce`: `<canvas class="hero-dot-field">` ukryty (`display: none`), brak nasłuchiwaczy `mousemove`, `touch*`, `deviceorientation`, `scroll`, statyczne tło CSS `::after` (`opacity: 0.4`, `animation: none`).<br>b) Dla `enableParallax={false}`: brak rejestracji `deviceorientation`, offset paralaksy ściśle `(0, 0)` w każdej klatce, przy zachowaniu normalnej animacji fali i przyciągania kursora (`heroPointerFollower`).<br>c) Przy `mouseleave`: `targetParaX/Y = 0` i miękki wykładniczy powrót `smoothParaX/Y → 0` (`~180 ms`).<br>d) Przy wyjściu sekcji z viewportu (`isIntersecting = false`): zatrzymanie rAF, pełny reset `tiltCtrl.reset()` oraz natychmiastowe wyzerowanie `smoothParaX = 0`, `smoothParaY = 0`. |
| **3. Error / Validation / Degraded State** (Brak API przeglądarki, błędne dane sensora lub niepoprawne tokeny CSS) | a) Brak `CanvasRenderingContext2D`, `matchMedia` lub `IntersectionObserver` (np. JSDOM / starsze środowisko);<br>b) Zdarzenie `deviceorientation` z `gamma: null`, `beta: null`, `undefined` lub `NaN`;<br>c) Uszkodzone/puste zmienne CSS `--hero-dot-field-*`;<br>d) Mobilny `scroll` w trakcie aktywnego wychylenia tilt/touch. | a) Natychmiastowe, ciche wyjście przed utworzeniem jakichkolwiek obserwatorów i nasłuchiwaczy; sekcja Hero zachowuje w pełni czytelny fallback CSS `::after`, zero wyjątków w konsoli.<br>b) Walidacja `typeof gamma === 'number' && Number.isFinite(gamma)` (analogicznie dla `beta`, bez `instanceof DeviceOrientationEvent`) bezpiecznie ignoruje puste odczyty bez zmiany stanu.<br>c) Bezpieczny fallback tokenów (`DEFAULT_COLOR = '#ffffff'`, `DEFAULT_ALPHA = 0.2`, luminancyjny fallback `troughAlpha`, `DEFAULT_RADIUS = 1.25`, `DEFAULT_GAP = 24`).<br>d) Przy mobilnym `scroll`: natychmiastowa dezaktywacja paralaksy (`smoothParaX = 0`, `smoothParaY = 0`, `tiltCtrl.suppressOnMobileScroll`) + okno ochronne `180 ms` na szum żyroskopu — zero „pływającego” dryfu kropek. |
| **4. Populated / Overflow / High-Load State** (Duże viewporty, wysokie DPR, szybkie serie zdarzeń, ekstrema kątów) | Viewporty ultra-wide, ekrany Retina/HiDPI (`DPR >= 2`), gwałtowne ruchy myszy poza obrys sekcji, wychylenia telefonu `> ±30°`, szybkie przełączanie Dark/Light Mode, 120 Hz rAF. | a) Liczba kropek ograniczona przez `MAX_DOTS = 4000`, `currentDpr` klamrowany do `MAX_DPR = 2`, klatka limitowana do `CAP_FPS = 60` (`MIN_FRAME_MS = 16.67 ms`).<br>b) Zero alokacji obiektów/tablic w `tick()` i `draw()`; maksymalnie `24` wywołania `ctx.fill()` dla kubełków fali (+ maks. `8` dla aktywnych impulsów).<br>c) Klamrowanie kątów do `±3°` gwarantuje twardy limit przesunięcia `±4.5 px` na oś; krawędzie siatki przy `overflow: hidden` na `.section-hero.has-gradient` nigdy nie odsłaniają pustego pasa ani nie powodują poziomego scrolla.<br>d) Długie etykiety w sąsiednim `.hero-copy` (`.hero-eyebrow`, `.hero-arch-item`) są chronione przez `min-width: 0` i `overflow-wrap: anywhere`. |

### 3.1. Stany motywów kolorystycznych (Dark Mode vs Light Mode)

- **Dark Mode (`html[data-theme="dark"]` / domyślny `:root`)**: białe kropki `#ffffff` na ciemnym tle `#09090b`; grzbiety i zbocza (`b = 7..23`) mają `globalAlpha = 0.2000`, a doliny (`b = 0..6`) schodzą gładko do `0.0800`. Paralaksa zmienia wyłącznie `(cx, cy)` — nigdy `fillStyle` ani `globalAlpha`.
- **Light Mode (`html[data-theme="light"]`)**: czarne kropki `#000` na białym tle `#ffffff`; grzbiety i zbocza (`b = 7..23`) mają `globalAlpha = 0.2600`, a doliny (`b = 0..6`) rosną gładko do `0.3600`. Przełączenie `ThemeToggle` w trakcie aktywnej paralaksy natychmiast odświeża paletę w `MutationObserver` z zachowaniem bieżącego `(smoothParaX, smoothParaY)` bez skoku pozycji kropek.

---

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

Zgodnie z Filarem 4 układ sekcji Hero oraz zachowanie paralaksy są ściśle dopasowane do możliwości wejściowych urządzenia i geometrii viewportu:

| Wymiar / Aspekt | Desktop (`1440x900`, `min-width: 1024px`, `hover: hover`, `pointer: fine`) | Mobile (`390x844`, `< 1024px`, ekran dotykowy + sensor orientacji) |
| :--- | :--- | :--- |
| **Układ sekcji `#hero`** | Dwie kolumny `.hero-grid` (`minmax(0, 1fr) minmax(0, 1fr)`, `gap: 64px`), `padding: 64px 0 96px`. Przyciski `.hero-actions` w wierszu z `flex-wrap: wrap` i `gap: 16px`. | Jedna kolumna `.hero-grid` (`minmax(0, 1fr)`, `gap: 48px`), `padding: 40px 0 64px` (`<= 639px`). Przy `< 480px` przyciski `.hero-actions > *` przyjmują `width: 100%` (pełna szerokość kciuka, zero nakładania się). |
| **Ochrona przed przepełnieniem (`overflow`)** | `.section-hero.has-gradient` ma `overflow: hidden`, `html`/`body` mają `overflow-x: clip`, a `.hero-copy`, `.hero-visual` i `.hero-arch-item` posiadają `min-width: 0` oraz `overflow-wrap: anywhere`. | Żaden element tekstowy, chip architektury ani przesunięcie Canvasu o `±4.5 px` nie wykracza poza viewport `390px` i nie powoduje poziomego paska przewijania. |
| **Źródło paralaksy 2D w `HeroDotField`** | Pozycja kursora myszy (`mousemove` na `section#hero`) przeliczana przez `computeHeroCursorTilt` → płynne przesunięcie 2D do `±4.5 px` w osiach X/Y. Zsynchronizowane kierunkowo z 3D tilt makiety `.hero-board-img` (`useHeroTilt`). | Nachylenie urządzenia `window` `'deviceorientation'` (`gamma`/`beta` w zakresie `±30°` → `±3°` → `±4.5 px`) oraz dotyk (`touchstart`/`touchmove`) przed rozpoczęciem przewijania. Makieta `.hero-board-frame` na `< 1024px` ma `transform: none` (brak ciężkiego 3D CSS na małym ekranie). |
| **Zachowanie przy `scroll` strony** | `handleScroll` oznacza `boundsDirty = true` (leniwe odświeżenie `getBoundingClientRect()` maks. 1 raz na klatkę rAF, gdy wskaźnik aktywny). Na desktopie z precyzyjnym kursorem paralaksa myszy nie ulega zbędnemu wyłączeniu. | **Natychmiastowa dezaktywacja paralaksy**: `scroll` na `window` wywołuje `tiltCtrl.suppressOnMobileScroll`, zeruje `smoothParaX = 0` i `smoothParaY = 0` już w najbliższej klatce, blokuje paralaksę dla trwającego gestu dotykowego aż do `touchend`/`touchcancel` i wycisza `deviceorientation` przez `180 ms` (`HERO_MOBILE_SCROLL_COOLDOWN_MS`). Zero efektu „floatowania” kropek po przewinięciu. |
| **Ergonomia dotyku i skalowalność grafiki** | Skalowanie Canvasu przez `currentDpr = Math.min(devicePixelRatio, 2)` gwarantuje idealną ostrość kropek (`r = 1.25px`). Logotyp w Topbarze (`.topbar-logo-desktop`, wys. `28px`) zachowuje czystą geometrię SVG. | Wszystkie nasłuchiwacze `touchstart`, `touchmove`, `scroll` i `deviceorientation` mają `{ passive: true }` — natywny scroll i pinch-zoom działają z pełną płynnością bez blokowania wątku UI. Na `< 640px` wyświetlany jest kompaktowy sygnet `.topbar-logo-mobile` (`28px`, czytelny aż do skali `16x16` favicon). |

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

Projekt spełnia wszystkie wymogi Filaru 5 (WCAG 2.1 AA, bezpieczeństwo westybularne i pełna obsługa klawiatury):

1. **Semantyka dekoracyjna warstwy Canvas**:
   - Element `<canvas ref={canvasRef} className="hero-dot-field" aria-hidden="true" />` pozostaje całkowicie ukryty przed drzewem dostępności (czytnikami ekranu) i nie posiada `tabIndex` ani roli interaktywnej.
   - Styl `.section-hero .hero-dot-field { pointer-events: none; z-index: -1; }` gwarantuje, że warstwa Canvas nigdy nie przechwytuje kliknięć, zaznaczania tekstu ani fokusu klawiatury.
2. **Bezpieczeństwo ruchu i zaburzeń przedsionkowych (`prefers-reduced-motion`)**:
   - Wszelki ruch kropek — zarówno fala, przyciąganie wskaźnika, jak i nowa paralaksa 2D (mysz oraz `deviceorientation`) — uruchamia się **wyłącznie** przy dopasowaniu `HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)'`.
   - Przełączenie preferencji systemowej na `prefers-reduced-motion: reduce` w trakcie sesji natychmiast wywołuje `deactivate()`, zatrzymuje `requestAnimationFrame`, wyrejestrowuje wszystkie nasłuchiwacze (w tym `deviceorientation` i `scroll`), czyści bufor Canvasu i pozostawia spokojne, statyczne tło CSS.
   - Maksymalna amplituda przesunięcia paralaksy (`±4.5 px`) i stała wygładzania (`180 ms`) wykluczają szybkie oscylacje, szarpnięcia oraz migotanie powyżej progu bezpieczeństwa `3 Hz`.
3. **Kontrast tekstu w Light Mode i Dark Mode**:
   - Ponieważ paralaksa nie zmienia koloru RGB ani kanału alfa żadnego z 24 kubełków, a lewa kolumna tekstu chroniona jest gradientem `--hero-scrim-start` (`0.90`) → `--hero-scrim-mid` (`0.68`) oraz górną maską `96px` pod sticky Topbarem, współczynnik kontrastu nagłówka `.hero-title`, opisu `.hero-lead`, przycisków `.cta-btn` / `.cta-btn-secondary` oraz chipów `.hero-arch-item` pozostaje na poziomie WCAG AA/AAA w obu motywach.
4. **Nawigacja klawiaturą i semantyka sekcji Hero**:
   - Sekcja posiada `aria-labelledby="hero-heading"`, lista architektury posiada `aria-label="Platform architecture highlights"`, a makieta wizualna w `<figure>` ma opisowy tekst `alt` oraz `<figcaption>`.
   - Nawigacja klawiszem `Tab` przechodzi płynnie przez `.skip-link` → nawigację Topbaru (`ThemeToggle` z `aria-label`, linki, CTA) → `.cta-btn` → `.cta-btn-secondary`, z wyraźnym obrysem `:focus-visible` (`outline: 2px solid var(--color-accent); outline-offset: 3px`). Brak modali w zakresie zadania (klawisz `Escape` obsługuje wyłącznie menu mobilne w Topbarze).

---

## 6. Kontrakt Micro-copy

Językiem interfejsu aplikacji klienta (`asyncode.ai`) jest **język angielski** (techniczny, zwięzły B2B developer/engineering copy). Funkcjonalność #265 dotyczy czysto wizualnej warstwy tła `HeroDotField` i **nie wprowadza żadnych nowych napisów widocznych dla użytkownika**, komunikatów toast/modal ani surowych komunikatów błędów (wszelkie braki wsparcia sensora `deviceorientation` lub Canvas 2D są obsługiwane bezgłośnie poprzez łagodną degradację wizualną — Filar 6).

Poniższe istniejące teksty i atrybuty dostępności w `src/components/Hero.tsx` oraz `src/components/HeroDotField.tsx` stanowią niezmienny kontrakt micro-copy sekcji Hero (zakaz ich modyfikacji):

| Element / Selektor | Typ copy | Dokładna wartość w kodzie (EN — nienaruszalna) |
| :--- | :--- | :--- |
| `canvas.hero-dot-field` | Atrybut A11y | `aria-hidden="true"` (brak tekstu widocznego i alternatywnego — czysta dekoracja) |
| `section#hero` | Atrybut powiązania nagłówka | `aria-labelledby="hero-heading"` |
| `.hero-eyebrow` | Nadtytuł sekcji | `AUTONOMOUS SPEC-TO-PR ORCHESTRATION` |
| `h1#hero-heading.hero-title` | Nagłówek główny H1 | `Stop babysitting AI in your IDE. Delegate tickets. Ship reviewed PRs.` |
| `.cta-btn` (Primary CTA) | Etykieta przycisku głównego | `See it on your backlog` (`href="#contact"`) |
| `.cta-btn-secondary` (Secondary CTA) | Etykieta przycisku drugorzędnego | `Explore the pipeline` (`href="#how"`) |
| `ul.hero-arch-strip` | Etykieta A11y listy | `aria-label="Platform architecture highlights"` |
| `img.hero-board-img` | Tekst alternatywny `alt` | `Supplied asyncode.ai brand identity board showing light and dark wordmark variants, app icon scaling, spinner-and-cursor mark construction, color palette swatches, and alternative mark concepts` |
| `figcaption.hero-board-caption` | Podpis makiety | `Supplied asyncode.ai brand identity board — wordmark variants, icon scaling, mark construction, and palette swatches` |

| Prop techniczny API (`HeroDotFieldProps`) | Typ i wartość domyślna | Przeznaczenie |
| :--- | :--- | :--- |
| `areaRef` | `RefObject<HTMLElement>` (wymagany) | Referencja do elementu `section#hero`, wyznaczająca obrys odniesienia dla kursora, dotyku i obserwatorów. |
| `enableParallax` | `boolean` (opcjonalny, domyślnie `true`) | Flaga aktywacji paralaksy 2D (umożliwia deterministyczne wyłączenie efektu w testach regresyjnych przy zachowaniu animacji fali i `heroPointerFollower`). |

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

### 7.1. Kierunek estetyczny i adaptacja do promptu (Filar 7)

Styl wizualny `asyncode.ai` to **nowoczesny, minimalistyczny interfejs inżynieryjny (Simple & Modern Technical Enterprise UI)**: głęboka, neutralna baza (`#000000` / `#09090b` w Dark Mode, `#ffffff` / `#f8fafc` w Light Mode), precyzyjne obramowania `1px`, powściągliwy akcent `#2f5bff` oraz wyważone, fizycznie wiarygodne mikro-interakcje.

Zgodnie z promptem użytkownika efekt paralaksy w `HeroDotField` realizuje zasadę *less is more*:
- **Subtelna głębia dwuplanowa zamiast efekciarstwa**: gdy użytkownik przesuwa kursor na desktopie (lub lekko przechyla telefon na mobile), pierwszy plan (`.hero-board-img` na desktopie) obraca się perspektywicznie do `±3°`, a tło kropkowe `HeroDotField` przesuwa się płynnie i synchronicznie w płaszczyźnie 2D o maksymalnie `±4.5 px` (`PARALLAX_PX_PER_DEG = 1.5`). Ruch jest wyczuwalny podświadomie jako fizyczna głębia przestrzeni, bez efektu „odklejenia” siatki czy zawrotów głowy.
- **Czystość przejścia do scrollu na mobile**: podczas czytania i przewijania strony na smartfonie tło musi być stabilne jak papier/matryca. Natychmiastowe zerowanie offsetu przy zdarzeniu `scroll` oraz `180 ms` tłumienia szumu żyroskopu gwarantują brak „pływających” artefaktów bezwładnościowych po zatrzymaniu palca.
- **100% wierność barwna (Zero Color Drift)**: zachowujemy w całości spokojny, jednolity charakter pola kropek z zadania #262 — jeden kolor bazowy, subtelnie przyciemnione doliny fali (`smoothstep` dla `t < 0.3`) i nienaruszone grzbiety.

### 7.2. Guidelines graficzne i rzemiosło wizualne (Filar 8)

1. **Siatka `4px`/`8px` i wyrównanie optyczne**:
   - Siatka kropek zachowuje rytm `24px` (`3 × 8px`), maska górna `96px` (`12 × 8px`) płynnie wygasza kropki pod paskiem nawigacji (`64px` = `8 × 8px`), a odstępy w Hero bazują wyłącznie na skali tokenów `--space-8`, `--space-12`, `--space-16`, `--space-32`, `--space-48`, `--space-64`, `--space-96`.
   - Środek układu odniesienia paralaksy (`nx = 0, ny = 0` → przesunięcie `(0 px, 0 px)`) pokrywa się dokładnie z geometrycznym środkiem `section#hero`, dzięki czemu w pozycji centralnej kursora lub płasko trzymanego urządzenia siatka zachowuje idealne wyrównanie bazowe.
2. **Skala typograficzna i `tabular-nums`**:
   - Szerokość wiersza w sekcji Hero utrzymuje optymalny rytm czytania (`max-width: 20ch` dla `.hero-title`, `max-width: 58ch` dla `.hero-lead`), a elementy kodu inline (`<code>`) oraz metryki techniczne używają `--font-mono` z `font-variant-numeric: tabular-nums`.
3. **Harmonia kolorystyczna `60-30-10`, gradacja powierzchni i spójna ikonografia**:
   - Balans 60-30-10 pozostaje nienaruszony: ~60% spokojne tło `--hero-bg` z subtelną fakturą kropek, ~30% powierzchnie kart/ramki `--color-bg-card` z obrysem `1px solid var(--color-border)` i miękkim cieniem `--shadow-visual`, ~10% wysokokontrastowy akcent głównego CTA oraz subtelna poświata `--hero-bg-start`/`--hero-bg-end`.
   - Istniejące ikony wektorowe projektu (`StrokeIcon`, `ThemeToggle` `SunIcon`/`MoonIcon`, `LinkedInIcon`) pozostają spójne obrysowo i nie podlegają zmianom.

### 7.3. Wartości referencyjne i kryteria audytu wizualnego / snapshotów QA (`visual_ui_review` & Vitest)

| Scenariusz testowy / wizualny | Wejście (`cursor` lub `deviceorientation`) | Oczekiwany kąt `(tiltXDeg, tiltYDeg)` | Docelowy offset paralaksy `(targetParaX, targetParaY)` |
| :--- | :--- | :--- | :--- |
| Środek sekcji Hero / płaskie urządzenie | `nx = 0, ny = 0` lub `gamma = 0°, beta = 0°` | `(0°, 0°)` | `(0.00 px, 0.00 px)` |
| Prawy dolny narożnik / pełny przechył `+30°, +30°` | `nx = +1, ny = +1` lub `gamma = +30°, beta = +30°` | `(+3°, +3°)` | `(+4.50 px, +4.50 px)` |
| Lewy górny narożnik / pełny przechył `-30°, -30°` | `nx = -1, ny = -1` lub `gamma = -30°, beta = -30°` | `(-3°, -3°)` | `(-4.50 px, -4.50 px)` |
| Ćwiartka prawa-górna (50% drogi od środka) | `nx = +0.5, ny = -0.5` lub `gamma = +15°, beta = -15°` | `(+1.5°, -1.5°)` | `(+2.25 px, -2.25 px)` |
| Poza zakresem (klamrowanie ekstremów) | kursor poza obrysem lub `gamma = +75°, beta = -60°` | `(+3°, -3°)` | `(+4.50 px, -4.50 px)` |
| Niepoprawny odczyt sensora (JSDOM / desktop) | `gamma = null, beta = null` lub `NaN` | zignorowany (brak zmiany) | `(0.00 px, 0.00 px)` |
| Wyłączona paralaksa (`enableParallax={false}`) | dowolny `mousemove` / `touchmove` / `deviceorientation` | pominięty dla paralaksy | `(0.00 px, 0.00 px)` (fala i follower aktywne) |
| Mobilny `scroll` w trakcie aktywnego tilt/touch | `window.dispatchEvent(new Event('scroll'))` | natychmiastowy reset `(0°, 0°)` | `smoothParaX = 0.00 px, smoothParaY = 0.00 px` w najbliższej klatce |

**Niezmienniki wizualne do potwierdzenia w testach i audycie**:
- Snapshot 24-kubełkowej tablicy LUT (`paletteColors`, `paletteAlphas`) w Dark Mode (`0.0800` → `0.2000`) oraz Light Mode (`0.3600` → `0.2600`) jest w 100% identyczny z dotychczasowym kontraktem.
- Liczba wywołań `ctx.fill()` na klatkę bez aktywnych impulsów wynosi maksymalnie `24`, a w `tick()`/`draw()` nie występują alokacje pamięci ani synchroniczne wywołania `getBoundingClientRect()` wewnątrz `handleScroll`.
