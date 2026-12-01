Wdrożyłem rozwiązanie dla zadania „Sekcja 4 (How it works): przebudowa na interaktywną oś „ticket → reviewed PR” z panelem artefaktów”:

### Co zostało naprawione i dodane

1. **Aktualizacja testów regresji landing page** (`tests/landing-page-ui.test.tsx`)

   - Zaktualizowano selektor tytułów etapów sekcji 4 (`#how`) z `.how-card-title` na `.how-stage-title`, zachowując asercje numeracji `.how-step-num` oraz pozostałe kontrole regresyjne (gradienty, kolory hex, `form`, `[style]`).
   - Zweryfikowano przejście wszystkich 9 testów w `tests/landing-page-ui.test.tsx`.
