# Kontrakt UI/UX Design — Light Mode + przełącznik motywu w topbarze (asyncode.ai spa)

## 1. Zakres funkcjonalności

**Cel**: Wprowadzenie pełnego motywu jasnego z możliwością natychmiastowego przełączania dark/light w topbarze. Realizacja przez elastyczny system tokenów CSS, pre-hydration theme setter oraz dostępny (A11y) przełącznik Sun/Moon.

### Główne elementy:
- **Motyw jasny**: tokeny CSS (color, bg, border etc.) nadpisujące domyślny system dark w `:root[data-theme='light']`, zero duplikatów pozostałych tokenów.
- **Pre-hydration script**: w `<head>` — ustawia preferencję theme przed ładowaniem CSS/JS (zero FOUC).
- **Przełącznik ThemeToggle**: mikro-komponent w topbarze, button z ikoną sun/moon, zgodny z WCAG AA, zapisujący wybór w localStorage oraz do HTML (`data-theme`).
- **Bez naruszenia ergonomii/konsystencji**: spójność z wnętrzem obecnego Design Systemu asyncode.ai. Styl wyłącznie poprzez wydzielone tokeny, żadnych hardkodów.


## 2. User Stories & Kryteria Akceptacji

### US1 — Motyw jasny i pre-hydration (zero FOUC)
- Skrypt inline w `<head>` index.html, wykonuje IIFE try/catch: pobiera `localStorage.getItem('ui.theme')`, fallback do `(prefers-color-scheme: dark)`, domyślnie `'light'`. Ustawia `document.documentElement.setAttribute('data-theme', theme)`.
- Zero flash of (wrong) color (FOUC), konsystentne renderowanie już podczas ładowania strony.

### US2 — Tokeny CSS motywu jasnego
- W `src/styles/tokens.css` nowy blok `:root[data-theme='light'] { … }` nadpisuje tylko wylistowane tokeny (kolory tła, tekstu, borderów, hero); pozostałe są dziedziczone z `:root` (dark-default).
- Kontrast w light mode: #0f172a na #fff > 15:1 (AAA), #334155 na #fff > 7:1 (AA).
- SVG kropki w hero: data-URL SVG 24×24 z czarną kropką `fill-opacity="0.12"`.

### US3 — Sterowanie `color-scheme` per motyw (globals.css)
- W `src/styles/globals.css`: usunięta linia `color-scheme: dark;` z html{}.
- Zastąpiona regułami:
  html[data-theme='dark']  { color-scheme: dark; }
  html[data-theme='light'] { color-scheme: light; }
- Pozostałe reguły html (np. scroll-behavior, background, overflow-x) niezmienione.

### US4 — Komponent ThemeToggle w topbarze
- `src/components/ThemeToggle.tsx`: lazy init ze stanu atrybutu html `data-theme`. Po kliknięciu przełącza stan oraz lokalStorage.
- Renderuje `<button className="theme-toggle">`, type="button", `aria-label="Toggle theme"`, `aria-pressed={theme === 'light'}`.
- Ikony sun/moon jako lokalne SVG (`aria-hidden="true"`, rozmiar ~16x16).
- Zero zewnętrznych bibliotek ikon. Zero duplikacji logiki inicjalizacji motywu.

### US5 — Styl przycisku .theme-toggle
- File: `src/styles/sections.css` po bloku .topbar-login.
- Styl: display: inline-flex, width: 32px, height: 32px, border/skrótniki z tokenów, border-radius, tło/card, fg, transition, pointer, flex-shrink:0.
- Hover: `background: var(--color-bg-card-hover)`, `border-color: var(--color-border-hover)`.
- Focus-visible: outline 2px solid `--color-accent`, offset: 3px.
- Wyłącznie tokeny, żadnych hardkodów kleur.

### US6 — Montaż ThemeToggle do App
- Import ThemeToggle w src/App.tsx
- Wstawienie <ThemeToggle /> jako pierwsze child `<div className="topbar-actions">`, przed login/cta.


## 3. Szczegóły implementacyjne per plik

### index.html
- <script> (w `<head>`, przed `<script type="module">`) ustawia preferencję motywu, zero FOUC.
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
- Wyłącznie ta funkcjonalność, bez mutacji innych atrybutów.

### src/styles/tokens.css
- Blok light-mode DOKŁADNIE:
  ```css
  :root[data-theme='light'] {
    --color-bg: #ffffff;
    --color-bg-soft: #f8fafc;
    --color-bg-card: #ffffff;
    --color-bg-card-hover: #f1f5f9;
    --color-bg-topbar: rgba(255,255,255,0.88);
    --color-fg: #0f172a;
    --color-fg-muted: #334155;
    --color-fg-subtle: rgba(51,65,85,0.78);
    --color-fg-inverse: #ffffff;
    --color-border: #e5e7eb;
    --color-border-hover: #cbd5e1;
    --hero-bg: #ffffff;
    --hero-bg-start: rgba(47,91,255,0.14);
    --hero-bg-end: rgba(91,123,255,0.08);
    --hero-dots: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='black' fill-opacity='0.12'%3E%3Ccircle cx='12' cy='12' r='3.2'/%3E%3C/svg%3E");
    --hero-dot-field-color: #000;
    --hero-dot-field-alpha: 0.14;
  }
  ```
- Pozostałe tokeny dla dark/invariant: dziedziczone z `:root`.

### src/styles/globals.css
- Usunięta linia `color-scheme: dark;` z ogólnego bloku `html {}`.
- Po nim dodane:
  ```css
  html[data-theme='dark']  { color-scheme: dark; }
  html[data-theme='light'] { color-scheme: light; }
  ```

### src/components/ThemeToggle.tsx
- Domyślny export komponentu React.
- useState<'dark' | 'light'> inicjalizowany przez:
  - fun `getInitialTheme()`: z atrybutu HTML `data-theme` (a nie localStorage/JS logic!) albo domyślnie 'light'.
- Po kliknięciu – toggle theme, zrobione:
  - setState(next)
  - `document.documentElement.setAttribute('data-theme', next)`
  - try/catch `localStorage.setItem('ui.theme', next)`
- Button z `type="button"`, `.theme-toggle`, atrybuty a11y, ikonami SVG in-file:
  - `theme === 'dark'` → SunIcon
  - `theme === 'light'` → MoonIcon
  - oba SVG 16×16, aria-hidden="true"
- Brak zależności zewnętrznych!

### src/styles/sections.css
- Po bloku `.topbar-login:hover { ... }` reguły:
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
- Rozmiar przycisku 32x32px (nie min-height 44px!), wszystkie kolory z tokenów.

### src/App.tsx
- Import ThemeToggle (bez default-import fallback)
- Montaż `<ThemeToggle />` jako *pierwszy element* w `<div className="topbar-actions">` (DOM: ThemeToggle, login, CTA)


## 4. Założenia nieobjęte zakresem/Poza zakresem
- Ciemny motyw pozostaje domyślny, nie zmieniamy tokenów dark/base.
- Brak animacji cross-fade motywu poza smooth transition na CSS tokens.
- Preferencje tylko w localStorage (brak zapisu na serwerze).
- Brak testów jednostkowych dla ThemeToggle w tej iteracji.


## 5. Referencje/Guidelines
- Konstytucja UI/UX Designera SFaaS: spójność, tokenizacja, dostępność, pełne 4 stany (jeśli dotyczy), bezwzględna zgodność z istniejącym Design Systemem projektu.
- Każdy modyfikowany/nowy komponent i token podlega audytowi wg powyższych kryteriów.


---

## 6. Tabela zmian per plik

| Plik                        | Typ zmiany | Opis                                                                                     |
|----------------------------|------------|-----------------------------------------------------------------------------------------|
| `index.html`               | Modyfikacja| Dodanie pre-hydration `<script>` w `<head>`, zero FOUC                                  |
| `src/styles/globals.css`   | Modyfikacja| Usunięcie `color-scheme: dark` z html, dodanie per-theme selektorów                     |
| `src/styles/tokens.css`    | Modyfikacja| Blok `:root[data-theme='light']` z pełnym kompletem tokenów dla motywu jasnego          |
| `src/components/ThemeToggle.tsx` | Nowy     | Komponent React ThemeToggle, a11y, SVG in-file, zapis/odczyt theme                      |
| `src/styles/sections.css`  | Modyfikacja| Styl `.theme-toggle` po login/cta — 32x32px, border, bg, hover, focus, zero hardkodów   |
| `src/App.tsx`              | Modyfikacja| Montaż `<ThemeToggle />` jako pierwszy child div.topbar-actions                          |


---

## 7. Wymagania wizualne i ergonomiczne

- Całość zgodna z Design Systemem asyncode.ai oraz Konstytucją UI/UX SFaaS.
- Przyciski/kontrasty czytelne, kolory zgodne z WCAG AA/AAA dla tekstów i ikon.
- Żadnych DOM/FouC problemów — zero przebłysku niepożądanego motywu.
- Przełącznik ThemeToggle ma czytelną fokusowalność, jest natywnym buttonem.

---

## 8. Testy manualne / Odbiór wizualny
- Przełączenie motywu działa wielokrotnie (także po reloadzie).
- Topbar, karty, Hero-dot-field — światło/ciemność wizualnie poprawne.
- Po usunięciu localStorage (`ui.theme`) i zmianie prefers-color-scheme — fallbacky rozpoznawane.
- No FOUC (przebłysk złego tła/tekstu) na start.
