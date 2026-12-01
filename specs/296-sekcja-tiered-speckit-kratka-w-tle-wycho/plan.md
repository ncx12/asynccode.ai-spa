# Plan techniczny: Kratka z poświatą w tle `.section-speckit`

## Reuse-First & Istniejące moduły (Code Graph)
- **Komponenty bez zmian**: `src/components/TieredSpecKit.tsx` i Hub `src/constants/costControl.tsx` (`SPEC_TRACKS`) pozostają nienaruszone.
- **Tokeny CSS do reużycia** (`src/styles/tokens.css`, bez nowych tokenów i hardkodowanych kolorów): `--audit-grid-line`, `--color-accent-brand-soft`, `--color-bg`, `--space-32`.
- **Wzorzec CSS do reużycia**: `.section-audit` (`src/styles/sections.css:1735-1766`) — `position: relative; isolation: isolate; overflow: hidden;` oraz pseudo-elementy `z-index: -1; pointer-events: none;`.

## Projekt zmian (3 pliki)
1. `src/styles/sections.css`:
   - Rozszerzyć `.section-speckit` o `position: relative; isolation: isolate; overflow: hidden; background-color: var(--color-bg);`.
   - Dodać `.section-speckit::before, .section-speckit::after` (`content: ''; position: absolute; inset: 50% 0 0 0; z-index: -1; pointer-events: none;`).
   - `.section-speckit::before`: kratka `linear-gradient(var(--audit-grid-line) 1px, transparent 1px)` (pion + poziom), `background-size: var(--space-32) var(--space-32)`, `background-position: center top`, pionowy zanik `-webkit-mask-image` / `mask-image: linear-gradient(180deg, #000000 0%, transparent 100%)`.
   - `.section-speckit::after`: pozioma poświata `background-image: radial-gradient(ellipse 80% 45% at 50% 0%, var(--color-accent-brand-soft), transparent 72%)`.
   - W bloku `@media (forced-colors: active)` (`src/styles/sections.css:3056`) dodać `.section-speckit::before, .section-speckit::after` **przed** `.speckit-card::before, .speckit-card::after`.
2. `tests/landing-page-ui.test.tsx`: rozszerzyć listę dozwolonych selektorów z gradientami (ok. L1125) o `selector.startsWith('.section-speckit')`.
3. `tests/sales-sections.test.tsx`: dodać test w `describe('#speckit')` weryfikujący reguły `.section-speckit`, `::before` (50%, `--audit-grid-line`, `mask-image`, `pointer-events: none`), `::after` (`--color-accent-brand-soft`, `radial-gradient`), brak animacji/transition oraz ukrycie w `forced-colors: active`.

## Blast Radius i regresje
- Istniejący regex w `tests/sales-sections.test.tsx:108` wymaga zachowania sąsiedztwa `.speckit-card::before, .speckit-card::after { display: none; }` — dlatego selektory `.section-speckit::before/::after` umieszczamy przed nimi.
- Istniejąca bramka gradientów w `tests/landing-page-ui.test.tsx:1119-1133` blokuje nieznane selektory z gradientami — aktualizacja allowlisty jest wymagana.
