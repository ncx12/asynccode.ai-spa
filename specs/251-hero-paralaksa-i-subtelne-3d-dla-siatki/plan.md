# Implementation Plan: Hero: paralaksa i subtelne 3D

**Branch**: `251-hero-paralaksa-i-subtelne-3d-dla-siatki` | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

## Summary

Jeden token, dwa bloki media query w `sections.css`, jeden hook `useHeroTilt` i dwa refy w `Hero.tsx`.

## Technical Context

- React 18.3 (StrictMode) + Vite 5, zwykły CSS; Vitest 2 + jsdom.
- Brak nowych zależności. W worktree nie ma `node_modules`: najpierw `npm ci`.

## Constitution Check

- **Reuse**: istniejące `::after`, `heroDotsDrift`, `.hero-board-frame/img`, `--transition-mid` jako wzorzec easingu; guard API przeglądarki jak w `src/App.tsx`.
- **SRP**: logika wejścia w `src/hooks/useHeroTilt.ts`, wygląd w CSS, `Hero.tsx` tylko spina refy.
- **KISS**: wygładzanie i powrót robi CSS `transition`, bez pętli interpolacji w JS.

Wynik: pass.

## Design

### Pułapka: `section-fade` wyłącza `background-attachment: fixed`

Sekcja hero ma klasę `section-fade`. `App.tsx` dodaje jej `will-animate is-visible`, co daje `transform: translateY(0)`. Każdy `transform` inny niż `none` na elemencie nadrzędnym `::after` sprawia, że `fixed` zachowuje się jak `scroll`. Bez poprawki paralaksa nie zadziała, mimo że CSS i testy tekstowe będą wyglądać poprawnie. Rozwiązanie: nadpisać `transform: none` tylko dla hero i tylko na desktopie. `App.tsx` i reguły `.section-fade` zostają bez zmian.

### `src/styles/tokens.css`

```css
--hero-dots-speed-parallax: 56s;
```

`--hero-dots-speed` zostaje (test wymaga 25–30 s). 96px / 56 s to ok. 1.7px/s.

### `src/styles/sections.css`: paralaksa (po bloku reduced motion dla `::after`)

```css
@media (min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .section-hero.has-gradient::after {
    background-attachment: fixed;
    animation-duration: var(--hero-dots-speed-parallax);
  }

  .section-hero.section-fade.will-animate.is-visible {
    transform: none;
  }
}
```

- Blok musi stać po regule bazowej `::after`. Testy regex biorą pierwsze dopasowanie selektora, więc nie może stać przed nią.
- Istniejącego bloku reduced motion nie ruszać (`animation: none; opacity: 0.4`). `no-preference` sam wyklucza paralaksę.

### `src/styles/sections.css`: tilt (po `.hero-board-img`)

```css
@media (min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .hero-board-frame {
    perspective: 1000px;
  }

  .hero-board-img {
    transform: rotateX(var(--hero-tilt-x, 0deg)) rotateY(var(--hero-tilt-y, 0deg)) translateZ(0);
    transition: transform 240ms ease-out;
    will-change: transform;
  }
}
```

### `src/hooks/useHeroTilt.ts` (nowy)

```ts
export const HERO_TILT_MEDIA_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
export const HERO_TILT_MAX_DEG = 3;
export function useHeroTilt(areaRef: RefObject<HTMLElement>, targetRef: RefObject<HTMLElement>): void;
```

Jeden `useEffect`:

1. Wyjście, gdy brak refów, `window.matchMedia` lub `IntersectionObserver`.
2. `matchMedia(HERO_TILT_MEDIA_QUERY)` + nasłuch `change`: dopasowanie tworzy observer sekcji, brak dopasowania go rozłącza i odpina wszystko.
3. Observer: `isIntersecting` dodaje `mousemove` (passive) i `mouseleave` na sekcji; w przeciwnym razie `detach()`.
4. `mousemove`: zapamiętać `clientX/Y`; zaplanować `requestAnimationFrame` tylko, gdy żadna klatka nie czeka.
5. W klatce: `rect = area.getBoundingClientRect()`; pominąć przy zerowym wymiarze; `nx`, `ny` w zakresie [-1, 1] (clamp); ustawić na obrazie `--hero-tilt-y = nx * 3deg`, `--hero-tilt-x = -ny * 3deg`.
6. `reset()` (mouseleave, detach, cleanup): anulować klatkę, `removeProperty` obu zmiennych. CSS animuje powrót.
7. Cleanup effectu: usunąć nasłuch `change`, rozłączyć observer, odpiąć zdarzenia, `reset()`. Musi być idempotentny (StrictMode).

Bez `useState`: ruch myszy nie może powodować re-renderów. Ma to też znaczenie dla klas dodawanych sekcji przez `App.tsx`.

### `src/components/Hero.tsx`

`useRef<HTMLElement>(null)` na `<section>`, `useRef<HTMLImageElement>(null)` na `.hero-board-img`, wywołanie `useHeroTilt`. Bez nowych elementów, atrybutów `data-*` i zmian treści; eksport `HERO_ARCHITECTURE_ITEMS` zostaje.

## Decyzje i ryzyka

- **Obraz, nie ramka**: zgodnie ze zgłoszeniem. Przy ±3° przy krawędziach ramki może pojawić się kilka px tła `--color-bg-card` lub przycięcie obrazu. Sprawdzić wizualnie; jeśli wygląda to jak błąd, zgłosić (alternatywy: obrót ramki z perspektywą na `.hero-visual`, lub lekki `scale`), nie zmieniać po cichu.
- **`fixed` + `mask-image`/blend**: zachowanie zależy od silnika. Zweryfikować w prawdziwej przeglądarce (Chrome, Firefox, w miarę możliwości Safari). Jeśli paralaksa nie działa, zgłosić; nie zastępować jej scroll-listenerem (wbrew FR-004).
- **Wydajność**: `fixed` wymusza repaint przy scrollu (hero i tak odrysowuje się przez dryf). Zmierzyć w DevTools Performance.
- **LCP/CLS**: tylko `transform` i tło, bez zmian layoutu i ładowania obrazu.
- **Safari**: sprawdzić, czy zaokrąglone rogi ramki nadal przycinają obrócony obraz oraz czy obraz nie traci ostrości.
- **Kontrast**: krycie i blend bez zmian, więc wyliczenia z #250 obowiązują.

## Blast radius

| Zmiana | Dotknięte | Działanie |
|---|---|---|
| `sections.css` | strażniki w `tests/landing-page-ui.test.tsx` (pierwsze dopasowanie selektorów, palety hex, gradienty) | Nowe bloki po regułach bazowych, bez hexów i gradientów |
| `Hero.tsx` (jedyny konsument: `App.tsx`; testy importują stałą) | test „zero inline style”, test mockujący `matchMedia` | Hook nic nie ustawia bez ruchu myszy; mock nie dopasowuje zapytania tilt |
| Hook | jsdom nie ma `matchMedia` | Guard z FR-008 |
| Opis hero | `docs/landing-page-brief.md` (linie ok. 33, 54, 69, 253) | Zaktualizować |
| `App.tsx`, `globals.css` | brak | Bez zmian |

## Weryfikacja

`npm test`, `npm run typecheck`, `npm run build`; następnie podgląd w przeglądarce według T007.
