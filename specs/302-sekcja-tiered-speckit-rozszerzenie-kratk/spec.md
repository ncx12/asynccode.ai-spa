# Specyfikacja: Sekcja Tiered SpecKit — rozszerzenie kratki z górnym gradientem i odblask świetlny

- **Branch**: `302-sekcja-tiered-speckit-rozszerzenie-kratk`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem i cel
W sekcji `#speckit` (`src/components/TieredSpecKit.tsx`, `src/styles/sections.css`) tło z kratką i kropkami na przecięciach (FR #296/#297) zaczyna się dopiero od połowy wysokości sekcji (`inset: 50% 0 0 0`) z ostrą górną krawędzią (`mask-image: linear-gradient(180deg, black 0%, transparent 100%)`) i jest całkowicie statyczne.
Celem jest:
1. Rozszerzenie kratki w górę na całą wysokość sekcji z płynnym wygaszaniem (maską) zarówno od góry, jak i od dołu, aby naturalnie wtapiała się w tło `--color-bg` bez ostrej krawędzi.
2. Dodanie okresowego, subtelnego efektu odblasku świetlnego (*light sweep*) przechodzącego przez siatkę z lewej do prawej, rozjaśniającego wyłącznie linie kratki i kropki na przecięciach.

## Niezmienniki biznesowe i przypadki brzegowe
- **FR-001 (Zasięg i maska pionowa)**: Warstwa kratki i kropek `.section-speckit::before` obejmuje całą sekcję (`inset: 0`) i stosuje obustronną maskę pionową (`transparent` na górze → pełna widoczność w środku → `transparent` na dole), wtapiając się w `--color-bg` w motywie ciemnym i jasnym.
- **FR-002 (Odblask świetlny na liniach i kropkach)**: Dekoracyjna warstwa `.speckit-grid-sweep` (`aria-hidden="true"`, `pointer-events: none`, `z-index: -1`) renderuje rozjaśniony wariant identycznej siatki (`background-size` i `background-position` co do piksela zgodne z `.section-speckit::before`) odsłaniany okresową animacją `@keyframes speckitGridSweep` przesuwającą ukośne pasmo maski z lewej do prawej co ~7 s (aktywny przelot ~2,5 s + pauza ~4,5 s).
- **FR-003 (Czytelność i hierarchia)**: Tło i odblask pozostają za treścią (`z-index: -1`, `isolation: isolate` na `.section-speckit`), nie obniżają kontrastu tekstów ani kart `.speckit-card` i używają wyłącznie tokenów CSS (`--hero-dot-field-color`, `--color-accent-brand`, `--audit-grid-line`, `color-mix`), bez zahardkodowanych wartości `#`/`rgba(`.
- **FR-004 (Dostępność i wydajność)**:
  - Dla `@media (prefers-reduced-motion: reduce)` animacja odblasku jest wyłączona (`animation: none; display: none;`).
  - Dla `@media (forced-colors: active)` warstwy dekoracyjne (`.section-speckit::before`, `.section-speckit::after`, `.section-speckit .speckit-grid-sweep`) są ukryte (`display: none`).
  - Animacja działa płynnie w czystym CSS bez pętli JS/rAF na desktopie i mobile.
- **FR-005 (Zgodność z kontraktem testów)**: Wszystkie selektory z gradientem w `.section-speckit` zaczynają się od `.section-speckit` (zgodnie z allowlistą w `tests/landing-page-ui.test.tsx`).

## Scenariusze QA
1. **Automatyczne (Vitest + TypeScript + Build)**:
   - `tests/sales-sections.test.tsx` weryfikuje obecność `.speckit-grid-sweep[aria-hidden="true"]`, `inset: 0`, obustronnej maski pionowej (góra i dół → `transparent`), `@keyframes speckitGridSweep`, reguł `prefers-reduced-motion: reduce` oraz `forced-colors: active`, a także brak surowych `#`/`rgba(` w regułach siatki.
   - `tests/landing-page-ui.test.tsx` przechodzi bez regresji allowlisty gradientów.
2. **Ręczne QA (dla człowieka / etapu `visual_ui_review`)**:
   - Na desktopie i mobile siatka w `#speckit` zaczyna się wyżej i płynnie wygasza się do tła u góry i u dołu bez widocznej krawędzi.
   - Co kilka sekund z lewej do prawej przechodzi subtelny odblask rozjaśniający linie i kropki bez rozjaśniania tła między liniami i bez utraty czytelności kart.
   - Przy włączonym `prefers-reduced-motion: reduce` odblask nie uruchamia się.
