# Implementation Plan: Hero: animowana siatka kropek nad gradientem

**Branch**: `250-hero-animowana-siatka-kropek-nad-gradien` | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

## Summary

Trzy tokeny, jeden pseudo-element `::after`, jedne keyframes i reguła reduced motion. Do tego aktualizacja testów i briefu.

## Technical Context

- React 18.3 + Vite 5, zwykły CSS (`src/styles/tokens.css`, `sections.css`); testy Vitest 2 + jsdom.
- Brak nowych zależności. W worktree nie ma `node_modules`: najpierw `npm ci`.

## Constitution Check

- **SRP**: wartości w tokenach, prezentacja w `sections.css`.
- **DRY**: reużycie `.section-hero.has-gradient` (`position: relative`, `isolation: isolate`, `overflow: hidden` już są). Dwie linie maski są powtórzone w `::after`, bo istniejący test wymaga ich dosłownie w bloku `::before`.
- **Weryfikacja**: rozszerzenie istniejącego testu.

Wynik: pass.

## Design

### `src/styles/tokens.css` (obok `--hero-noise`)

```css
--hero-dots: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='1.25' fill='white' fill-opacity='0.2'/%3E%3C/svg%3E");
--hero-dots-size: 24px;
--hero-dots-speed: 28s;
```

- `fill='white'` zamiast hex: omija strażnika palety i problem `#` w data-URL.
- `--hero-dots-size` to pojedyncza długość (kafel kwadratowy), bo keyframes używają jej dla obu osi.

### `src/styles/sections.css` (bezpośrednio po regule `::before`)

```css
.section-hero.has-gradient::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: var(--hero-dots);
  background-size: var(--hero-dots-size);
  background-repeat: repeat;
  mix-blend-mode: screen;
  opacity: 0.6;
  animation: heroDotsDrift var(--hero-dots-speed) linear infinite;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);
  mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);
}

@keyframes heroDotsDrift {
  from {
    background-position: 0 0;
  }

  to {
    background-position: calc(var(--hero-dots-size) * 4) calc(var(--hero-dots-size) * 4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .section-hero.has-gradient::after {
    animation: none;
    opacity: 0.4;
  }
}
```

Reguła reduced motion musi stać **po** regule bazowej (ta sama specyficzność).

### Decyzje

- **Warstwy**: oba pseudo-elementy mają `z-index: -1`; `::after` jest później w kolejności drzewa, więc leży nad `::before` i pod treścią. `isolation: isolate` ogranicza blend do hero.
- **Pętla**: przesunięcie o 4 kafle (96px w każdej osi na 28 s, ok. 3.4px/s) jest bezszwowe. Jeden kafel dawałby poniżej 1px/s i widoczne skoki co sekundę.
- **Reduced motion**: globalna reguła w `globals.css` tylko skraca animacje do 0.01ms; jawne `animation: none` daje deterministycznie statyczny wzór. `globals.css` bez zmian.
- **`background-position` zamiast `transform`**: zgodne ze zgłoszeniem; maska zostaje nieruchoma i nie potrzeba powiększonej warstwy. Koszt to repaint hero w trakcie animacji (nie wpływa na layout ani CLS). Sprawdzić w DevTools na mobile; jeśli widać przycinanie, zgłosić zamiast zmieniać podejście po cichu.
- **LCP/CLS**: element absolutny, data-URL, brak nowych żądań i przesunięć.

### Kontrast (wyliczony)

Najjaśniejszy przypadek: `--hero-bg` + pełne `--hero-bg-end` + pełne `--hero-bg-start`, bez scrimu (szum pominięty), środek kropki o efektywnej alfie 0.2 × 0.6 = 0.12:

| Tekst | Bez kropek | Na kropce |
|---|---|---|
| `--color-fg` | 12.48 | 8.75 |
| `--color-fg-muted` | 9.84 | 6.90 |
| `--color-fg-subtle` (podpis) | 6.61 | 4.91 |

Wszystkie >= 4.5:1. Nie podnosić `fill-opacity` ponad 0.2 ani `opacity` ponad 0.6 bez ponownego przeliczenia. Przyciski i `.hero-arch-item` mają własne style; sprawdzić wizualnie `.cta-btn-secondary`, jeśli ma przezroczyste tło.

## Blast radius

| Zmiana | Dotknięte | Działanie |
|---|---|---|
| `sections.css` | blok „Hero gradient rules” w `tests/landing-page-ui.test.tsx` | Zakaz animacji dla reguły głównej i `::before` zostaje; dodać asercje `::after` |
| Strażnik gradientów w tym teście | selektor liczony razem z komentarzem przed regułą | Nie dodawać komentarza bezpośrednio przed `.section-hero.has-gradient::after` |
| Strażnik palety hex | `tokens.css`, `sections.css` | Tylko `white` i istniejący `#000000` |
| Tło „static / zero animation” | `docs/landing-page-brief.md` (linie ok. 33, 54, 253) | Zaktualizować opis |
| `Hero.tsx`, `App.tsx`, `globals.css` | brak | Bez zmian |

## Weryfikacja

`npm test`, `npm run typecheck`, `npm run build`, następnie podgląd 375px i 1440px, z emulacją reduced motion, oraz Lighthouse przed i po (LCP, CLS).
