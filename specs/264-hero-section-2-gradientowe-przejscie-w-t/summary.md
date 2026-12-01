Wdrożyłem rozwiązanie dla zadania „Hero → Section 2: gradientowe przejście w tło i dynamiczny odblask pod boxami (opus-5-5)”:

### Co zostało naprawione i dodane

1. **Tokeny przejścia Hero → Shift i odblasku kart** (`src/styles/tokens.css`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`)

   - W selektorze `:root` (pod blokiem tokenów `--hero-dot-field-*`) dodano sekcję `/* ── Przejście Hero → Shift i odblask ── */` z tokenami `--section-blend-height: clamp(96px, 14vw, 192px);`, `--section-blend-dots-opacity: 0.45;`, `--shift-glow-primary: rgba(47, 91, 255, 0.28);`, `--shift-glow-secondary: rgba(91, 123, 255, 0.18);`, `--shift-glow-blur: 64px;` oraz `--shift-glow-speed: 18s;`.

   - W selektorze `:root[data-theme='light']` zdefiniowano nadpisania kolorów odblasku dla motywu jasnego (`--shift-glow-primary: rgba(47, 91, 255, 0.16);` i `--shift-glow-secondary: rgba(91, 123, 255, 0.1);`) bez wprowadzania nowych literałów hex i z zachowaniem kontraktu `tokensHexPalette`.

2. **Dekoracyjny element wygaszający dół Hero** (`src/components/Hero.tsx`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`)

   - Dodano pusty, czysto dekoracyjny element `<div className="hero-section-blend" aria-hidden="true" />` umieszczony bezpośrednio po `<HeroDotField areaRef={sectionRef} />` i przed `<div className="container hero-grid">`.

   - Zachowano kolejność istniejących dzieci w drzewie DOM sekcji `#hero`, dzięki czemu `canvas.hero-dot-field` pozostaje `firstElementChild`, a nowy element maluje się nad tłem kropek/poświaty i pod główną zawartością Hero.

3. **Usunięcie szarej linii, gradientowe zlanie sekcji i animowany odblask pod kartami** (`src/styles/sections.css`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`)

   - Usunięto twarde obramowania na styku sekcji (`border-bottom` z `.section-hero` oraz `border-top` z `.section-shift`) i dodano dolny pas wygaszający `.section-hero .hero-section-blend` (`linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%)`) wraz ze zsynchronizowanym fazowo echem siatki kropek `.section-hero .hero-section-blend::after` (`background-position: left bottom`) oraz odpowiadającym mu górnym pasem `.section-shift::before`, dzięki czemu motyw kropkowy płynnie przenika przez granicę sekcji i wygasa w tle `#shift`.

   - W sekcji `.section-shift` ustawiono `position: relative; isolation: isolate; overflow: hidden;`, na `.shift-grid` dodano kontekst warstwowy (`position: relative; isolation: isolate;`), a karty `.shift-card` wyniesiono nad tło (`position: relative; z-index: 1;`).

   - Pod siatką kart dodano nieregularny, rozmyty blob świetlny `.section-shift .shift-grid::before` oparty na dwóch `radial-gradient` (`var(--shift-glow-primary)` i `var(--shift-glow-secondary)`), animowany na kompozytorze przez `@keyframes shiftGlowDrift` (`transform` i `opacity`), z pełną obsługą responsywną (`≤ 1023px` oraz `≤ 639px` ze zmniejszonym `--shift-glow-blur: 40px`), wyłączeniem animacji dla `@media (prefers-reduced-motion: reduce)` oraz ukryciem warstw dekoracyjnych dla `@media (forced-colors: active)`.

4. **Aktualizacja kontraktu testowego dozwolonych gradientów CSS i testy regresji** (`tests/landing-page-ui.test.tsx`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/ui-spec.md`)

   - Rozszerzono asercję kontraktu lokalizacji gradientów w `src/styles/sections.css` o dozwolony prefiks `.section-shift` (`selector.startsWith('.section-hero') || selector.startsWith('.section-shift')`) oraz zaktualizowano komunikat błędu na `Gradient found outside .section-hero/.section-shift rules in selector: ${selector}` i komentarz, pozostawiając rygorystyczny zakaz gradientów w `globals.css` i pozostałych sekcjach.

   - Po wizualnym audycie UI/UX rozszerzono maskę fallbacku kropek `.section-hero.has-gradient::after` o dolne wygaszenie `calc(100% - var(--section-blend-height))` → `transparent 100%` (eliminując nakładanie statycznej siatki kropek na echo `.hero-section-blend::after` w trybie `prefers-reduced-motion: reduce` oraz przed aktywacją canvasu), dodano `.section-shift.section-fade.will-animate { transform: none; }` eliminujące 24-pikselową szczelinę na szwie podczas animacji wejścia, skorygowano diagram kolejności malowania (z-order) w `specs/264-hero-section-2-gradientowe-przejscie-w-t/ui-spec.md` §2.1 oraz pokryto poprawki asercjami w `tests/landing-page-ui.test.tsx`.
