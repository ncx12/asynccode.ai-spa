# Plan (Delta)

Zmiany w produkcji (3 pliki + 1 nowy test):
- src/components/ThemeToggle.tsx
  Before: getInitialTheme() ignoruje localStorage i defaultuje do 'light'.
  After: getInitialTheme() czyta localStorage['ui.theme'] ('dark'|'light'), w przeciwnym razie zwraca 'dark' (fallback). Brak dodatkowych efektów — handleClick już aktualizuje atrybut i localStorage.

- src/lib/themeBoot.ts (NOWY)
  Side‑effect moduł uruchamiany przy imporcie: ustawia html[data-theme] na wartość z localStorage lub 'dark' (fallback). Bez wyjątków przy braku localStorage.

- src/App.tsx
  Before: brak inicjalizacji motywu przed renderem.
  After: import './lib/themeBoot' na górze pliku, aby atrybut data-theme został ustawiony zanim React wyrenderuje UI (działa też w testach, które importują App bez main.tsx).

- tests/theme-default.test.tsx (NOWY)
  Scenariusze: (1) brak localStorage → html[data-theme='dark']; (2) localStorage['ui.theme']='light' → html[data-theme='light'] po renderze App.

Kontrakt / skutki uboczne:
- Nie zmieniamy API ThemeToggle ani UI.
- Zachowujemy dotychczasowy klucz localStorage: 'ui.theme'.
- Ignorujemy prefers-color-scheme — domyślnie zawsze dark bez lokalnej preferencji.
