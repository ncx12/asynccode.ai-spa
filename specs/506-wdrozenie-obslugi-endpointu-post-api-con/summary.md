Wdrożyłem rozwiązanie dla zadania „Wdrożenie obsługi endpointu POST /api/contact dla formularza kontaktowego”:

### Co zostało naprawione i dodane

1. **Bez-zależnościowy klient SMTP** (`server/contact-smtp.mjs`)

   - Zaimplementowano moduł `server/contact-smtp.mjs` oparty wyłącznie na wbudowanych modułach Node.js (`node:net`, `node:tls`, `node:crypto`), eksportujący `sendSmtpMail(config, message)` oraz klasę błędu `SmtpDeliveryError` z flagą `transient` rozróżniającą błędy przejściowe (timeouty, odpowiedzi `4xx`) od trwałych (`5xx`, błędy połączenia i walidacji).

   - Dodano obsługę bezpośredniego TLS (SMTPS), automatycznego uaktualnienia `STARTTLS` (wymaganego domyślnie dla portu `587`), wieloliniowych odpowiedzi SMTP, opcjonalnej autoryzacji `AUTH PLAIN` z fallbackiem do `AUTH LOGIN` oraz globalnego timeoutu sesji z gwarantowanym zamknięciem gniazda.

   - Zastosowano formatowanie RFC 5322 (`From`, `To`, `Reply-To`, `Subject`, `Date`, `Message-ID`, `MIME-Version: 1.0`, `Content-Type: text/plain; charset=utf-8`), kodowanie tematu spoza ASCII w RFC 2047 UTF-8 Base64, dot-stuffing treści `DATA` (RFC 5321 §4.5.2) oraz rygorystyczną walidację nagłówków i adresów kopertowych przeciwko wstrzykiwaniu znaków `CR`/`LF`/`NUL`.

2. **Serwis HTTP `POST /api/contact` oraz deklaracje typów** (`server/contact.mjs`, `server/contact.d.mts`)

   - Utworzono moduł `server/contact.mjs` oraz odpowiadające mu deklaracje TypeScript `server/contact.d.mts` (wzorem `server/chatwoot-config.mjs` i `server/chatwoot-config.d.mts`), eksportujące `createContactHandler(options)`, `validateContactPayload(payload)` oraz mapę `CONTACT_TOPIC_LABELS` spójną z `src/lib/contactForm.ts`.

   - Zaimplementowano dokładny routing dla `/api/contact` (`404` dla innych ścieżek), wymuszenie metody `POST` (`405` z nagłówkiem `Allow: POST`), nagłówek `Cache-Control: no-store`, walidację `Content-Type: application/json`, twardy limit rozmiaru body (`413`, domyślnie `16384` B) oraz walidację pól `{ email, message, topic, page }` wraz z ochroną przed wstrzykiwaniem znaków sterujących `CR`/`LF`/`NUL` (`400` z mapą błędów `fields`).

   - Dodano wbudowany, ograniczony pamięciowo rate limiter per IP (domyślnie `5` żądań / `15` min, z czyszczeniem wygasłych wpisów, limitem rozmiaru mapy `10000`, odpowiedzią `429` + `Retry-After` oraz bezpiecznym odczytem `X-Real-IP` / `X-Forwarded-For` wyłącznie dla połączeń loopback w trybie `trustProxy`).

   - Zintegrowano wysyłkę e-maili przez `sendSmtpMail` na adres `CONTACT_TO` (domyślnie `hello@asyncode.ai`) z `Reply-To` nadawcy, czytelnym tematem `[asyncode.ai] <TopicLabel> (<topic>)`, bezpiecznym mapowaniem błędów transportu na `502`/`503` bez ujawniania wrażliwych szczegółów oraz punktem wejścia CLI nasłuchującym na `127.0.0.1:${PORT}` (domyślnie `8788`, fail-fast bez `SMTP_HOST`).

3. **Artefakty wdrożeniowe `nginx` i `systemd` oraz dokumentacja** (`deploy/nginx/contact.conf`, `deploy/systemd/asyncode-contact.service`, `README.md`)

   - Dodano snippet `deploy/nginx/contact.conf` z dokładnym dopasowaniem `location = /api/contact` kierowanym do `http://127.0.0.1:8788` (wstawianym przed SPA fallback), limitem `client_max_body_size 32k`, przekazywaniem `X-Real-IP` i `X-Forwarded-For`, czyszczeniem `Cookie` i `Authorization`, `proxy_read_timeout 10s` oraz `Cache-Control: no-store`.

   - Dodano unit `deploy/systemd/asyncode-contact.service` spójny z deploymentem Chatwoot (`User=www-data`, `WorkingDirectory=/opt/asyncode-contact`, `PORT=8788`, `CONTACT_TO=hello@asyncode.ai`, `EnvironmentFile=-/etc/asyncode/contact.env` oraz pełny zestaw dyrektyw hardeningowych).

   - Zaktualizowano `README.md` o zwięzłą sekcję dokumentującą zmienne środowiskowe serwisu kontaktowego, uruchomienie lokalne oraz instrukcję instalacji `nginx` i `systemd`.

4. **Testy jednostkowe i integracyjne oraz weryfikacja regresji** (`tests/contact-api.test.ts`)

   - Utworzono zestaw testów `tests/contact-api.test.ts` w środowisku Node (`// @vitest-environment node`) z lokalnym mock serwerem SMTP (`node:net`), weryfikujący pełny przepływ wysyłki (`AUTH PLAIN`, fallback `AUTH LOGIN`, koperty `MAIL FROM`/`RCPT TO`, nagłówki `To`, `From`, `Reply-To`, `Subject` z `topic`, treść oraz dot-stuffing RFC 5321).

   - Przetestowano bezpośrednią integrację z funkcją `submitContactRequest` z `src/lib/contactForm.ts` oraz zgodność słownika `CONTACT_TOPIC_LABELS` z `CONTACT_TOPICS`.

   - Pokryto przypadki brzegowe i bezpieczeństwa: błędy walidacji i próby CRLF/NUL injection (`400`), nieobsługiwane metody (`405` + `Allow: POST`) i ścieżki (`404`), przekroczenie rozmiaru body dla `Content-Length` i `Transfer-Encoding: chunked` (`413`), rate limiting po IP z `Retry-After`, resetem okna i flagą `trustProxy` (`429`), fail-fast CLI bez `SMTP_HOST` oraz awarie/timeouty SMTP (`502`/`503`) z potwierdzeniem braku wycieku haseł, hosta i stack trace w odpowiedziach HTTP oraz logach.

   - Potwierdzono przejście wszystkich bramek jakości projektu bez regresji: `npm run typecheck`, `npm test` (31 plików testowych, 446 testów) oraz `npm run build`.
