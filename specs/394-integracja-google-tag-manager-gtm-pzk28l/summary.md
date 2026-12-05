### Podsumowanie realizacji T002 — testy jednostkowe dla pluginu GTM

- Utworzono plik `tests/gtm-injection.test.ts` pokrywający logikę pluginu `gtmTagManager` zdefiniowanego w `vite.config.ts` (transformIndexHtml):
    - Testy pozytywne: dla poprawnego ID (np. GTM-PZK28L6G) zwracane są dwa tagi (`<script>` w `<head>`, `<noscript>` z iframe do body-prepend, oba z prawidłowym ID).
    - Weryfikacja zawartości inline `<script>` — sprawdzenie obecności window.dataLayer i eventu 'gtm.js', poprawnego ID oraz adresu do gtm.js.
    - Test symulujący uruchomienie kodu snippetu — po wykonaniu skryptu na mockowanym "window" powstaje `dataLayer` z eventem 'gtm.js'.
    - Scenariusz negatywny: pusta, brak lub niepoprawna wartość ID nie generuje żadnych tagów (zero iniekcji do index.html).

- Testy pokrywają przypadki brzegowe i sposób działania zgodny z wymaganiami FR/spec.

- Gotowe do uruchomienia przez `vitest` (lub `npm test`) jako niezależny test jednostkowy pluginu Vite (nie wymaga realnego buildu całego SPA).

### Podsumowanie realizacji T003 — dokumentacja i konfiguracja CSP

- Udokumentowano konfigurację GTM dla Vite w trybach development i production oraz zasady wdrożenia CSP.
- Dodano opcjonalną zmienną `VITE_GTM_CONTAINER_ID` w `.env.example` i przykład polityki CSP w `deploy/nginx/csp-google.conf`.
- Przykładowy hash CSP dotyczy bieżącego snippetu i kontenera GTM-PZK28L6G; należy go przeliczyć po zmianie snippetu lub ID.
- Pełna weryfikacja regresji i build pozostają w zadaniu T004.
