Wdrożyłem rozwiązanie dla zadania „Zapobieganie łamaniu frazy „VS Code” w wyróżnionym zdaniu sekcji #hero”:

### Co zostało naprawione i dodane

1. **Sekcja #hero — zabezpieczenie frazy „VS Code” przed łamaniem** (`src/components/Hero.tsx`, `src/styles/sections.css`)
   - W `src/components/Hero.tsx` owinięto frazę `VS Code` wewnątrz `.hero-lead-highlight` elementem `<span className="hero-lead-nowrap">VS Code</span>` bez zmiany treści (`textContent`) ani pozostałych stylów.
   - W `src/styles/sections.css` dodano regułę `.hero-lead .hero-lead-nowrap { white-space: nowrap; }`, utrzymującą frazę w jednym wierszu na szerokościach desktopowych i mobilnych.

2. **Testy regresji UI** (`tests/landing-page-ui.test.tsx`)
   - Rozszerzono przypadek testowy `highlights the Web + VS Code collaboration sentence in hero lead with a regular hyphen` o asercje weryfikujące obecność `.hero-lead-nowrap` wewnątrz `strong.hero-lead-highlight` oraz jego dokładną treść `VS Code`.
   - Uruchomiono `npx vitest run tests/landing-page-ui.test.tsx` (13/13 testów zakończonych sukcesem).
