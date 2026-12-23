Wdrożyłem rozwiązanie dla zadania „Dodanie do nagłówka hero informacji o udziale w procesie inżynierskim multiple…”:
### Co zostało naprawione i dodane
1. **Nagłówek H1 sekcji hero** (`src/components/Hero.tsx`)
   - Dodano trzecią linię `<span className="hero-title-line">You'll be part of the engineering process across multiple remotes.</span>` po drugiej linii nagłówka `#hero-heading` (z zachowaniem `{' '}` przed spanem i bez zmian w istniejących dwóch liniach).
2. **Testy regresyjne** (`tests/landing-page-ui.test.tsx`)
   - Zaktualizowano oczekiwaną wartość dokładnego tekstu `h1#hero-heading` na pełny ciąg z nową trzecią linią.
   - Zweryfikowano przejście testów `tests/landing-page-ui.test.tsx` (14 testów) oraz `tests/login-dot-field.test.tsx` (9 testów).
