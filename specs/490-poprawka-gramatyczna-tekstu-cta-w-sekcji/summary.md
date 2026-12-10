Wdrożyłem rozwiązanie dla zadania „Poprawka gramatyczna tekstu CTA w sekcji #hero na „Start free and get $5 AI credits””:

### Co zostało naprawione i dodane

1. **Sekcja Hero (`src/components/Hero.tsx`)**
   - Zmieniono tekst głównego przycisku CTA (`a.cta-btn`) z `Start free get $5 AI credits` na `Start free and get $5 AI credits`.
   - Zachowano dotychczasowy adres `PANEL_REGISTER_FREE_URL`, klasy CSS oraz pozostałe elementy sekcji `#hero`.

2. **Testy jednostkowe i SSR (`tests/landing-page-ui.test.tsx`, `tests/login-dot-field.test.tsx`)**
   - Zaktualizowano asercję `heroPrimaryCtas[0]?.textContent?.trim()` w `tests/landing-page-ui.test.tsx` na `Start free and get $5 AI credits`.
   - Zaktualizowano asercję `expect(markup).toContain(...)` w teście SSR w `tests/login-dot-field.test.tsx` na `Start free and get $5 AI credits`.
   - Potwierdzono za pomocą `grep -rn "Start free get" src tests`, że w kodzie nie pozostało żadne wystąpienie starej frazy.
