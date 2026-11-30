# Zadania implementacyjne: Hero → Section 2 — gradientowe przejście w tło i dynamiczny odblask pod boxami

- **Branch**: `264-hero-section-2-gradientowe-przejscie-w-t`
- **Specyfikacja**: `specs/264-hero-section-2-gradientowe-przejscie-w-t/spec.md`
- **Plan**: `specs/264-hero-section-2-gradientowe-przejscie-w-t/plan.md`

---

## Faza 1: Tokeny i markup dekoracyjny (równoległe, SRP)

- [X] T001 [P] [US1] [C:2] **Tokeny przejścia Hero → Shift i odblasku kart**: W pliku `src/styles/tokens.css` w selektorze `:root` dodaj (pod blokiem tokenów `--hero-dot-field-*`, z komentarzem sekcji `/* ── Przejście Hero → Shift i odblask ── */`) tokeny `--section-blend-height: clamp(96px, 14vw, 192px);`, `--section-blend-dots-opacity: 0.45;`, `--shift-glow-primary: rgba(47, 91, 255, 0.28);`, `--shift-glow-secondary: rgba(91, 123, 255, 0.18);`, `--shift-glow-blur: 64px;`, `--shift-glow-speed: 18s;`. W selektorze `:root[data-theme='light']` dodaj nadpisania `--shift-glow-primary: rgba(47, 91, 255, 0.16);` i `--shift-glow-secondary: rgba(91, 123, 255, 0.1);`. Nie dodawaj żadnych nowych literałów hex (kontrakt `tokensHexPalette`) i nie zmieniaj istniejących tokenów.

- [X] T002 [P] [US1] [C:2] **Dekoracyjny element wygaszający dół Hero**: W pliku `src/components/Hero.tsx` dodaj bezpośrednio po `<HeroDotField areaRef={sectionRef} />` (a przed `<div className="container hero-grid">`) pusty element `<div className="hero-section-blend" aria-hidden="true" />`. Nie zmieniaj kolejności istniejących dzieci — `canvas.hero-dot-field` musi pozostać `firstElementChild` sekcji `#hero`. Brak zmian w `TheShift.tsx`.

---

## Faza 2: Reguły prezentacji CSS

- [X] T003 [US1] [US2] [C:5] **Usunięcie szarej linii, gradientowe zlanie sekcji i animowany blob pod kartami**: W pliku `src/styles/sections.css`:
  1. Z reguły `.section-hero` usuń `border-bottom: 1px solid var(--color-border);` (pozostałe deklaracje bez zmian; reguły `.section-hero.has-gradient`, `::before`, `::after`, `@keyframes heroDotsDrift` i ich media queries pozostaw bajt-w-bajt).
  2. Po bloku `@media (prefers-reduced-motion: reduce) { .section-hero .hero-dot-field { display: none; } }` dodaj regułę `.section-hero .hero-section-blend` (`position: absolute; left: 0; right: 0; bottom: 0; height: var(--section-blend-height); z-index: -1; pointer-events: none; background-image: linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%);`).
  3. W regule `.section-shift` usuń `border-top: 1px solid var(--color-border);`, zachowaj `background-color: var(--color-bg-soft);` i dodaj `position: relative; isolation: isolate; overflow: hidden;`. Dodaj regułę `.section-shift::before` — pas kropek-echo zgodnie z `plan.md` §4.2 pkt 5 (`var(--hero-dots)`, `var(--hero-dots-size)`, `mix-blend-mode: var(--hero-dots-blend)`, `opacity: var(--section-blend-dots-opacity)`, `-webkit-mask-image`/`mask-image: linear-gradient(180deg, #000000 0%, transparent 100%)`, `height: var(--section-blend-height)`, `z-index: -1`, `pointer-events: none`).
  4. Do `.shift-grid` dodaj `position: relative; isolation: isolate;`, do `.shift-card` dodaj `position: relative; z-index: 1;`. Dodaj regułę `.section-shift .shift-grid::before` (blob: `inset: -12% -8% -18% 30%`, nieregularny `border-radius`, dwa `radial-gradient` na `var(--shift-glow-primary)`/`var(--shift-glow-secondary)`, `filter: blur(var(--shift-glow-blur))`, `opacity: 0.9`, `transform-origin: 60% 55%`, `animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate`), następnie `@keyframes shiftGlowDrift` (klatki `0%/50%/100%` animujące wyłącznie `transform` i `opacity` wg `plan.md` §4.3) oraz `@media (prefers-reduced-motion: reduce) { .section-shift .shift-grid::before { animation: none; } }`.
  5. W istniejącym bloku `@media (max-width: 1023px)` sekcji Shift dodaj `.section-shift .shift-grid::before { inset: 35% -10% -12% -10%; }`, a w `@media (max-width: 639px)` sekcji Shift dodaj `.section-shift { --shift-glow-blur: 40px; }` i `.section-shift .shift-grid::before { inset: 40% -6% -8% -6%; }`.
  Zakazy: brak `will-change`, `perspective`, `background-attachment` (kontrakt `tests/hero-parallax-tilt.test.tsx`), brak hexów spoza palety monochromatycznej, brak animacji właściwości layoutowych.

---

## Faza 3: Kontrakty testowe i weryfikacja regresji

- [ ] T004 [US3] [C:3] **Aktualizacja kontraktu „gradienty tylko w Hero”**: W pliku `tests/landing-page-ui.test.tsx` w bloku „Gradients must only appear inside .section-hero rules across CSS files” zmień warunek na `selector.startsWith('.section-hero') || selector.startsWith('.section-shift')` i zaktualizuj komunikat błędu na `Gradient found outside .section-hero/.section-shift rules in selector: ${selector}` oraz komentarz. Pozostałe asercje (w tym zakaz gradientów w `globals.css`) bez zmian.

- [ ] T005 [US1] [US2] [US3] [C:4] **Testy przejścia bez bordera i odblasku pod kartami**: W pliku `tests/landing-page-ui.test.tsx` dodaj test `it('blends Hero into #shift without a border seam and renders a reduced-motion-safe glow under shift cards', ...)` weryfikujący (wg `plan.md` §4.4 pkt 2): obecność pustego `#hero .hero-section-blend[aria-hidden="true"]` przy zachowaniu `canvas.hero-dot-field` jako `firstElementChild`; brak `border-bottom`/`border-top` w regułach `.section-hero {…}` i `.section-shift {…}`; deklaracje `.section-shift` (`background-color: var(--color-bg-soft);`, `isolation: isolate;`, `overflow: hidden;`); treść reguł `.section-hero .hero-section-blend`, `.section-shift::before`, `.section-shift .shift-grid::before` i `.shift-card` (`z-index: 1;`); istnienie `@keyframes shiftGlowDrift` bez właściwości layoutowych; blok reduced-motion z `animation: none;`; tokeny `--section-blend-height`, `--shift-glow-primary`, `--shift-glow-secondary` w `:root` i `:root[data-theme='light']` w `src/styles/tokens.css`. Następnie uruchom `npm test`, `npm run typecheck` i `npm run build` i potwierdź brak regresji w `tests/hero-parallax-tilt.test.tsx` oraz `tests/hero-dot-field.test.tsx`.

---

## Zależności i kolejność wykonania

- `T001` (`src/styles/tokens.css`) i `T002` (`src/components/Hero.tsx`) są rozłączne — równoległe `[P]`.
- `T003` (`src/styles/sections.css`) konsumuje tokeny z `T001` i klasę z `T002`.
- `T004` musi zostać wykonane razem z/po `T003` (inaczej istniejący test gradientów zawiedzie).
- `T005` weryfikuje całość po `T001`–`T004`.
