- [X] T001 [US1] [C:5] **Domyślny dark + inicjalizacja przed renderem**: 
  - Dodaj plik src/lib/themeBoot.ts z samowykonywaną funkcją, która:
    - Czyta localStorage['ui.theme'] w try/catch; gdy 'dark'|'light' → używa tej wartości; w przeciwnym razie fallback 'dark'.
    - Ustawia document.documentElement.setAttribute('data-theme', value) jeśli document dostępny.
  - W pliku src/App.tsx dodaj import na samej górze: `import './lib/themeBoot';` (musi wykonać się zanim React wyrenderuje UI; ważne także dla testów importujących App bez main.tsx).
  - Zmień src/components/ThemeToggle.tsx → getInitialTheme(): najpierw spróbuj odczytać localStorage['ui.theme'] w try/catch; jeśli brak, sprawdź html[data-theme]; jeśli nadal brak, zwróć 'dark'.
  - Bez zmian w handleClick (zachowujemy zapis pod 'ui.theme').
  - Uruchom typecheck i build.

- [ ] T002 [US1] [C:3] **Test: domyślny motyw i respektowanie preferencji**:
  - Dodaj tests/theme-default.test.tsx z dwoma scenariuszami:
    1) Brak localStorage['ui.theme'] → po wyrenderowaniu <App /> html posiada data-theme='dark'.
    2) localStorage['ui.theme']='light' → po wyrenderowaniu <App /> html posiada data-theme='light'.
  - Sprzątaj po teście: unmount root, document.documentElement.removeAttribute('data-theme'), localStorage.clear(), vi.restoreAllMocks().
