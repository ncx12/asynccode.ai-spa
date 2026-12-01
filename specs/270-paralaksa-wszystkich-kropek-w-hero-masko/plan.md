# Plan (delta)

## Hero — tylko CSS (`src/styles/sections.css`)
`HeroDotField.tsx` bez zmian: wszystkie kropki canvasu mają już wspólny offset, a overscan siatki go pokrywa.
- `.section-hero .hero-dot-field` (`mask-image` i `-webkit-mask-image`):
  przed `transparent 0%, #000000 96px`; po: ta sama maska co `.section-hero.has-gradient::after`
  (`..., #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%`).
- Nowa reguła `.section-hero[data-dot-field='active'] .hero-section-blend::after { display: none; }`.
  Gradient `.hero-section-blend` i bazowa reguła `::after` (fallback) zostają.
- `.section-shift::before` (obie maski): po `linear-gradient(180deg, transparent 0%, #000000 50%, transparent 100%)`.

## Sekcja 3
- `src/lib/parallax.ts`: `export const AUDIT_GRID_PARALLAX_MAX_OFFSET_PX = 16;`
- `src/hooks/usePointerParallax.ts`: trzeci parametr `maxOffsetPx: number = PARALLAX_MAX_OFFSET_PX`,
  użyty w obu ścieżkach (wskaźnik i orientacja) i dodany do zależności efektu.
- `src/components/USP.tsx`: `sectionRef` na `<section>`, `gridRef` na nowy pierwszy element
  `<div className="audit-grid-backdrop" aria-hidden="true" />`;
  `usePointerParallax(sectionRef, gridRef, AUDIT_GRID_PARALLAX_MAX_OFFSET_PX)`.
- `src/styles/sections.css`: style z `.section-audit::before` przenieść do `.section-audit .audit-grid-backdrop`
  (selektor musi zaczynać się od `.section-audit`: test gradientów), usuwając `content`. Zmienić `inset: 0`
  na `inset: calc(-1 * var(--space-32))` (32 px = jeden kafel, więc faza kratki w pionie bez zmian) i dodać
  `transform: translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0);`. `::after` (glow) bez zmian.

Osobny element zamiast `::before`: hook potrzebuje refa, a zmienne zapisywane na sekcji
przeliczałyby style całej treści w każdej klatce.

## Ryzyka i regresje
- `usePointerParallax` ma konsumenta `TheShift`; domyślny parametr zachowuje zachowanie.
- `tests/hero-dot-field.test.tsx` przypina starą maskę canvasu: zaktualizować asercję.
- Bez `will-change` (test dopuszcza je tylko w `HERO_TILT_MEDIA_QUERY`).
- Weryfikacja: `npm test`, `npm run typecheck`, `npm run build`.
