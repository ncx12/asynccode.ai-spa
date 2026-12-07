- [X] T001 — Logika formularza kontaktowego (walidacja + wysyłka)

Wdrożono kompletną logikę kontaktowego formularza modalnego:
- Utworzono src/lib/contactForm.ts zawierający:
  - typ ContactTopic ('general' | 'live-demo' | 'enterprise' | 'company-automation' | 'legal')
  - mapę CONTACT_TOPICS z tytułami/opisami do każdego typu kontaktu,
  - stałe CONTACT_ENDPOINT (import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact'), CONTACT_MESSAGE_MAX_LENGTH = 5000, CONTACT_REQUEST_TIMEOUT_MS = 10000,
  - funkcję validateContactForm (pełna walidacja pól z komunikatami po angielsku, obcinanie spacji, maksymalna długość wiadomości, regex e-mail),
  - funkcję submitContactRequest (wysyłka przez POST JSON, obsługa timeout z AbortController, zwraca {ok:true/false} w zależności od statusu HTTP/błędów/timeout, nigdy nie rzuca).
- Rozszerzono src/vite-env.d.ts o zmienną VITE_CONTACT_ENDPOINT.
- Dodano pełne testy jednostkowe (tests/contact-form.test.ts):
  - przypadki walidacji (puste, złe formaty, zbyt długie, poprawne),
  - przypadki submitContactRequest (poprawna wysyłka, błąd HTTP, reject, niestandardowy endpoint, zaimplementowany timeout na mockowanym abort event).
Wszystkie testy przechodzą.
