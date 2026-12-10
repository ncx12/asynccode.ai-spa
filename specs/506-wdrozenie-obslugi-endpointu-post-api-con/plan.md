# Plan techniczny: Wdrożenie obsługi endpointu `POST /api/contact`

## 1. Analiza Code Graphu i drabinka decyzyjna (Reuse-First)

Na podstawie mapy architektury repozytorium zidentyfikowano istniejące moduły powiązane z zadaniem:

- **`src/lib/contactForm.ts`** (używany przez 3 moduły: `ContactModal.tsx`, `ContactModalProvider.tsx`, `pricing.ts`):
  - Definiuje kontrakt frontendu: `CONTACT_ENDPOINT` (`/api/contact`), `CONTACT_TOPICS` (`general`, `live-demo`, `enterprise`, `company-automation`, `legal`), `CONTACT_MESSAGE_MAX_LENGTH` (`5000`), `CONTACT_REQUEST_TIMEOUT_MS` (`10000`), regex walidacji e-mail `/^[^\s@]+@[^\s@]+\.[\w-]{2,}$/`, oraz `submitContactRequest()` wysyłający `POST` z `Content-Type: application/json` i body `{ email, message, topic, page }`, akceptujący dowolny status `2xx` (`res.ok`).
  - **Decyzja**: Nie modyfikować `src/lib/contactForm.ts` ani `ContactModal.tsx` — kontrakt frontendu jest już kompletny. Backend dokładnie odzwierciedla te limity i wartości `topic`.
- **`server/chatwoot-config.mjs` oraz `server/chatwoot-config.d.mts`**:
  - Ustanawiają konwencję dla lekkich serwisów HTTP w katalogu `server/`: czysty ESM (`.mjs`) bez zewnętrznych zależności, eksportowana fabryka handlera `create*Handler(...)` zwracająca `import('node:http').RequestListener`, plik deklaracji `.d.mts` dla testów TypeScript w Vitest, uruchomienie CLI pod warunkiem `import.meta.url === pathToFileURL(process.argv[1]).href`, nasłuch wyłącznie na `127.0.0.1`, nagłówek `Cache-Control: no-store`, obsługa `404` i `405` z `Allow`.
  - **Decyzja**: Powielić ten sam sprawdzony wzorzec dla `server/contact.mjs` + `server/contact.d.mts`.
- **`deploy/nginx/chatwoot-config.conf` oraz `deploy/systemd/asyncode-chatwoot-config.service`**:
  - Ustanawiają wzorzec wdrożenia: exact-match `location = /api/...` w `/etc/nginx/snippets/` przed SPA fallback, oraz unprivileged unit `systemd` (`www-data`, `/opt/asyncode-*`, hardening).
  - **Decyzja**: Dodać spójne `deploy/nginx/contact.conf` i `deploy/systemd/asyncode-contact.service` na osobnym porcie loopback `8788`.
- **Transport poczty (drabinka decyzyjna)**:
  - `package.json` nie posiada żadnych zależności backendowych, a wdrożenie `/opt/asyncode-*` kopiuje pliki `.mjs` bez `node_modules`.
  - Zamiast dodawać `nodemailer` (ciężka zależność zewnętrzna wymagająca `npm install` w `/opt/`), wykorzystamy wbudowane moduły Node.js (`node:net`, `node:tls`, `node:crypto`) w osobnym, czystym module `server/contact-smtp.mjs` (SRP).

## 2. Architektura rozwiązania i podział odpowiedzialności (SRP)

### 2.1 `server/contact-smtp.mjs` — klient SMTP (transport e-mail)
Odpowiedzialność: niskopoziomowa komunikacja SMTP oraz formatowanie wiadomości RFC 5322.
- Eksportuje `sendSmtpMail(config, message)` oraz klasę błędu `SmtpDeliveryError` (z flagą `transient: boolean`, np. `true` dla timeoutów i kodów SMTP `4xx`, `false` dla błędów trwałych `5xx`/połączenia).
- Obsługuje:
  - Połączenie bezpośrednie TLS (`SMTP_SECURE=true` lub domyślnie dla portu `465`) przez `tls.connect`.
  - Połączenie TCP (`net.connect`) z automatycznym uaktualnieniem `STARTTLS` gdy serwer go ogłasza w `EHLO` (wymagane domyślnie dla portu `587` lub gdy `SMTP_REQUIRE_TLS=true`, z możliwością wyłączenia w testach lokalnych na plain TCP).
  - Autoryzację `AUTH PLAIN` (z fallbackiem `AUTH LOGIN`) gdy podano `user` i `pass`.
  - Bezpieczne czytanie wieloliniowych odpowiedzi SMTP (`XYZ-...` / `XYZ ...`).
  - Formatowanie nagłówków: `From`, `To`, `Reply-To`, `Subject` (kodowanie RFC 2047 UTF-8 Base64 dla znaków spoza ASCII), `Date`, `Message-ID`, `MIME-Version: 1.0`, `Content-Type: text/plain; charset=utf-8`, `Content-Transfer-Encoding: 8bit`.
  - Ochronę przed wstrzykiwaniem nagłówków: walidacja/odrzucanie znaków `\r` i `\n` w polach nagłówkowych i adresach kopertowych (`MAIL FROM`, `RCPT TO`).
  - Dot-stuffing linii zaczynających się od `.` w ciele `DATA` (RFC 5321 §4.5.2) oraz normalizację końców linii do `\r\n`.
  - Globalny timeout na całą sesję SMTP (`timeoutMs`, domyślnie `8000` ms) z gwarantowanym zniszczeniem gniazda (`socket.destroy()`).

### 2.2 `server/contact.mjs` + `server/contact.d.mts` — serwis HTTP `POST /api/contact`
Odpowiedzialność: routing HTTP, ochrona przed nadużyciami, walidacja domenowa, mapowanie odpowiedzi i punkt wejścia CLI.
- Eksportuje:
  - `createContactHandler(options)` — zwraca `RequestListener`. Przyjmuje opcje: `to`, `from`, `smtp` (konfiguracja SMTP), `sendMail` (opcjonalny wstrzykiwany callback do testów jednostkowych), `maxBodyBytes` (domyślnie `16384`), `rateLimitMax` (domyślnie `5`), `rateLimitWindowMs` (domyślnie `15 * 60 * 1000`), `trustProxy` (domyślnie `true`), `now` (opcjonalny zegar do deterministycznych testów rate limitera).
  - `validateContactPayload(payload)` — czysta funkcja walidacji zwracająca znormalizowane dane lub mapę błędów pól.
  - `CONTACT_TOPIC_LABELS` — mapa tytułów tematów zgodna z `CONTACT_TOPICS` w `src/lib/contactForm.ts`.
- Kolejność przetwarzania żądania w `createContactHandler`:
  1. Ustawienie `Cache-Control: no-store`.
  2. Sprawdzenie ścieżki (`request.url?.split('?')[0] !== '/api/contact'` → `404`).
  3. Sprawdzenie metody (`request.method !== 'POST'` → `405` z `Allow: POST`).
  4. Rate limiting po adresie IP (przed parsowaniem ciężkiego body, aby chronić CPU/pamięć):
     - Wyznaczenie IP: gdy `trustProxy` i połączenie pochodzi z loopback (`127.0.0.1` / `::1` / `::ffff:127.0.0.1`), użyj `X-Real-IP` lub pierwszego IP z `X-Forwarded-For`; w przeciwnym razie `request.socket?.remoteAddress || 'unknown'`.
     - Okno przesuwne/stałe w `Map<string, { count, resetAt }>` z czyszczeniem wygasłych wpisów oraz twardym limitem rozmiaru mapy (`10000`).
     - Przekroczenie limitu → `429` z `Retry-After` i JSON `{ ok: false, error: 'Too many requests. Please try again later.' }`.
  5. Sprawdzenie `Content-Type` (musi zaczynać się od `application/json`, case-insensitive → inaczej `400`).
  6. Odczyt strumienia body z twardym limitem `maxBodyBytes` (sprawdzenie `Content-Length` + licznik bajtów na chunkach) → przekroczenie zwraca `413` z `{ ok: false, error: 'Request payload is too large.' }`.
  7. `JSON.parse` (błąd składni lub wynik niebędący zwykłym obiektem → `400`).
  8. Walidacja pól `{ email, message, topic, page }` → błędy zwracają `400` z `{ ok: false, error: 'Validation failed.', fields }`.
  9. Sprawdzenie dostępności transportu `sendMail` / konfiguracji `smtp.host` → brak zwraca `503`.
  10. Wysyłka e-maila (`to`, `from`, `replyTo: email`, `subject: "[asyncode.ai] <TopicLabel> (<topic>)"`, `text`).
  11. Sukces → `200` z `{ ok: true }`.
  12. Błąd transportu → bezpieczne logowanie kodu/typu błędu na `console.error` (bez sekretów i treści wiadomości) + odpowiedź `503` (jeśli `transient === true`) lub `502` z ogólnym `{ ok: false, error: 'Unable to send message right now.' }`.
- Punkt wejścia CLI:
  - Odczytuje zmienne środowiskowe (`PORT=8788`, `CONTACT_TO=hello@asyncode.ai`, `CONTACT_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_SMTP_TIMEOUT_MS`, `CONTACT_MAX_BODY_BYTES`, `CONTACT_RATE_LIMIT_MAX`, `CONTACT_RATE_LIMIT_WINDOW_MS`, `CONTACT_TRUST_PROXY`).
  - Wymaga `SMTP_HOST` (fail-fast z czytelnym błędem).
  - Nasłuchuje na `127.0.0.1:${PORT}`.

### 2.3 Artefakty wdrożeniowe i dokumentacja
- **`deploy/nginx/contact.conf`**:
  - `location = /api/contact` kierowany na `http://127.0.0.1:8788`.
  - Nagłówki: `Host $host`, `X-Real-IP $remote_addr`, `X-Forwarded-For $proxy_add_x_forwarded_for`, `Connection ""`, wyczyszczone `Cookie ""` i `Authorization ""`.
  - `client_max_body_size 32k;`, `proxy_cache off;`, `proxy_intercept_errors off;`, `proxy_next_upstream off;`, `proxy_connect_timeout 2s;`, `proxy_send_timeout 5s;`, `proxy_read_timeout 10s;`, `proxy_hide_header Cache-Control;`, `add_header Cache-Control "no-store" always;`.
- **`deploy/systemd/asyncode-contact.service`**:
  - Wzorowany 1:1 na `deploy/systemd/asyncode-chatwoot-config.service`: `User=www-data`, `Group=www-data`, `WorkingDirectory=/opt/asyncode-contact`, `Environment=NODE_ENV=production`, `Environment=PORT=8788`, `Environment=CONTACT_TO=hello@asyncode.ai`, `EnvironmentFile=-/etc/asyncode/contact.env`, `ExecStart=/usr/bin/node /opt/asyncode-contact/contact.mjs`, pełny zestaw opcji hardeningowych.
- **`README.md`**:
  - Nowa sekcja `## Contact form endpoint (POST /api/contact)` z tabelą zmiennych środowiskowych, poleceniem lokalnego uruchomienia oraz krokami wdrożenia `nginx` + `systemd` (w tym kopiowaniem obu plików `server/contact.mjs` i `server/contact-smtp.mjs` do `/opt/asyncode-contact/`).

## 3. Promień rażenia (Blast Radius) i regresja

- **Pliki produkcyjne SPA (`src/`)**: **0 modyfikacji**. Moduły `src/lib/contactForm.ts` i `src/components/contact/ContactModal.tsx` pozostają nienaruszone; testy integracyjne w `tests/contact-api.test.ts` zweryfikują współpracę `submitContactRequest()` bezpośrednio z uruchomionym serwerem `createContactHandler()`.
- **Istniejący serwis Chatwoot (`server/chatwoot-config.mjs`, `deploy/*/chatwoot*`)**: **0 modyfikacji**, brak kolizji portów (`8787` vs `8788`) i ścieżek (`/api/chatwoot/config` vs `/api/contact`).
- **TypeScript (`tsconfig.json`)**: `tests/` importuje `../server/contact.mjs`, więc `server/contact.d.mts` jest wymagane, aby `npm run typecheck` (`tsc --noEmit`) przeszedł czysto.

## 4. Strategia weryfikacji

1. `tests/contact-api.test.ts` (`// @vitest-environment node`):
   - Testy end-to-end z lokalnym mock serwerem SMTP (`node:net`): weryfikacja protokołu SMTP (EHLO, AUTH PLAIN, MAIL FROM, RCPT TO, DATA), obecności `To`, `From`, `Reply-To`, `Subject` z wybranym `topic`, treści wiadomości oraz poprawnego dot-stuffingu.
   - Test integracyjny z `submitContactRequest()` z `src/lib/contactForm.ts` przeciwko realnemu serwerowi HTTP `createContactHandler()`.
   - Testy walidacji (`400`): pusty/błędny email, pusta/>5000 znaków wiadomość, nieznany topic, błędny JSON, brak `application/json`, próba CRLF injection w `email` i `page`.
   - Testy metod i routingu (`405` + `Allow: POST`, `404` dla innej ścieżki, `Cache-Control: no-store`).
   - Testy limitu rozmiaru body (`413`) oraz rate limitingu po IP (`429` + `Retry-After`, reset po oknie czasowym, rozróżnianie IP z `X-Real-IP`).
   - Testy błędów dostawcy poczty: błąd połączenia (`502`), odpowiedź SMTP `550` (`502`), odpowiedź SMTP `421` / timeout (`503`), brak konfiguracji (`503`) — z asercją, że odpowiedź nie zawiera hasła, hosta ani surowego komunikatu błędu.
2. Bramki regresji: `npm run typecheck`, `npm test`, `npm run build`.
