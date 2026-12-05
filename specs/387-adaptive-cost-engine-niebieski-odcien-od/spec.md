# Feature Spec (Lite): Adaptive Cost Engine — niebieski odcień odblasków w tle sekcji

**Branch**: `387-adaptive-cost-engine-niebieski-odcien-od`
**Complexity**: LOW
**UI Scope**: YES
**Powiązane**: FR #65 (odblaski z ciemnymi kropkami, spec `382-adaptive-cost-engine-odblaski-z-ciemnymi`)

## Problem

Tło sekcji `#cost-control` („One complexity slider sizes the process, the models, and the spend.”) ma dwie plamy odblasku
(`.section-cost-engine .cost-backdrop-motion` w `src/styles/sections-flow.css`). Ich rdzeń bierze kolor z tokenu
`--cost-glare-tint` (`src/styles/tokens.css`), który dziś jest neutralny: biały `rgba(255, 255, 255, 0.16)` w motywie ciemnym
i szary slate `rgba(148, 163, 184, 0.22)` w jasnym. Odblask ma być niebieski, w kolorze marki strony.

## Wymagania funkcjonalne

- **FR-001**: `--cost-glare-tint` w obu motywach wyprowadzony z `--color-accent-brand` (`color-mix(in srgb, var(--color-accent-brand) N%, transparent)`),
  z osobnym udziałem procentowym dla motywu ciemnego (`:root`) i jasnego (`:root[data-theme='light']`).
- **FR-002**: Obie plamy (A i B) mają ten sam gradient: `--cost-glare-tint` → `--color-accent-brand-soft` (26%) → `transparent` (70%).
  Plama A dostaje brakujący przystanek `--color-accent-brand-soft`, więc obie łagodnie przechodzą w przezroczystość.
- **FR-003**: Siła efektu zostaje mniej więcej taka jak dziś: `--cost-glare-opacity` bez zmian (0.7 dla ciemnego, 0.5 dla jasnego),
  a udział koloru marki w tincie podobny do dzisiejszej alfy (ciemny ~18%, jasny ~14%).

## Niezmienniki biznesowe (bez zmian)

- `--cost-glare-dot`, kropki `::before`/`::after` (opacity 0.45, siatka 12px), maski `--cost-dot-mask`.
- Pozycje plam `--cost-glare-a/b`, elipsy, `--cost-backdrop-mask`, parallax (`COST_GLARE_SCROLL_PARALLAX_PX`, `useScrollParallax`).
- Reguła `@media (width < 768px)` (pozycje mobilne + opacity × 0.75), `prefers-reduced-motion`, `forced-colors: active` → `display: none`.
- Żadnych zmian w TSX (`src/components/AdaptiveCostEngine.tsx`) ani w tokenach marki `--color-accent-brand*`.

## Edge cases

- Przeglądarki bez `color-mix()`: deklaracja jest nieprawidłowa, więc gradient użyje `transparent` zamiast tinta. Plama B nadal
  pokazuje niebieski przez `--color-accent-brand-soft`, a A po FR-002 też. Akceptowalne, bo `color-mix` jest już używany w `src/styles/sections.css`.
- Motyw jasny: niebieski tint nie może przyciemnić tła pod tekstem. Przy alfie ≤ 0.14 i opacity 0.5 efektywne krycie wynosi ≤ 7%, więc kontrast tekstu się nie pogarsza.
- Motyw ciemny: niebieski rdzeń ma mniejszą luminancję niż dzisiejsza biel, więc czarne kropki `rgba(0,0,0,0.85)` pozostają czytelne.

## Scenariusze QA (ręczny audyt dla człowieka / etap visual_ui_review)

1. Motyw ciemny, desktop: obie plamy w `#cost-control` są wyraźnie niebieskie (odcień `#8ea2ff`), bez białej/szarej poświaty, a czarne kropki widać w rdzeniu plam.
2. Motyw jasny, desktop: obie plamy są delikatnie niebieskie (odcień `#2f5bff`), bez szarości. Kropki slate są czytelne, a tekst nagłówka i karta suwaka mają kontrast jak przed zmianą.
3. Przełączenie motywu (`ThemeToggle`) natychmiast zmienia odcień odblasku. Przewijanie zachowuje parallax.
4. Mobile (< 768px): pozycje plam i przygaszenie bez zmian, tylko kolor jest niebieski.
5. `forced-colors: active`: tło jest ukryte jak dotąd.
