Wdrożyłem rozwiązanie dla zadania „Light Mode + przełącznik motywu w topbarze (asyncode.ai spa)”:

### Co zostało naprawione i dodane

1. **System tokenów CSS i sterowanie color-scheme per motyw** (`src/styles/tokens.css`, `src/styles/globals.css`)

   - Dodano blok `:root[data-theme='light']` w `src/styles/tokens.css` z pełnym zestawem tokenów motywu jasnego (tła `--color-bg*`, kolory tekstów `--color-fg*` zgodne z WCAG AA/AAA, obramowania `--color-border*` oraz zmienne sekcji Hero i kanwy `HeroDotField`: `--hero-bg*`, `--hero-dots` z czarnymi kropkami SVG `fill='black' fill-opacity='0.12'`, `--hero-dot-field-color: #000`, `--hero-dot-field-alpha: 0.14`) bez duplikowania pozostałych zmiennych z `:root`.

   - W `src/styles/globals.css` usunięto sztywne ustawienie `color-scheme: dark;` z głównej reguły `html` i dodano selektory `html[data-theme='dark'] { color-scheme: dark; }` oraz `html[data-theme='light'] { color-scheme: light; }`, zachowując pozostałe reguły bazowe bez zmian.

2. **Inicjalizacja motywu przed hydracją (Zero FOUC)** (`index.html`)

   - Dodano synchroniczny skrypt IIFE w sekcji `<head>` pliku `index.html` (przed zamknięciem `</head>` i przed ładowaniem głównego modułu `/src/main.tsx`), który zapobiega migotaniu niepożądanego motywu podczas startu aplikacji (FOUC).

   - Skrypt bezpiecznie (w bloku `try/catch`) odczytuje zapisaną preferencję użytkownika z `localStorage.getItem('ui.theme')`, w razie jej braku sprawdza systemowe ustawienie `window.matchMedia('(prefers-color-scheme: dark)').matches` (z domyślnym fallbackiem do `'light'`), a następnie ustawia atrybut `data-theme` bezpośrednio na elemencie `document.documentElement`.

3. **Komponent przełącznika `ThemeToggle`, stylowanie i montaż w topbarze** (`src/components/ThemeToggle.tsx`, `src/styles/sections.css`, `src/App.tsx`)

   - Utworzono bezstanowy względem globalnego kontekstu komponent `src/components/ThemeToggle.tsx` z leniwą inicjalizacją `useState<'dark' | 'light'>(getInitialTheme)` odczytującą `data-theme` z `document.documentElement` (z bezpiecznym fallbackiem `'light'`), obsługą przełączania `dark`/`light` wraz z synchronicznym zapisem do `document.documentElement.setAttribute('data-theme', next)` i `localStorage.setItem('ui.theme', next)` w bloku `try/catch` oraz lokalnymi ikonami SVG 16×16 (`SunIcon` dla trybu ciemnego i `MoonIcon` dla trybu jasnego, `aria-hidden="true"`), dostępnymi przez `aria-label="Toggle theme"` i `aria-pressed={theme === 'light'}`.

   - Dodano w `src/styles/sections.css` (bezpośrednio po `.topbar-login:hover`) reguły `.theme-toggle`, `.theme-toggle:hover` oraz `.theme-toggle:focus-visible` o wymiarach `32px × 32px`, oparte wyłącznie na tokenach Design Systemu (`--color-border`, `--radius-sm`, `--color-bg-card`, `--color-fg`, `--color-bg-card-hover`, `--color-border-hover`, `--color-accent`, `--transition-fast`) bez żadnych zahardkodowanych wartości kolorów.

   - Zamontowano `<ThemeToggle />` w `src/App.tsx` jako pierwszy element wewnątrz `<div className="topbar-actions">`, przed linkami `Log in` oraz `Book a live demo`.

4. **Testy regresji i weryfikacja automatyczna** (`tests/landing-page-ui.test.tsx`, `tests/project-setup.test.ts`)

   - Rozszerzono dozwoloną paletę tokenów w `tests/landing-page-ui.test.tsx` o kolory motywu jasnego z `src/styles/tokens.css` oraz dodano test integracyjny weryfikujący kolejność elementów w `.topbar-actions`, atrybuty dostępności (`aria-label`, `aria-pressed`, `aria-hidden`), przełączanie `data-theme` i persystencję `localStorage` (w tym odporność na wyjątki `Storage`), inicjalizację z `html[data-theme]` oraz kontrakt CSS `.theme-toggle`.

   - Zweryfikowano obecność skryptu pre-hydration w `<head>` dokumentu `index.html` w `tests/project-setup.test.ts` oraz potwierdzono przejście pełnego zestawu `tsc --noEmit`, `vitest run` i `vite build`.
