# Plan techniczny: Sekcja Tiered SpecKit — kratka z górnym gradientem i odblask świetlny

## Reuse-First & Code Graph
- **Rozszerzane istniejące moduły**: `src/components/TieredSpecKit.tsx`, `src/styles/sections.css`, `tests/sales-sections.test.tsx`.
- **Reużywane tokeny z `src/styles/tokens.css`**: `--color-bg`, `--hero-dot-field-color`, `--hero-dot-field-alpha`, `--audit-grid-line`, `--color-accent-brand`, `--color-accent-brand-soft`, `--space-32`. Zero nowych plików, zero nowych paczek, zero JS/rAF (czysta animacja CSS).

## Kontrakt zmian (Before → After)
1. **`src/components/TieredSpecKit.tsx`** (`TieredSpecKit`):
   - **Before**: `<section id="speckit" className="section-speckit section-pad section-fade">` zawiera wyłącznie `<div className="container">`.
   - **After**: Bezpośrednio przed `<div className="container">` dodać `<div className="speckit-grid-sweep" aria-hidden="true" />`.
2. **`src/styles/sections.css`** (`.section-speckit*`, `@media (forced-colors: active)`, `@media (prefers-reduced-motion: reduce)`):
   - **Before**: `.section-speckit::before, .section-speckit::after` mają `inset: 50% 0 0 0`; `.section-speckit::before` ma maskę `linear-gradient(180deg, black 0%, transparent 100%)`; brak animacji odblasku.
   - **After**:
     - `.section-speckit::before`, `.section-speckit::after` i `.section-speckit .speckit-grid-sweep` otrzymują `inset: 0`, `z-index: -1`, `pointer-events: none`.
     - `.section-speckit::before` i `.section-speckit .speckit-grid-sweep` stosują obustronną maskę pionową `linear-gradient(180deg, transparent 0%, black 22%, black 76%, transparent 100%)` (plus prefiks `-webkit-mask-image`).
     - `.section-speckit::after` dostosowuje pozycję subtelnej poświaty (`at 50% 28%`) do pełnej wysokości sekcji.
     - `.section-speckit .speckit-grid-sweep::before` renderuje identyczną siatkę (`background-size: var(--space-32) var(--space-32)`, `background-position: calc(50% - 1.5px) -1.5px, center top, center top`) w rozjaśnionych kolorach opartych o `color-mix(in srgb, ...)` oraz ukośną maskę pasmową (`linear-gradient(105deg, transparent 40%, black 50%, transparent 60%)`, `mask-size: 260% 100%`) animowaną przez `@keyframes speckitGridSweep` (`7s ease-in-out infinite`, przelot od `100% 0` do `0% 0` z pauzą).
     - `@media (prefers-reduced-motion: reduce)` wyłącza `.section-speckit .speckit-grid-sweep` i `::before` (`animation: none; display: none;`).
     - `@media (forced-colors: active)` dodaje `.section-speckit .speckit-grid-sweep` do reguły `display: none`.
3. **`tests/sales-sections.test.tsx`** (`describe('#speckit')`):
   - **Before**: Testuje `inset: 50% 0 0 0` oraz brak `animation` w regułach `.section-speckit`.
   - **After**: Weryfikuje nowy kontrakt FR-001..FR-005 (element `.speckit-grid-sweep[aria-hidden="true"]`, `inset: 0`, maskę top+bottom, `@keyframes speckitGridSweep`, `prefers-reduced-motion: reduce`, `forced-colors: active`, brak `#`/`rgba(`).

## Blast Radius i regresja
- Zmiana ściśle zlokalizowana w sekcji `#speckit` (brak modyfikacji Hub Files).
- **Weryfikacja regresji**: `tests/landing-page-ui.test.tsx` (allowlista gradientów wymaga prefiksu `.section-speckit` na wszystkich selektorach z gradientem), pełny pakiet Vitest, `typecheck` oraz `build`.
