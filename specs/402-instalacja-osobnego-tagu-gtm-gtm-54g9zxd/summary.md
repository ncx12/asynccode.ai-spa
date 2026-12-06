Implementacja T001–T003:

- Rozszerzono wtyczkę Vite gtmTagManager w vite.config.ts o dodatkowy inline <script> w <head> z inicjalizacją dataLayer i gtag('js', new Date()), wstrzykiwany przed istniejącym bootstrapem GTM. Zachowano dotychczasowy bootstrap IIFE i znacznik <noscript>.
- Uzupełniono .env.example: wyjaśnienie separacji kontenera panelu, przykład VITE_GTM_CONTAINER_ID=GTM-54G9ZXDS oraz informacja o wyłączeniu przy pustej/nieprawidłowej wartości.
- Dodano test jednostkowy tests/gtm-plugin.test.ts weryfikujący, że transformIndexHtml() zwraca trzy wpisy: (1) init dataLayer/gtag, (2) bootstrap GTM ładujący gtm.js z ID, (3) body-prepend noscript z ns.html.

QA:
- Produkcja z VITE_GTM_CONTAINER_ID=GTM-54G9ZXDS: head zawiera oba skrypty, body-prepend zawiera noscript; gtm.js ładuje się asynchronicznie.
- Brak ID lub niepoprawne ID: brak iniekcji jakichkolwiek tagów GTM.
- Brak hardcodu ID; aktywacja wyłącznie przez zmienną środowiskową.
