Wdrożyłem rozwiązanie dla zadania „Wdrożenie obsługi endpointu POST /api/contact dla formularza kontaktowego”:

### Co zostało naprawione i dodane

1. **Bez-zależnościowy klient SMTP** (`server/contact-smtp.mjs`)

   - Zaimplementowano moduł `server/contact-smtp.mjs` oparty wyłącznie na wbudowanych modułach Node.js (`node:net`, `node:tls`, `node:crypto`), eksportujący `sendSmtpMail(config, message)` oraz klasę błędu `SmtpDeliveryError` z flagą `transient` rozróżniającą błędy przejściowe (timeouty, odpowiedzi `4xx`) od trwałych (`5xx`, błędy połączenia/walidacji).
   - Dodano obsługę bezpośredniego TLS (SMTPS), automatycznego uaktualnienia `STARTTLS` (wymaganego domyślnie dla portu `587`), wieloliniowych odpowiedzi SMTP, opcjonalnej autoryzacji `AUTH PLAIN` z fallbackiem do `AUTH LOGIN` oraz globalnego timeoutu sesji z gwarantowanym zamknięciem gniazda.
   - Zastosowano formatowanie RFC 5322 (`From`, `To`, `Reply-To`, `Subject`, `Date`, `Message-ID`, `MIME-Version`, `Content-Type: text/plain; charset=utf-8`), kodowanie tematu spoza ASCII w RFC 2047 UTF-8 Base64, dot-stuffing treści `DATA` (RFC 5321 §4.5.2) oraz rygorystyczną walidację nagłówków i adresów kopertowych przeciwko wstrzykiwaniu znaków `CR`/`LF`/`NUL`.
