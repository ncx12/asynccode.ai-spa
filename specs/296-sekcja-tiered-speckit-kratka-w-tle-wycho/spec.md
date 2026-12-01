# Specyfikacja: Sekcja Tiered SpecKit — kratka w tle z poświatą od połowy sekcji

- **Branch**: `296-sekcja-tiered-speckit-kratka-w-tle-wycho`
- **Complexity**: LOW
- **UI Scope**: YES

## Cel i wymagania funkcjonalne
- **FR-001 (Układ warstwy)**: Dekoracyjne tło realizowane wyłącznie pseudo-elementami `.section-speckit::before` i `.section-speckit::after` na pełną szerokość viewportu, pod `.container` i kartami `.speckit-card` (`z-index: -1`, `pointer-events: none`, `overflow: hidden` na `.section-speckit`).
- **FR-002 (Połowa wysokości i kratka)**: Kratka (cienkie linie poziome i pionowe z tokenu `--audit-grid-line`, siatka `--space-32`) zaczyna się dokładnie w połowie wysokości sekcji (`inset: 50% 0 0 0`); górna połowa sekcji pozostaje bez kratki.
- **FR-003 (Poświata i zanik)**: Na górnej krawędzi kratki (linia środka sekcji) miękka pozioma poświata z tokenu `--color-accent-brand-soft` (`radial-gradient`); kratka jest najjaśniejsza przy poświacie i płynnie zanika w dół przez `mask-image` do koloru tła `--color-bg` w motywie ciemnym i jasnym.
- **FR-004 (Statyczność i a11y)**: Brak animacji, `transition`, parallaxu i canvasa; w `@media (forced-colors: active)` oba pseudo-elementy są ukryte (`display: none`). Bez zmian w `src/components/TieredSpecKit.tsx`, `src/constants/costControl.tsx` (`SPEC_TRACKS`) oraz `.speckit-card::before/::after` i `.speckit-grid`.

## Kryteria akceptacji
1. Dolna połowa `#speckit` ma kratkę z poświatą od linii środka sekcji; górna połowa jest pusta.
2. Kratka rozciąga się na pełną szerokość viewportu i zanika w dole do `--color-bg` w obu motywach bez poziomego scrolla na mobile.
3. Brak animacji/parallaxu; ukrycie w `forced-colors: active`.
4. Testy `tests/sales-sections.test.tsx` i `tests/landing-page-ui.test.tsx` przechodzą, w tym nowy test kontraktu CSS dla `.section-speckit::before/::after`.

## Checklista ręcznego QA (poza zadaniami Developera)
- Sprawdzić w motywie ciemnym i jasnym (desktop + mobile 375px), że kratka zaczyna się w 50% wysokości `#speckit`, łagodnie zanika w dole i nie tworzy poziomego scrolla.
