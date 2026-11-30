Wdrożyłem rozwiązanie dla zadania „Hero → Section 2: gradientowe przejście w tło i dynamiczny odblask pod boxami (opus-5-5)”:

### Co zostało naprawione i dodane

1. **Tokeny przejścia Hero → Shift i odblasku kart** (`src/styles/tokens.css`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`)

   - W selektorze `:root` (pod blokiem tokenów `--hero-dot-field-*`) dodano sekcję `/* ── Przejście Hero → Shift i odblask ── */` z tokenami `--section-blend-height: clamp(96px, 14vw, 192px);`, `--section-blend-dots-opacity: 0.45;`, `--shift-glow-primary: rgba(47, 91, 255, 0.28);`, `--shift-glow-secondary: rgba(91, 123, 255, 0.18);`, `--shift-glow-blur: 64px;` oraz `--shift-glow-speed: 18s;`.

   - W selektorze `:root[data-theme='light']` zdefiniowano nadpisania kolorów odblasku dla motywu jasnego (`--shift-glow-primary: rgba(47, 91, 255, 0.16);` i `--shift-glow-secondary: rgba(91, 123, 255, 0.1);`) bez wprowadzania nowych literałów hex i z zachowaniem kontraktu `tokensHexPalette`.

2. **Dekoracyjny element wygaszający dół Hero** (`src/components/Hero.tsx`, `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`)

   - Dodano pusty, czysto dekoracyjny element `<div className="hero-section-blend" aria-hidden="true" />` umieszczony bezpośrednio po `<HeroDotField areaRef={sectionRef} />` i przed `<div className="container hero-grid">`.

   - Zachowano kolejność istniejących dzieci w drzewie DOM sekcji `#hero`, dzięki czemu `canvas.hero-dot-field` pozostaje `firstElementChild`, a nowy element maluje się nad tłem kropek/poświaty i pod główną zawartością Hero.
