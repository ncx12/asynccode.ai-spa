Wdrożyłem rozwiązanie dla zadania „Light Mode + przełącznik motywu w topbarze (asyncode.ai spa)”:

### Co zostało naprawione i dodane

1. **System tokenów CSS i sterowanie color-scheme per motyw** (`src/styles/tokens.css`, `src/styles/globals.css`, `tests/landing-page-ui.test.tsx`)

   - Dodano blok `:root[data-theme='light']` w `src/styles/tokens.css` z pełnym zestawem tokenów motywu jasnego (tła `--color-bg*`, kolory tekstów `--color-fg*` zgodne z WCAG AA/AAA, obramowania `--color-border*` oraz zmienne sekcji Hero i kanwy `HeroDotField`: `--hero-bg*`, `--hero-dots` z czarnymi kropkami SVG `fill="black" fill-opacity="0.12"`, `--hero-dot-field-color: #000`, `--hero-dot-field-alpha: 0.14`) bez duplikowania pozostałych zmiennych z `:root`.

   - W `src/styles/globals.css` usunięto sztywne ustawienie `color-scheme: dark;` z głównej reguły `html` i dodano selektory `html[data-theme='dark'] { color-scheme: dark; }` oraz `html[data-theme='light'] { color-scheme: light; }`, zachowując pozostałe reguły bazowe bez zmian.

   - Rozszerzono dozwoloną paletę tokenów w teście regresji `tests/landing-page-ui.test.tsx` (`tokensHexPalette`) o kolory motywu jasnego zdefiniowane w `src/styles/tokens.css`.
