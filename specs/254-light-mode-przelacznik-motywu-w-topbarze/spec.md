# spec.md — Light Mode + przełącznik motywu w topbarze

**Feature branch:** `254-light-mode-przelacznik-motywu-w-topbarze`  
**Powiązane pliki produkcyjne:** `index.html`, `src/styles/globals.css`, `src/styles/tokens.css`, `src/styles/sections.css`, `src/components/ThemeToggle.tsx`, `src/App.tsx`

---

## 1. Cel i uzasadnienie

Landing page asyncode.ai działa wyłącznie w ciemnym motywie. Funkcja wprowadza:

1. **Pełny motyw jasny (Light Mode)** — odrębny zestaw tokenów CSS dla trybu jasnego nadpisujący domyślny (ciemny) design systemu.
2. **Przełącznik Dark/Light w topbarze** — kompaktowy button Sun/Moon, dostępny (WCAG AA), persystujący wybór użytkownika przez `localStorage`.
3. **Zero FOUC** — skrypt pre-hydration w `<head>` ustawia `data-theme` na `<html>` przed wyrenderowaniem CSS.

---

## 2. User Stories

### US1 — Motyw jasny i pre-hydration (zero FOUC)
> Jako użytkownik landing page **chcę**, aby strona od razu renderowała się w preferowanym przeze mnie motywie (jasny/ciemny) **bez migotania** podczas ładowania, niezależnie od systemowych preferencji `prefers-color-scheme`.

**Kryteria akceptacji:**
- [ ] `index.html` zawiera inline `<script>` w `<head>` (przed pierwszym `<link>` lub `<script type="module">`) — odczytuje `localStorage.getItem('ui.theme')`, fallback do `prefers-color-scheme`, domyślnie `'light'` przy braku obydwu; ustawia `document.documentElement.setAttribute('data-theme', theme)`.
- [ ] Skrypt otoczony jest `try/catch` (odporny na SSR lub blokadę localStorage).
- [ ] Po odświeżeniu strony motyw jest odtwarzany bez FOUC (brak przebłysku białego tła w dark mode ani czarnego w light mode).
- [ ] Przy braku zapisu w `localStorage` i braku `prefers-color-scheme: dark` → motyw `'light'` (domyślnie jasny).
- [ ] Przy braku zapisu w `localStorage` i systemowym `prefers-color-scheme: dark` → motyw `'dark'`.

### US2 — Tokeny CSS motywu jasnego
> Jako deweloper **chcę** mieć kompletny, niezależny od media query zestaw tokenów CSS dla motywu jasnego, **aby** wszystkie komponenty strony (tło, tekst, karty, topbar, hero, pola dot-field) automatycznie przystosowywały się do `data-theme="light"` bez zmian w komponentach TSX.

**Kryteria akceptacji:**
- [ ] `src/styles/tokens.css` zawiera blok `:root[data-theme='light'] { … }` po istniejącym bloku `:root { … }`.
- [ ] Nadpisywane tokeny (wartości dla light mode):
  - `--color-bg: #ffffff`
  - `--color-bg-soft: #f8fafc`
  - `--color-bg-card: #ffffff`
  - `--color-bg-card-hover: #f1f5f9`
  - `--color-bg-topbar: rgba(255,255,255,0.88)`
  - `--color-fg: #0f172a`
  - `--color-fg-muted: #334155`
  - `--color-fg-subtle: rgba(51,65,85,0.78)`
  - `--color-fg-inverse: #ffffff`
  - `--color-border: #e5e7eb`
  - `--color-border-hover: #cbd5e1`
  - `--hero-bg: #ffffff`
  - `--hero-bg-start: rgba(47,91,255,0.14)`
  - `--hero-bg-end: rgba(91,123,255,0.08)`
  - `--hero-dots: data-URL SVG 24×24 z `fill="black" fill-opacity="0.12"``
  - `--hero-dot-field-color: #000`
  - `--hero-dot-field-alpha: 0.14`
- [ ] Tokeny nieuwzględnione w bloku light (np. `--brand-primary`, `--font-stack`, spacing, radii) dziedziczą wartości z `:root`.
- [ ] Kontrast `--color-fg` (#0f172a) na `--color-bg` (#ffffff) ≥ 15:1 → WCAG AAA ✓.
- [ ] Kontrast `--color-fg-muted` (#334155) na `--color-bg` (#ffffff) ≥ 7:1 → WCAG AA ✓.

### US3 — Sterowanie `color-scheme` per motyw w `globals.css`
> Jako przeglądarka **chcę** otrzymać wskazówkę `color-scheme` właściwą dla aktywnego motywu, **aby** natywne elementy UI (scrollbary, formularze, `<select>`) automatycznie dostosowały wygląd.

**Kryteria akceptacji:**
- [ ] Z `src/styles/globals.css` usunięta jest reguła `html { color-scheme: dark; }` (lub przeniesiony selector).
- [ ] Dodane są dwie reguły:
  ```css
  html[data-theme='dark']  { color-scheme: dark;  }
  html[data-theme='light'] { color-scheme: light; }
  ```
- [ ] Pozostałe reguły `html` (scroll-behavior, background-color, overflow-x) pozostają bez zmian.

### US4 — Komponent `ThemeToggle` (przełącznik w topbarze)
> Jako użytkownik **chcę** kliknąć ikonę Słońca/Księżyca w topbarze, **aby** przełączyć motyw jasny/ciemny, a mój wybór był zapamiętany po odświeżeniu strony.

**Kryteria akceptacji:**
- [ ] Nowy plik `src/components/ThemeToggle.tsx` eksportuje domyślnie komponent `ThemeToggle`.
- [ ] Komponent inicjalizuje stan motywu poprzez odczyt `document.documentElement.getAttribute('data-theme')` (zsynchronizowany z pre-hydration scriptem, nie duplikuje logiki inicjalizacji).
- [ ] Kliknięcie toggleuje motyw: `'dark'` ↔ `'light'`.
- [ ] Po kliknięciu: `document.documentElement.setAttribute('data-theme', newTheme)` ORAZ `localStorage.setItem('ui.theme', newTheme)`.
- [ ] Renderuje `<button>` z atrybutami:
  - `type="button"`
  - `aria-label="Toggle theme"`
  - `aria-pressed={theme === 'light'}` (pressed = jasny motyw aktywny)
  - `className="theme-toggle"` (do stylowania w `sections.css`)
- [ ] W trybie ciemnym wyświetla ikonę Słońca (SVG inline lub literał — sugestia: ikona `☀` / prosta ścieżka SVG 16×16).
- [ ] W trybie jasnym wyświetla ikonę Księżyca (SVG inline — sugestia: `☽` / prosta ścieżka SVG 16×16).
- [ ] Ikony SVG mają `aria-hidden="true"`.
- [ ] Komponent nie ma żadnych zewnętrznych zależności (brak dodatkowych bibliotek ikon).

### US5 — Styl przycisku `.theme-toggle` w `sections.css`
> Jako developer UI **chcę** mieć gotowy styl dla `.theme-toggle` korzystający z istniejących tokenów CSS, **aby** przycisk wizualnie wpasował się w topbar w obu motywach.

**Kryteria akceptacji:**
- [ ] Nowe reguły CSS dodane w `src/styles/sections.css` w bloku topbar (po istniejących regułach `.topbar-login`):
  ```css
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
    transition: background-color var(--transition-fast), border-color var(--transition-fast);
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
- [ ] Przycisk nie ma `min-height: 44px` (jest elementem pomocniczym — touch target zapewniony przez rozmiar 32×32px + padding kontekstowy topbaru).
- [ ] Styl nie zawiera żadnych hardkodowanych kolorów — wyłącznie tokeny CSS.

### US6 — Montaż `<ThemeToggle />` w `App.tsx`
> Jako użytkownik **chcę** widzieć przełącznik motywu w topbarze, **przed** przyciskami "Log in" i "Book a live demo".

**Kryteria akceptacji:**
- [ ] W `src/App.tsx` importowany jest `ThemeToggle` z `'./components/ThemeToggle'`.
- [ ] `<ThemeToggle />` jest pierwszym elementem wewnątrz `<div className="topbar-actions">`, przed `<a className="topbar-login">`.
- [ ] Kolejność w DOM `.topbar-actions`: `ThemeToggle` → `topbar-login` → `topbar-cta`.

---

## 3. Zakres zmian i pliki

| Plik | Typ zmiany | Opis |
|---|---|---|
| `index.html` | Modyfikacja | Dodanie inline `<script>` pre-hydration w `<head>` |
| `src/styles/globals.css` | Modyfikacja | Usunięcie stałego `color-scheme: dark`, dodanie per-theme selektorów |
| `src/styles/tokens.css` | Modyfikacja | Dodanie bloku `:root[data-theme='light'] { … }` |
| `src/components/ThemeToggle.tsx` | Nowy plik | Komponent przełącznika motywu |
| `src/styles/sections.css` | Modyfikacja | Dodanie reguł CSS `.theme-toggle` |
| `src/App.tsx` | Modyfikacja | Import + montaż `<ThemeToggle />` w `.topbar-actions` |

---

## 4. Poza zakresem

- Ciemny motyw nie zmienia żadnych wartości tokenów (`:root` pozostaje niezmieniony — to ciemny motyw domyślny).
- Brak animacji cross-fade przy przełączaniu motywu (poza istniejącymi `transition` na tokenach).
- Brak serwerowej persystencji preferencji (wyłącznie `localStorage`).
- Brak testów jednostkowych Vitest dla `ThemeToggle` w tej iteracji (weryfikacja dymna manualna per specyfikacja Testy/Regresje).
- `FinalCta.tsx` oraz sekcja `#contact` używają hardkodowanych kolorów `#09090b` / `#18181b` / `#27272a` / `#e4e4e7` — zakres tej iteracji **nie obejmuje** refaktoryzacji tych wartości do tokenów.

---

## 5. HeroDotField — odczyt tokenu w trybie jasnym

Komponent `HeroDotField.tsx` (fn `readCssTokens()`) już czyta `--hero-dot-field-color` i `--hero-dot-field-alpha` z `window.getComputedStyle(canvas)`. Po dodaniu tokenów light-mode (US2) kanwa będzie automatycznie renderować ciemne kropki na jasnym tle — **bez modyfikacji** `HeroDotField.tsx` ani `heroDotSimulation.ts`.

---

## 6. Regresje / weryfikacja manualna

| Scenariusz | Oczekiwany rezultat |
|---|---|
| Pierwsze wejście (brak localStorage, brak prefers-dark) | Light Mode aktywny, brak FOUC |
| Pierwsze wejście (brak localStorage, prefers-dark=dark) | Dark Mode aktywny, brak FOUC |
| Kliknięcie toggle → odświeżenie | Motyw zachowany, brak FOUC |
| Wielokrotne klikanie toggle | Płynne przełączanie, ikona zmienia się synchronicznie |
| Topbar w light mode (scrolled) | Tło `rgba(255,255,255,0.88)` z blur, border `#e5e7eb` |
| Karty (Multi-LLM, Pricing, Comparison) w light mode | Białe tło kart, `#0f172a` tekst, `#e5e7eb` bordera |
| Hero w light mode | Białe tło, niebieskie gradienty, ciemne kropki dot-field |
| `.theme-toggle` focus-visible (klawiatura) | Wyraźny outline akcent 2px |
| `.theme-toggle` aria-pressed | `true` gdy light, `false` gdy dark |
