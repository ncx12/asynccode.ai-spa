### Podsumowanie realizacji T002 — testy jednostkowe dla pluginu GTM

- Utworzono plik `tests/gtm-injection.test.ts` pokrywający logikę pluginu `gtmTagManager` zdefiniowanego w `vite.config.ts` (transformIndexHtml):
    - Testy pozytywne: dla poprawnego ID (np. GTM-PZK28L6G) zwracane są dwa tagi (`<script>` w `<head>`, `<noscript>` z iframe do body-prepend, oba z prawidłowym ID).
    - Weryfikacja zawartości inline `<script>` — sprawdzenie obecności window.dataLayer i eventu 'gtm.js', poprawnego ID oraz adresu do gtm.js.
    - Test symulujący uruchomienie kodu snippetu — po wykonaniu skryptu na mockowanym "window" powstaje `dataLayer` z eventem 'gtm.js'.
    - Scenariusz negatywny: pusta, brak lub niepoprawna wartość ID nie generuje żadnych tagów (zero iniekcji do index.html).

- Testy pokrywają przypadki brzegowe i sposób działania zgodny z wymaganiami FR/spec.

- Gotowe do uruchomienia przez `vitest` (lub `npm test`) jako niezależny test jednostkowy pluginu Vite (nie wymaga realnego buildu całego SPA).
