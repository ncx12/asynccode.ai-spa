# Specyfikacja funkcjonalna: Wdrożenie obsługi endpointu `POST /api/contact`

- **Feature Branch**: `506-wdrozenie-obslugi-endpointu-post-api-con`
- **Complexity**: MEDIUM
- **UI Scope**: NO
- **Status**: Draft (Ready for Implementation)

## 1. Cel i kontekst

Frontend aplikacji `asyncode.ai` (`src/components/contact/ContactModal.tsx` oraz `src/lib/contactForm.ts`) wysyła obecnie formularz kontaktowy żądaniem `POST /api/contact` z JSON-owym payloadem `{ email, message, topic, page }`, jednak repozytorium nie posiada backendowego serwisu obsługującego tę ścieżkę ani reguł routingu w nginx (żądania trafiają do SPA fallback lub kończą się błędem).

Celem zadania jest wdrożenie lekkiego, samodzielnego serwisu HTTP w Node.js w katalogu `server/` (analogicznie do wzorca z `server/chatwoot-config.mjs`), który odbiera zgłoszenia z modala kontaktowego, waliduje je po stronie serwera, chroni endpoint przed nadużyciami oraz dostarcza wiadomości e-mail na skonfigurowaną skrzynkę odbiorczą (domyślnie `hello@asyncode.ai`), wraz z artefaktami wdrożeniowymi `nginx` i `systemd` oraz dokumentacją w `README.md`.

## 2. Zakres (In Scope / Out of Scope)

### W zakresie
- Lekki serwis HTTP w `server/contact.mjs` (z deklaracjami typów `server/contact.d.mts`) oraz dedykowany, bez-zależnościowy klient SMTP w `server/contact-smtp.mjs`.
- Walidacja payloadu `{ email, message, topic, page }` spójna z regułami i limitami z `src/lib/contactForm.ts`.
- Wysyłka wiadomości e-mail przez SMTP na adres docelowy konfigurowany zmiennymi środowiskowymi (domyślnie `hello@asyncode.ai`), z ustawionym nagłówkiem `Reply-To` na adres nadawcy oraz czytelnym tematem zawierającym wybrany `topic`.
- Ochrona przed nadużyciami: limit rozmiaru body, rate limiting po adresie IP, odrzucanie nieobsługiwanych metod (`405`), nieznanych ścieżek (`404`) oraz błędnych danych (`400`), ochrona przed wstrzykiwaniem nagłówków SMTP (CRLF injection).
- Artefakty wdrożeniowe: `deploy/nginx/contact.conf` oraz `deploy/systemd/asyncode-contact.service` spójne ze wzorcem Chatwoot.
- Zwięzła dokumentacja konfiguracji zmiennych środowiskowych i wdrożenia w `README.md`.
- Zautomatyzowane testy jednostkowe i integracyjne w `tests/contact-api.test.ts`.

### Poza zakresem
- Modyfikacje komponentów UI (`ContactModal.tsx`, style CSS) — istniejący frontend już wysyła poprawny kontrakt do `POST /api/contact` i obsługuje stan sukcesu (`Message sent`) oraz błędu.
- Trwały zapis wiadomości w bazie danych lub kolejka retry.
- CAPTCHA / Turnstile (podstawową ochronę zapewnia rate limiting po IP i limit body).

## 3. Historie użytkownika

### US1: Wysyłka formularza kontaktowego i dostarczenie wiadomości e-mail
Jako odwiedzający stronę `asyncode.ai`, po wypełnieniu formularza w `ContactModal` i kliknięciu „Send message”, chcę otrzymać potwierdzenie wysłania („Message sent”), a moja wiadomość powinna trafić na skonfigurowaną skrzynkę zespołu (`hello@asyncode.ai`) z możliwością bezpośredniej odpowiedzi przez `Reply-To`.

### US2: Ochrona endpointu przed nadużyciami i bezpieczna obsługa błędów
Jako administrator usługi, chcę aby endpoint `POST /api/contact` odrzucał niepoprawne żądania, nadmiarowe rozmiary payloadu, niedozwolone metody HTTP oraz nadmierną liczbę zapytań z jednego IP, a w przypadku awarii serwera pocztowego zwracał kod `502`/`503` bez ujawniania danych dostępowych lub szczegółów infrastruktury.

### US3: Spójne wdrożenie produkcyjne i dokumentacja
Jako operator wdrażający aplikację na serwerze, chcę mieć gotowy snippet `nginx` (`location = /api/contact` wstawiany przed SPA fallback), unit `systemd` z odczytem sekretów z pliku środowiskowego oraz zwięzłą instrukcję w `README.md`, zgodną z istniejącym deploymentem Chatwoot.

## 4. Wymagania funkcjonalne

- **FR-001 (Routing i metody HTTP)**: Serwis obsługuje wyłącznie ścieżkę `/api/contact` (ignorując query string przy dopasowaniu ścieżki). Inne ścieżki zwracają `404 Not Found`. Metody inne niż `POST` na `/api/contact` zwracają `405 Method Not Allowed` z nagłówkiem `Allow: POST`. Wszystkie odpowiedzi zawierają `Cache-Control: no-store`.
- **FR-002 (Parsowanie i limit rozmiaru body)**: Endpoint przyjmuje JSON (`Content-Type` zaczynający się od `application/json`, case-insensitive). Żądania przekraczające limit rozmiaru body (domyślnie `16384` bajtów, konfigurowalne przez `CONTACT_MAX_BODY_BYTES`) są natychmiast przerywane i zwracają `413 Payload Too Large`. Niepoprawny `Content-Type` lub nieparsowalny JSON zwracają `400 Bad Request`.
- **FR-003 (Walidacja payloadu)**: Serwer waliduje obiekt JSON `{ email, message, topic, page }` zgodnie z `src/lib/contactForm.ts`:
  - `email`: wymagany string; po `trim()` niepusty, max 254 znaków, pasujący do `/^[^\s@]+@[^\s@]+\.[\w-]{2,}$/`, bez znaków sterujących CR/LF (`\r`, `\n`).
  - `message`: wymagany string; po `trim()` niepusty, długość `<= 5000` znaków (`CONTACT_MESSAGE_MAX_LENGTH`).
  - `topic`: wymagany string należący do dozwolonego zbioru: `'general' | 'live-demo' | 'enterprise' | 'company-automation' | 'legal'`.
  - `page`: opcjonalny string (domyślnie `''`); po `trim()` max 500 znaków, bez znaków CR/LF.
  - Błąd walidacji zwraca `400 Bad Request` z JSON `{ "ok": false, "error": "Validation failed.", "fields": { ... } }`.
- **FR-004 (Wysyłka e-mail przez SMTP)**: Dla poprawnego payloadu serwis wysyła wiadomość tekstową (`text/plain; charset=utf-8`) przez SMTP:
  - Odbiorca (`To`): `CONTACT_TO` (domyślnie `hello@asyncode.ai`).
  - Nadawca (`From`): `CONTACT_FROM` (domyślnie `SMTP_USER` lub `no-reply@asyncode.ai`).
  - `Reply-To`: zwalidowany adres `email` nadawcy formularza.
  - `Subject`: czytelny temat zawierający wybrany `topic` (np. `[asyncode.ai] Book a live demo (live-demo)` — mapowanie etykiet zgodne z `CONTACT_TOPICS` z `src/lib/contactForm.ts`).
  - Treść wiadomości: zawiera adres nadawcy, nazwę i identyfikator `topic`, ścieżkę `page` (jeśli podana), znacznik czasu UTC oraz treść `message`.
  - Po pomyślnej wysyłce endpoint zwraca `200 OK` z JSON `{ "ok": true }`.
- **FR-005 (Rate limiting po IP)**: Serwis stosuje wbudowany limiter per IP (domyślnie max `5` żądań w oknie `15` minut, konfigurowalne przez `CONTACT_RATE_LIMIT_MAX` i `CONTACT_RATE_LIMIT_WINDOW_MS`). Gdy aktywny jest tryb zaufanego proxy (`CONTACT_TRUST_PROXY=true`, domyślnie włączony przy uruchomieniu za lokalnym nginx lub wyznaczany z `X-Real-IP` wyłącznie dla połączeń loopback), adres IP odczytywany jest z nagłówka `X-Real-IP` (lub pierwszego wpisu `X-Forwarded-For`), a w przeciwnym razie z `socket.remoteAddress`. Przekroczenie limitu zwraca `429 Too Many Requests` z nagłówkiem `Retry-After` (w sekundach) oraz JSON `{ "ok": false, "error": "Too many requests. Please try again later." }`.
- **FR-006 (Bezpieczna obsługa błędów dostawcy poczty)**:
  - Brak wymaganej konfiguracji SMTP przy starcie procesu CLI skutkuje czytelnym błędem startowym (fail-fast). Jeśli handler zostanie wywołany bez skonfigurowanego transportu, zwraca `503 Service Unavailable`.
  - Błąd połączenia, autoryzacji, odrzucenie przez serwer SMTP lub przekroczenie timeoutu (`CONTACT_SMTP_TIMEOUT_MS`, domyślnie `8000` ms) zwraca `502 Bad Gateway` (lub `503 Service Unavailable` dla timeoutu / przejściowej niedostępności `4xx` SMTP) z ogólnym komunikatem `{ "ok": false, "error": "Unable to send message right now." }`.
  - Odpowiedź HTTP NIGDY nie ujawnia hosta SMTP, haseł, stack trace ani surowych komunikatów serwera pocztowego.
- **FR-007 (Artefakty wdrożeniowe)**:
  - `deploy/nginx/contact.conf`: dokładne dopasowanie `location = /api/contact`, `proxy_pass http://127.0.0.1:8788`, przekazanie `X-Real-IP` i `X-Forwarded-For`, wyczyszczenie `Cookie` i `Authorization`, `client_max_body_size 32k`, timeouty dopasowane do klienta (`proxy_read_timeout 10s`), `Cache-Control: no-store`.
  - `deploy/systemd/asyncode-contact.service`: usługa `www-data` w `/opt/asyncode-contact`, port `8788`, ładowanie sekretów z `EnvironmentFile=-/etc/asyncode/contact.env`, takie samo utwardzenie (`NoNewPrivileges`, `PrivateTmp`, `ProtectSystem=strict`, `ProtectHome=yes`) jak `deploy/systemd/asyncode-chatwoot-config.service`.
- **FR-008 (Dokumentacja)**: `README.md` zawiera zwięzłą sekcję opisującą wymagane i opcjonalne zmienne środowiskowe, lokalne uruchomienie oraz kroki instalacji `nginx` + `systemd` dla `/api/contact`.

## 5. Wymagania niefunkcjonalne i bezpieczeństwa

- **Zero nowych zależności runtime**: Serwis korzysta wyłącznie ze standardowych modułów Node.js (`node:http`, `node:net`, `node:tls`, `node:crypto`, `node:url`), dzięki czemu nie wymaga `node_modules` w `/opt/asyncode-contact`.
- **Ochrona przed SMTP Header Injection**: Wszystkie wartości trafiające do nagłówków e-mail (`From`, `To`, `Reply-To`, `Subject`) są walidowane/oczyszczane ze znaków `\r` i `\n`, a tematy zawierające znaki spoza ASCII są kodowane w RFC 2047 (`=?UTF-8?B?...?=`).
- **Ograniczenie zużycia pamięci**: Mapa wpisów rate limitera okresowo usuwa wygasłe klucze i posiada górny limit liczby śledzonych IP (np. `10000`), aby zapobiec wyczerpaniu pamięci przy rozproszonym floodzie.
- **Brak kolizji z istniejącym serwisem Chatwoot**: Domyślny port serwisu kontaktowego to `8788` (Chatwoot używa `8787`), a ścieżka to `/api/contact`.

## 6. Kryteria akceptacji

1. Wysłanie poprawnego formularza (takiego jak generuje `ContactModal` / `submitContactRequest`) na `POST /api/contact` zwraca `200 OK` z `{ "ok": true }`, `ContactModal` przechodzi w stan sukcesu (`Message sent`), a serwer SMTP otrzymuje wiadomość zaadresowaną na `CONTACT_TO` (domyślnie `hello@asyncode.ai`) z nagłówkiem `Reply-To` równym adresowi nadawcy oraz tematem zawierającym wybrany `topic`.
2. Niepoprawny payload (brak lub błędny `email`, pusta lub >5000 znaków `message`, nieznany `topic`, błędny JSON) zwraca `400 Bad Request`.
3. Metody inne niż `POST` (np. `GET`, `PUT`, `DELETE`) na `/api/contact` zwracają `405 Method Not Allowed` z `Allow: POST`; nieznane ścieżki zwracają `404`.
4. Payload przekraczający limit rozmiaru zwraca `413 Payload Too Large`, a przekroczenie limitu żądań z tego samego IP zwraca `429 Too Many Requests` z `Retry-After`.
5. Awaria połączenia, błąd SMTP lub timeout dostawcy poczty zwraca `502` lub `503` bez ujawniania wrażliwych szczegółów w ciele odpowiedzi.
6. Artefakty `deploy/nginx/contact.conf` i `deploy/systemd/asyncode-contact.service` są spójne z plikami Chatwoot i nie zaburzają routingu SPA.
7. `npm run typecheck`, `npm test` oraz `npm run build` przechodzą bez błędów.

## 7. Checklista ręcznego QA po wdrożeniu (dla operatora — poza zakresem automatycznych zadań Developera)

- [ ] Utworzyć `/etc/asyncode/contact.env` z prawdziwymi danymi SMTP (`chmod 0640`, `root:www-data`) i uruchomić `asyncode-contact.service`.
- [ ] Dodać `include /etc/nginx/snippets/contact.conf;` przed blokiem SPA fallback w vhost `asyncode.ai`, wykonać `sudo nginx -t && sudo systemctl reload nginx`.
- [ ] Wysłać testową wiadomość z modala kontaktowego na produkcji i potwierdzić wyświetlenie „Message sent” oraz dotarcie e-maila na `hello@asyncode.ai` z poprawnym `Reply-To`.
