Wdrożyłem rozwiązanie dla zadania „Light Mode + przełącznik motywu w topbarze (asyncode.ai spa)”:

### Co zostało naprawione i dodane

1. **System tokenów CSS i sterowanie color-scheme per motyw** (`src/styles/tokens.css`, `src/styles/globals.css`, `tests/landing-page-ui.test.tsx`)

   - Dodano blok `:root[data-theme='light']` w `src/styles/tokens.css` z pełnym zestawem tokenów motywu jasnego (tła `--color-bg*`, kolory tekstów `--color-fg*` zgodne z WCAG AA/AAA, obramowania `--color-border*` oraz zmienne sekcji Hero i kanwy `HeroDotField`: `--hero-bg*`, `--hero-dots` z czarnymi kropkami SVG `fill="black" fill-opacity="0.12"`, `--hero-dot-field-color: #000`, `--hero-dot-field-alpha: 0.14`) bez duplikowania pozostałych zmiennych z `:root`.

   - W `src/styles/globals.css` usunięto sztywne ustawienie `color-scheme: dark;` z głównej reguły `html` i dodano selektory `html[data-theme='dark'] { color-scheme: dark; }` oraz `html[data-theme='light'] { color-scheme: light; }`, zachowując pozostałe reguły bazowe bez zmian.

   - Rozszerzono dozwoloną paletę tokenów w teście regresji `tests/landing-page-ui.test.tsx` (`tokensHexPalette`) o kolory motywu jasnego zdefiniowane w `src/styles/tokens.css`.

2. **Inicjalizacja motywu przed hydracją (Zero FOUC)** (`index.html`, `tests/project-setup.test.ts`)

   - Dodano synchroniczny skrypt IIFE w sekcji `<head>` pliku `index.html` (przed zamknięciem `</head>` i przed ładowaniem głównego modułu `/src/main.tsx`), który zapobiega migotaniu niepożądanego motywu podczas startu aplikacji (FOUC).

   - Skrypt bezpiecznie (w bloku `try/catch`) odczytuje zapisaną preferencję użytkownika z `localStorage.getItem('ui.theme')`, w razie jej braku sprawdza systemowe ustawienie `window.matchMedia('(prefers-color-scheme: dark)').matches` (z domyślnym fallbackiem do `'light'`), a następnie ustawia atrybut `data-theme` bezpośrednio na elemencie `document.documentElement`.

   - Rozszerzono testy w `tests/project-setup.test.ts` o weryfikację obecności i zawartości skryptu pre-hydration w `<head>` dokumentu `index.html`.
