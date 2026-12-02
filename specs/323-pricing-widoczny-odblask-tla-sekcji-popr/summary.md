Wdrożyłem rozwiązanie dla zadania „Pricing: widoczny odblask tła sekcji (poprawka po FR #322)”:

### Co zostało naprawione i dodane

1. **Przemieszczenie i wzmocnienie ambientowego odblasku tła sekcji Pricing** (`src/styles/sections.css`)

   - Zwiększono intensywność tokenu `--pricing-ambient-strength` do `0.9` w motywie ciemnym (`.section-pricing`) oraz `0.5` w motywie jasnym (`:root[data-theme='light'] .section-pricing`).

   - Zmieniono `background-image` w `.section-pricing::before` na `radial-gradient(ellipse min(1100px, 130%) 720px at 50% 200px, color-mix(in srgb, var(--color-accent-brand) 28%, transparent) 0%, var(--color-accent-brand-soft) 50%, transparent 100%)`, kotwicząc najjaśniejszą część poświaty w strefie nagłówka nad kartami i zachowując kontrast AA dla tekstu w motywie jasnym.

   - Zachowano bez zmian pozostałe właściwości `.section-pricing::before`, obsługę wygaszania przy `:has(.pricing-card:hover)`, media queries oraz `forced-colors`.
