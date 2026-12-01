# Specyfikacja: Sekcja How it works — jaśniejsza, skręcona fala z kropek w tle

**Branch**: `293-sekcja-how-it-works-jasniejsza-skrecona`
**Complexity**: LOW
**UI Scope**: YES

## Problem i cel
Tło sekcji `#how` (`.section-how .how-backdrop`) ma obecnie jednolitą, przygaszoną siatkę kropek (`opacity: 0.5`). Brakuje subtelnego akcentu wizualnego spójnego z falą kropek w sekcji Hero. Celem jest dodanie statycznej, jaśniejszej (wyższy kontrast względem bazy), skręconej S-kształtnej fali z kropek z efektem głębi i miękko zanikającymi krawędziami — wyłącznie w CSS, bez nowej animacji JS i bez canvasa.

## Wymagania i inwarianty biznesowe
- **FR-001 (Skręcona fala z kropek)**: Fala jest renderowana jako warstwy tła wewnątrz `.section-how .how-backdrop` (`::before` jako główne jaśniejsze pasmo S-kształtne oraz `::after` jako skontrowane, miększe pasmo tworzące efekt skręcenia i głębi 3D). Bazowa siatka kropek `.how-backdrop` pozostaje bez zmian.
- **FR-002 (Spójność tokenów i motywów)**: Kolory i geometria kropek pochodzą wyłącznie z istniejących tokenów `var(--hero-dots)` i `var(--hero-dots-size)`. Wyższy kontrast osiągany jest przez wielowarstwowe nałożenie `var(--hero-dots)` na tej samej siatce 24px. Zakaz hardkodowania kolorów motywu — fala działa automatycznie w ciemnym (`:root`) i jasnym (`[data-theme='light']`) motywie.
- **FR-003 (Miękkie krawędzie i statyczność)**: Kształt pasm wycinany jest maską SVG (`-webkit-mask-image` i `mask-image`, `mask-size: 100% 100%`, `preserveAspectRatio="none"`) z krzywymi Béziera i rozmyciem krawędzi (`feGaussianBlur`) oraz zanikaniem na końcach. Brak `animation`, `transition` ani JS/canvasa — fala przesuwa się wyłącznie z istniejącym parallaxem `.how-backdrop`.
- **FR-004 (Dostępność i brak regresji)**:
  - Reguła `.section-how .how-backdrop` zachowuje bez zmian `inset: calc(-1 * var(--space-128))` oraz `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0)`.
  - Zachowane `aria-hidden="true"` na `.how-backdrop` oraz ukrycie w `@media (forced-colors: active)`.
  - Brak wpływu na `prefers-reduced-motion`, brak poziomego scrolla (`overflow: clip` na `.section-how`), zachowany kontrast WCAG dla nagłówka, steppera, kart i listy etapów.

## Scenariusze QA (weryfikacja automatyczna i wizualna)
1. **Automatyczny kontrakt CSS (`tests/how-it-works.test.tsx`)**: Weryfikacja istnienia reguł `.section-how .how-backdrop::before` i `::after`, użycia `var(--hero-dots)` / `var(--hero-dots-size)`, masek `-webkit-mask-image` i `mask-image`, `pointer-events: none`, braku `animation` oraz nienaruszoności reguł `.section-how .how-backdrop` i `@media (forced-colors: active)`.
2. **Regresja testów**: `npm test` (w szczególności `tests/how-it-works.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/scroll-parallax.test.tsx`), `typecheck` i `build` przechodzą bez błędów.
3. **Checklist wizualna (etap UI Review)**: W obu motywach (dark/light) oraz na desktopie i mobile widać subtelną, skręconą S-kształtną falę z kropek za nagłówkiem i etapami `#how`, bez pogorszenia czytelności tekstu i bez poziomego scrolla.
