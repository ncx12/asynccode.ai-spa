# plan.md — Light Mode + przełącznik motywu w topbarze

**Feature branch:** `254-light-mode-przelacznik-motywu-w-topbarze`

---

## 1. Architektura rozwiązania

### 1.1 Podejście: data-theme na `<html>` + CSS Custom Properties

Cały mechanizm motywu oparty jest na **atrybucie `data-theme`** na elemencie `<html>`. Żaden komponent React nie zarządza globalnym stanem motywu — jest to wyłącznie CSS + DOM attribute, co daje:
- Zerowe re-rendery Reacta przy przełączaniu motywu.
- Natychmiastowe przełączenie (synchroniczna mutacja DOM).
- Kompatybilność z SSR/hydration bez dodatkowych warstw kontekstu.

```
index.html <head>
  └─ inline <script> (pre-hydration)
       ├─ localStorage.getItem('ui.theme')
       ├─ window.matchMedia('prefers-color-scheme: dark')
       └─ document.documentElement.setAttribute('data-theme', theme)

tokens.css
  ├─ :root { …dark defaults… }              ← ISTNIEJĄCY blok (bez zmian)
  └─ :root[data-theme='light'] { …overrides… }  ← NOWY blok

globals.css
  ├─ html[data-theme='dark']  { color-scheme: dark; }   ← NOWA reguła
  └─ html[data-theme='light'] { color-scheme: light; }  ← NOWA reguła

ThemeToggle.tsx
  ├─ useState: odczyt data-theme z <html> przy init
  ├─ onClick: toggleuje stan + setAttribute + localStorage.setItem
  └─ render: <button> + ikona SVG (Sun gdy dark, Moon gdy light)

App.tsx
  └─ <div className="topbar-actions">
       ├─ <ThemeToggle />   ← NOWY (pierwszy child)
       ├─ <a topbar-login>
       └─ <a topbar-cta>

sections.css
  └─ .theme-toggle { …32×32 button styles… }  ← NOWE reguły
```

### 1.2 Reużyte moduły (bez zmian implementacyjnych)

| Moduł | Rola w funkcji | Zmiana |
|---|---|---|
| `src/components/HeroDotField.tsx` / fn `readCssTokens()` | Automatycznie odbiera nowe wartości `--hero-dot-field-color` i `--hero-dot-field-alpha` z light-mode tokens | ❌ Bez zmian |
| `src/lib/heroDotSimulation.ts` | Silnik animacji kropek — niezależny od motywu | ❌ Bez zmian |
| `src/hooks/useHeroTilt.ts` | Parallax tilt — niezależny od motywu | ❌ Bez zmian |
| Wszystkie inne komponenty TSX | Korzystają z `var(--color-*)` — motyw działa przez CSS token override | ❌ Bez zmian |

### 1.3 Blast radius — pliki o wysokim `importedByCount`

| Plik | importedByCount | Wpływ zmiany |
|---|---|---|
| `src/App.tsx` | 2 (main.tsx + testy) | Minimalna zmiana: 1 import + 1 JSX element w topbar-actions |
| `src/styles/tokens.css` | (ładowany globalnie) | Addytywna zmiana — dodanie bloku, brak modyfikacji istniejących reguł |
| `src/styles/globals.css` | (ładowany globalnie) | Modyfikacja jednej reguły `html` + dodanie 2 nowych selektorów |
| `src/styles/sections.css` | (ładowany globalnie) | Addytywna zmiana — nowe reguły `.theme-toggle` |

**Test regresji:** Istniejący `tests/landing-page-ui.test.tsx` weryfikuje DOM strukturę `.topbar-actions`. Test sprawdza `topbarActionLabels` = `['Log in', 'Book a live demo']` via `querySelectorAll('.topbar-actions a')`. Dodanie `<ThemeToggle />` (który jest `<button>`, nie `<a>`) **nie zerwie** tego testu — selektor `a` pomija element button.

---

## 2. Szczegółowy plan implementacji

### Krok 1 — `index.html`: Pre-hydration script (US1)

Wstawić bezpośrednio w `<head>`, **przed** `<link rel="canonical">` lub jakimkolwiek `<link rel="stylesheet">` (w tym projekcie Vite — przed `<script type="module" src="/src/main.tsx">`):

```html
<script>
  (function(){
    try {
      var saved = localStorage.getItem('ui.theme');
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      var theme = saved || (prefersDark ? 'dark' : 'light');
      document.documentElement.setAttribute('data-theme', theme);
    } catch(e) { /* noop */ }
  })();
</script>
```

**Uwaga:** W projekcie Vite `<head>` nie ma żadnych `<link rel="stylesheet">` — CSS jest wstrzykiwany przez JS bundle. Skrypt pre-hydration musi być przed `<script type="module">`, co jest już spełnione przez umieszczenie w `<head>`.

---

### Krok 2 — `src/styles/globals.css`: Per-theme `color-scheme` (US3)

**Usunąć** z bloku `html { … }` linię:
```css
color-scheme: dark;
```

**Dodać** (w tym samym pliku, zaraz po bloku `html { … }`):
```css
html[data-theme='dark']  { color-scheme: dark; }
html[data-theme='light'] { color-scheme: light; }
```

Pozostałe właściwości w `html { … }` (`scroll-behavior`, `background-color`, `overflow-x`) zostają bez zmian.

---

### Krok 3 — `src/styles/tokens.css`: Light-mode token overrides (US2)

Dołączyć na końcu pliku nowy blok (po istniejącym `:root { … }`):

```css
:root[data-theme='light'] {
  /* Tła */
  --color-bg:            #ffffff;
  --color-bg-soft:       #f8fafc;
  --color-bg-card:       #ffffff;
  --color-bg-card-hover: #f1f5f9;
  --color-bg-topbar:     rgba(255, 255, 255, 0.88);

  /* Tekst */
  --color-fg:         #0f172a;
  --color-fg-muted:   #334155;
  --color-fg-subtle:  rgba(51, 65, 85, 0.78);
  --color-fg-inverse: #ffffff;

  /* Obramowania */
  --color-border:       #e5e7eb;
  --color-border-hover: #cbd5e1;

  /* Hero */
  --hero-bg:       #ffffff;
  --hero-bg-start: rgba(47, 91, 255, 0.14);
  --hero-bg-end:   rgba(91, 123, 255, 0.08);
  --hero-dots: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='1.25' fill='black' fill-opacity='0.12'/%3E%3C/svg%3E");

  /* HeroDotField canvas tokens (czytane przez readCssTokens()) */
  --hero-dot-field-color: #000;
  --hero-dot-field-alpha: 0.14;
}
```

**Ważne:** `--logo-shadow`, `--logo-shadow-scrolled`, `--shadow-card*`, `--brand-primary`, `--font-stack`, spacing, radii — **nie nadpisywane** (dziedziczą z `:root`).

---

### Krok 4 — `src/components/ThemeToggle.tsx`: Nowy komponent (US4)

Nowy plik. Ikony jako minimalne SVG inline (bez zewnętrznych zależności). Logika:

```tsx
import { useState } from 'react';

type Theme = 'dark' | 'light';

function getInitialTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
  }
  return 'light'; // safe fallback
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  function handleClick() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('ui.theme', next);
    } catch (_) { /* noop */ }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Toggle theme"
      aria-pressed={theme === 'light'}
      onClick={handleClick}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5"/>
      <line x1="8" y1="1" x2="8" y2="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="8" y1="13" x2="8" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="1" y1="8" x2="3" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="13" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="3.05" y1="3.05" x2="4.46" y2="4.46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="11.54" y1="11.54" x2="12.95" y2="12.95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="12.95" y1="3.05" x2="11.54" y2="4.46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="4.46" y1="11.54" x2="3.05" y2="12.95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13.5 10A6 6 0 0 1 6 2.5a.5.5 0 0 0-.6-.6A6.5 6.5 0 1 0 14.1 10.6a.5.5 0 0 0-.6-.6Z"
        fill="currentColor"
      />
    </svg>
  );
}
```

**Decyzje projektowe:**
- `useState(getInitialTheme)` — lazy initializer, wywołany raz, synchronizuje stan Reacta z atrybutem DOM ustawionym przez pre-hydration script.
- `localStorage.setItem` wewnątrz `try/catch` — ochrona przed private browsing lub blokadą.
- Brak `useEffect` przy inicjalizacji — atrybut już jest na `<html>` przed mount.

---

### Krok 5 — `src/styles/sections.css`: Styl `.theme-toggle` (US5)

Dodać nowe reguły CSS w sekcji topbar, bezpośrednio po istniejącym bloku `.topbar-login:hover { … }` (około linii 335 w obecnym pliku):

```css
/* ── Theme toggle button ──────────────────────────────────────────────── */
.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg-card);
  color: var(--color-fg);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--transition-fast), border-color var(--transition-fast),
    color var(--transition-fast);
}

.theme-toggle:hover {
  background: var(--color-bg-card-hover);
  border-color: var(--color-border-hover);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}
```

---

### Krok 6 — `src/App.tsx`: Montaż `<ThemeToggle />` (US6)

**Import** (dodać po ostatnim istniejącym imporcie komponentu):
```tsx
import ThemeToggle from './components/ThemeToggle';
```

**JSX** — zmienić blok `.topbar-actions`:
```tsx
<div className="topbar-actions">
  <ThemeToggle />
  <a href="https://panel.asyncode.ai" className="topbar-login">
    Log in
  </a>
  <a href="#contact" className="topbar-cta" onClick={() => setIsMobileNavOpen(false)}>
    Book a live demo
  </a>
</div>
```

---

## 3. Wpływ na istniejące testy

### `tests/landing-page-ui.test.tsx`

| Test | Wpływ | Akcja |
|---|---|---|
| `topbarActionLabels` = `['Log in', 'Book a live demo']` | ✅ **Brak** — test używa `querySelectorAll('.topbar-actions a')`, `<button>` jest pomijany | Bez zmian |
| Walidacja DOM struktury topbaru | ✅ **Brak** — test nie sprawdza liczby buttonów w topbar-actions | Bez zmian |
| Duplicate IDs check | ✅ **Brak** — `ThemeToggle` nie dodaje elementów z `id` | Bez zmian |
| `querySelectorAll('[style]')` = 0 | ✅ **Brak** — `ThemeToggle` nie używa atrybutu style | Bez zmian |

### `tests/hero-dot-field.test.tsx`

Funkcja `readCssTokens()` jest testowana z zamockowanym `getComputedStyle`. Nowe tokeny light-mode są nadpisywane przez CSS, a nie przez JS — testy nie są dotknięte.

### `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-simulation.test.ts`, `tests/project-setup.test.ts`

Bez wpływu — zmiany nie dotykają żadnego z testowanych modułów.

---

## 4. Kolejność implementacji (dependency order)

```
T001 (tokens.css + globals.css)   ← fundament tokenów, niezależny
T002 (index.html)                  ← niezależny, może iść równolegle z T001
T003 (ThemeToggle.tsx + sections.css + App.tsx)  ← wymaga T001 gotowego (tokeny)
T004 (weryfikacja dymna)           ← wymaga T001 + T002 + T003
```

T001 i T002 mogą być realizowane równolegle (`[P]`).
