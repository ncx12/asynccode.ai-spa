Wdrożyłem rozwiązanie dla zadania „Light Mode + przełącznik motywu w topbarze (asyncode.ai spa)”:

### Co zostało naprawione i dodane

1. **Inicjalizacja motywu przed hydracją (Zero FOUC)** (`index.html`, `tests/project-setup.test.ts`)

   - Dodano synchroniczny skrypt IIFE w sekcji `<head>` pliku `index.html` (przed zamknięciem `</head>` i przed ładowaniem głównego modułu `/src/main.tsx`), który zapobiega migotaniu niepożądanego motywu podczas startu aplikacji (FOUC).

   - Skrypt bezpiecznie (w bloku `try/catch`) odczytuje zapisaną preferencję użytkownika z `localStorage.getItem('ui.theme')`, w razie jej braku sprawdza systemowe ustawienie `window.matchMedia('(prefers-color-scheme: dark)').matches` (z domyślnym fallbackiem do `'light'`), a następnie ustawia atrybut `data-theme` bezpośrednio na elemencie `document.documentElement`.

   - Rozszerzono testy w `tests/project-setup.test.ts` o weryfikację obecności i zawartości skryptu pre-hydration w `<head>` dokumentu `index.html`.
