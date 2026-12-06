# Plan Techniczny: Odblask pod tabelą w sekcji Comparison

## Decyzja architektoniczna (Reuse-First & KISS)
- **Brak zmian w `src/components/Comparison.tsx`**: Warstwa odblasku realizowana czystym CSS (`.comparison-table-wrap::before`), analogicznie do istniejącego wzorca `.section-shift .shift-grid::before` w `src/styles/sections.css`.
- **Reużycie istniejących zasobów**: Wykorzystanie palety brandowej (`--color-accent-brand`, `--color-accent-brand-soft`, `#2f5bff`, `#5b7bff`) z `src/styles/tokens.css` oraz istniejącej animacji `@keyframes shiftGlowDrift` z `src/styles/sections.css` (z obsługą `prefers-reduced-motion`).
- **Blast Radius**: Niski — zmiany ograniczone wyłącznie do nowych tokenów `--comparison-*` w `src/styles/tokens.css`, lokalnych selektorów `.comparison-*` w `src/styles/sections.css` (proporcjonalna modyfikacja w istniejącej sekcji pliku bez rozbudowy logiki) oraz testu w `tests/sales-sections.test.tsx`. Komponent `Comparison` jest używany wyłącznie w `src/App.tsx`.

## Pliki i kontrakt zmian (Before -> After)

1. **`src/styles/tokens.css`** (`:root` i `:root[data-theme='light']`):
   - **Before**: Brak dedykowanych tokenów odblasku i półprzezroczystych powierzchni dla tabeli Comparison.
   - **After**: Dodane tokeny `--comparison-glow-primary`, `--comparison-glow-secondary`, `--comparison-glow-blur`, `--comparison-cell-bg`, `--comparison-head-bg`, `--comparison-asyncode-bg` (oparte na `rgba` dla gradientów i `color-mix(in srgb, ...)` dla powierzchni) skalibrowane osobno dla dark i light mode.

2. **`src/styles/sections.css`** (linie ~46–113 oraz `@media (max-width: 767px)` linie ~3238–3313):
   - **Before**: `.comparison-table-wrap` bez warstwy odblasku; `thead th` i `.comparison-asyncode` używają nieprzezroczystego `var(--color-bg-card)`; na mobile `tbody tr`, `tbody th`, `tbody td.comparison-asyncode` używają nieprzezroczystych `--color-bg-card`, `--color-bg-soft`, `--color-bg-card-hover`.
   - **After**:
     - `.comparison-table-wrap`: `position: relative; isolation: isolate;`.
     - `.comparison-table-wrap::before`: `position: absolute; inset: 0; z-index: 0; pointer-events: none;` z wielopunktowym `radial-gradient` (`--comparison-glow-primary`, `--comparison-glow-secondary`), `filter: blur(var(--comparison-glow-blur))` i opcjonalnym dryfem `shiftGlowDrift` wyłączanym w `@media (prefers-reduced-motion: reduce)`.
     - `.comparison-table`: `position: relative; z-index: 1;`.
     - Powierzchnie desktopowe i mobilne (`th`, `td`, `thead th`, `.comparison-asyncode`, mobile `tbody tr`, `tbody th`, `tbody td.comparison-asyncode`) przełączone na `--comparison-cell-bg`, `--comparison-head-bg`, `--comparison-asyncode-bg`; w `@media (max-width: 767px)` `.comparison-table-wrap` ma `overflow: clip` (lub bezpieczny `inset` na `::before`), aby rozmycie nie wywoływało poziomego scrolla.

3. **`tests/sales-sections.test.tsx`**:
   - **Before**: Testy `#comparison` sprawdzają wyłącznie blok `.use-cases`.
   - **After**: Dodany test regresyjny sprawdzający renderowanie `.comparison-table-wrap > table.comparison-table` bez inline `[style]`, obecność tokenów `--comparison-*` w dark i light mode w `src/styles/tokens.css` oraz reguł `.comparison-table-wrap::before`, `pointer-events: none`, `z-index`, półprzezroczystych powierzchni (desktop + mobile) i `prefers-reduced-motion` w `src/styles/sections.css`.
