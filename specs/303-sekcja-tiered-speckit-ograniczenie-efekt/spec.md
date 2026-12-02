# Feature Spec: Sekcja Tiered SpecKit — ograniczenie efektu światła do kropek przecięć kratki

- **Branch**: `303-sekcja-tiered-speckit-ograniczenie-efekt`
- **Complexity**: LOW
- **UI Scope**: YES (MINOR — korekta tła istniejącej sekcji `#speckit`)

## Problem

W sekcji Tiered SpecKit (`#speckit`, `src/components/TieredSpecKit.tsx`) warstwa animowanego światła `.section-speckit .speckit-grid-sweep::before` w `src/styles/sections.css` zawiera obecnie trzy warstwy `background-image`: kropki na przecięciach (`radial-gradient`) oraz dwie prostopadłe warstwy linii kratki (`linear-gradient` pozioma i pionowa). Powoduje to podświetlanie samych linii kratki podczas przejścia fali światła zamiast wyłącznie kropkowanych przecięć.

## Wymagania i niezmienniki biznesowe

- **FR-001 (Światło wyłącznie na kropkach)**: Warstwa `.section-speckit .speckit-grid-sweep::before` rysuje w `background-image` wyłącznie `radial-gradient` odpowiadający kropkom przecięć kratki (bez warstw `linear-gradient` dla linii kratki).
- **FR-002 (Wyrównanie z kratką bazową)**: Pozycja i rozmiar tła kropek w `.speckit-grid-sweep::before` (`background-size: var(--space-32) var(--space-32)`, `background-position: calc(50% - 1.5px) -1.5px`) muszą dokładnie pokrywać się z przecięciami kratki bazowej w `.section-speckit::before`.
- **FR-003 (Niezmieniona kratka bazowa)**: `.section-speckit::before` zachowuje oryginalne linie kratki (`--audit-grid-line`) oraz bazowe kropki (`--hero-dot-field-color`, `--hero-dot-field-alpha`) bez domieszki efektu świetlnego.
- **FR-004 (Zachowane parametry animacji i trybów)**:
  - Animacja `speckitGridSweep 7s ease-in-out infinite`, kolorystyka (`--color-accent-brand`, `--hero-dot-field-color`), trajektoria maski (`105deg`, `mask-size: 260% 100%`, `100% 0` → `0% 0`) oraz pionowy fade na `.speckit-grid-sweep` pozostają bez zmian.
  - Zachowane: tryb ciemny (tokeny CSS), responsywność, ambient glow (`.section-speckit::after`), `@media (prefers-reduced-motion: reduce)` oraz `@media (forced-colors: active)`, brak modyfikacji w `src/components/TieredSpecKit.tsx` oraz brak wpływu na parallax w pozostałych sekcjach (`src/lib/parallax.ts`, `src/hooks/useScrollParallax.ts`).

## Scenariusze QA (weryfikacja automatyczna i wizualna)

1. **Automatyczny kontrakt CSS (`tests/sales-sections.test.tsx`)**:
   - `.section-speckit .speckit-grid-sweep::before` definiuje w `background-image` wyłącznie `radial-gradient(circle at 1.5px 1.5px, ...)` i nie zawiera żadnego `linear-gradient(` wewnątrz `background-image`.
   - `background-position` dla `.speckit-grid-sweep::before` wynosi `calc(50% - 1.5px) -1.5px` (pojedyncza warstwa).
   - `.section-speckit::before` nadal zawiera bazowe kropki i obie warstwy `linear-gradient` z `var(--audit-grid-line)`.
   - Reguły `prefers-reduced-motion: reduce`, `forced-colors: active` oraz `@keyframes speckitGridSweep` pozostają nienaruszone.
2. **Ręczna checklista QA (etap `visual_ui_review` / człowiek)**:
   - W trybie jasnym i ciemnym (desktop oraz mobile) fala światła rozjaśnia wyłącznie kropki na przecięciach kratki w `#speckit`; linie kratki zachowują stały, oryginalny kontrast przez cały cykl animacji.
   - Przy włączonym `prefers-reduced-motion: reduce` warstwa `.speckit-grid-sweep` nie jest wyświetlana.
