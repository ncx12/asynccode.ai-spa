# Plan techniczny: Sekcja Tiered SpecKit — kropki na przecięciach kratki

- **Pliki**: `src/styles/sections.css` (reguła `.section-speckit::before`), `tests/sales-sections.test.tsx` (test tła `#speckit`).
- **Reuse (drabinka)**: istniejąca reguła `.section-speckit::before` z kratką (`--audit-grid-line`, `--space-32`, `mask-image`) — rozszerzenie o jedną warstwę; tokeny kropek hero z `src/styles/tokens.css` (`--hero-dot-field-color`, `--hero-dot-field-alpha`) zamiast nowych kolorów; brak nowych zależności i plików.
- **Geometria**: warstwa kropek to `radial-gradient(circle at 1.5px 1.5px, <kolor> 1.25px, transparent 1.75px)` w kafelku `--space-32`; pozycja `calc(50% - 1.5px) -1.5px` przesuwa środek kropki na początek kafelka linii (`background-position: center top` dla linii), więc kropka leży na przecięciu niezależnie od szerokości.
- **Kolor**: `color-mix(in srgb, var(--hero-dot-field-color) calc(var(--hero-dot-field-alpha) * 100%), transparent)` — ten sam motyw co hero, bez hardkodowanych wartości.
- **Kolejność warstw**: kropki na górze listy `background-image` (przed liniami), wspólna `mask-image` i `background-size` pozostają bez zmian.
- **Blast radius**: zmiana dotyczy wyłącznie `.section-speckit::before`; `.speckit-card`, `.speckit-grid`, `TieredSpecKit.tsx` i `costControl.tsx` nietknięte. `tests/landing-page-ui.test.tsx` (selektory `.section-speckit`) — uruchomić jako regresję.
- **Testy**: w `tests/sales-sections.test.tsx` rozszerzyć test `.section-speckit` o asercje: `radial-gradient(circle at 1.5px 1.5px`, `var(--hero-dot-field-color)`, `var(--hero-dot-field-alpha)`, `calc(50% - 1.5px) -1.5px`, brak `#`/`rgba(` w regule, brak `animation`/`transition`; forced-colors zachowane.
- **Weryfikacja CLI**: `npx vitest run tests/sales-sections.test.tsx tests/landing-page-ui.test.tsx`, `npm run build`.
