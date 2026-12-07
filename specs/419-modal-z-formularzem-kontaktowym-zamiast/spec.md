# Specyfikacja: Modal z formularzem kontaktowym zamiast linków `mailto:hello@asyncode.ai`

**Feature branch:** `419-modal-z-formularzem-kontaktowym-zamiast`
**Status:** Gotowe do implementacji
**Język UI strony:** angielski (cała strona marketingowa asyncode.ai jest po angielsku — teksty modala również po angielsku)

## 1. Kontekst i cel

Strona marketingowa (SPA, React 18 + Vite) ma obecnie 5 miejsc, które otwierają klienta poczty przez `mailto:hello@asyncode.ai`:

| # | Plik | CTA | Obecny `href` |
|---|------|-----|---------------|
| 1 | `src/components/FinalCta.tsx` | „Book a live demo” | `mailto:hello@asyncode.ai?subject=asyncode.ai%20Live%20Demo%20Request` |
| 2 | `src/components/FinalCta.tsx` | „Contact us” | `CONTACT_MAILTO` (`mailto:hello@asyncode.ai`) |
| 3 | `src/components/Pricing.tsx` (plan Enterprise) | „Contact sales” | `mailto:hello@asyncode.ai?subject=asyncode.ai%20Enterprise%20Plan` |
| 4 | `src/components/Pricing.tsx` (panel company-wide automations) | „Talk to us about company-wide rollout →” | `COMPANY_AUTOMATION_MAILTO` |
| 5 | `src/pages/LegalPage.tsx` (`/terms`, `/privacy` — każde wystąpienie adresu w treści) | `hello@asyncode.ai` w tekście | `mailto:${LEGAL_CONTACT_EMAIL}` |

Cel: każde z tych miejsc otwiera wspólny, dostępny modal z krótkim formularzem (e-mail + wiadomość), a temat wynikający z klikniętego CTA jest przekazywany w tle do endpointu `POST /api/contact`.

## 2. User stories

### US1 — Kontakt przez modal zamiast klienta poczty (P1)
Jako odwiedzający stronę klikam „Book a live demo”, „Contact us”, „Contact sales”, „Talk to us about company-wide rollout” albo adres e-mail na stronie prawnej i zamiast otwarcia klienta poczty widzę modal z formularzem, w którym tytuł/podtytuł odpowiada klikniętemu CTA.

**Kryteria akceptacji**
- AC1.1: W wyrenderowanym DOM (strona główna, `/terms`, `/privacy`) nie istnieje żaden element z `href` zaczynającym się od `mailto:`.
- AC1.2: Każde z 5 CTA jest natywnym `<button type="button">` (zachowuje dotychczasowe klasy wizualne: `cta-btn`, `cta-btn-secondary`, `pricing-cta`, `legal-mail-link`) i ma `aria-haspopup="dialog"`.
- AC1.3: Kliknięcie otwiera modal z tematem zgodnym z mapowaniem:

| CTA | `topic` (wysyłany) | Nagłówek modala |
|-----|--------------------|-----------------|
| Book a live demo | `live-demo` | „Book a live demo” |
| Contact us | `general` | „Contact us” |
| Contact sales (Enterprise) | `enterprise` | „Enterprise plan” |
| Talk to us about company-wide rollout | `company-automation` | „Company-wide automation” |
| Adres e-mail na `/terms` / `/privacy` | `legal` | „Legal & privacy” |

### US2 — Walidacja i wysyłka formularza (P1)
Jako odwiedzający wpisuję e-mail i wiadomość, a formularz waliduje dane i wysyła je do backendu.

**Kryteria akceptacji**
- AC2.1: Pola: `Email` (`type="email"`, `autocomplete="email"`, wymagane, walidacja formatu) i `Message` (`<textarea>`, wymagane, po `trim()` niepuste, maks. 5000 znaków).
- AC2.2: Wysłanie pustego formularza lub z niepoprawnym e-mailem nie wywołuje `fetch`; przy polu pojawia się komunikat błędu (`aria-invalid="true"`, `aria-describedby` → element z komunikatem), fokus przechodzi do pierwszego błędnego pola. Formularz ma `noValidate` (walidacja własna, spójne komunikaty).
- AC2.3: Poprawny formularz wysyła `POST` na endpoint z `VITE_CONTACT_ENDPOINT` (domyślnie `/api/contact`), nagłówek `Content-Type: application/json`, body: `{ "email": string, "message": string, "topic": ContactTopic, "page": string }` (`page` = `window.location.pathname`). Timeout żądania: 10 s.
- AC2.4: W trakcie wysyłki przycisk ma stan „Sending…”, jest `disabled`, pola są zablokowane (`aria-busy` na formularzu); podwójne wysłanie jest niemożliwe.
- AC2.5: Odpowiedź `2xx` → stan sukcesu („Thanks — we'll get back to you within one business day.” lub podobny) z przyciskiem „Close”, który zamyka modal.
- AC2.6: Błąd sieci / timeout / odpowiedź nie-`2xx` → komunikat błędu w `role="alert"` z czytelną informacją i adresem `hello@asyncode.ai` jako zwykły, zaznaczalny tekst (NIE link `mailto:`), dane formularza pozostają w polach, można ponowić wysyłkę.

### US3 — Dostępność i spójność wizualna (P1)
**Kryteria akceptacji**
- AC3.1: Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` → nagłówek, `aria-describedby` → opis. Renderowany przez portal do `document.body`.
- AC3.2: Po otwarciu fokus trafia na pole e-mail; focus trap (Tab / Shift+Tab cyklicznie w obrębie modala); po zamknięciu fokus wraca na CTA, które otworzyło modal.
- AC3.3: Zamknięcie: `Escape`, kliknięcie w tło (backdrop — tylko gdy `mousedown` i `click` są na tle, żeby zaznaczanie tekstu nie zamykało modala), przycisk „×” (`aria-label="Close"`). W stanie wysyłania zamknięcie jest zablokowane.
- AC3.4: Podczas otwarcia modala przewijanie `body` jest zablokowane i przywracane po zamknięciu.
- AC3.5: Wygląd spójny z SPA: wyłącznie tokeny z `src/styles/tokens.css` (`--color-bg-card`, `--color-fg`, `--color-fg-muted`, `--brand-primary`, `--color-accent-success`, …), poprawny w trybie dark i light (`:root[data-theme='light']`); przyciski `cta-btn` / `cta-btn-secondary`.
- AC3.6: Responsywność: desktop — wyśrodkowany panel max ~520px; mobile (≤ 640px) — panel na pełną szerokość z marginesami, przewijalny w pionie (`max-height: calc(100dvh - …)`), bez poziomego overflow.
- AC3.7: `prefers-reduced-motion: reduce` wyłącza animacje wejścia.
- AC3.8: Formularz ponownie otwarty po zamknięciu startuje z czystym stanem (formularz `idle`, puste pola) — z wyjątkiem stanu błędu, który nie jest zachowywany.

## 3. Wymagania funkcjonalne

- **FR-001**: Usunąć wszystkie linki `mailto:` z `FinalCta.tsx`, `Pricing.tsx`, `LegalPage.tsx` i zastąpić je przyciskami otwierającymi wspólny modal.
- **FR-002**: Wspólny modal jest montowany raz, na poziomie `App` (obejmuje zarówno landing, jak i strony prawne), i otwierany przez kontekst React (`useContactModal().openContact(topic)`).
- **FR-003**: Temat (`ContactTopic`) jest przekazywany w tle w payloadzie — użytkownik nie wybiera go ręcznie (brak pola `select`).
- **FR-004**: Walidacja e-mail i wiadomości po stronie klienta (czysta funkcja, testowalna jednostkowo).
- **FR-005**: Endpoint konfigurowalny przez zmienną Vite `VITE_CONTACT_ENDPOINT` (fallback `/api/contact`, ten sam origin — zgodne z CSP `connect-src 'self'`).
- **FR-006**: Obsługa stanów `idle | submitting | success | error` z komunikatem fallback zawierającym `hello@asyncode.ai`.
- **FR-007**: Adres `hello@asyncode.ai` pozostaje widoczny jako tekst (strony prawne, notka „Direct engineering contact · hello@asyncode.ai” w Pricing) — tylko bez `mailto:`.

## 4. Poza zakresem

- Implementacja backendu `POST /api/contact` (serwer Node / proxy nginx / wysyłka e-mail) — SPA tylko konsumuje kontrakt opisany w AC2.3. Do czasu wdrożenia backendu użytkownik zobaczy stan błędu z adresem `hello@asyncode.ai` (zgodnie z wymaganiem o niedostępności backendu).
- CAPTCHA / rate-limiting (odpowiedzialność backendu).
- Pole „imię” / „firma” — zakres formularza ograniczony do e-mail + wiadomość.

## 5. Kontrakt API (dla backendu)

```
POST {VITE_CONTACT_ENDPOINT || /api/contact}
Content-Type: application/json

{ "email": "jane@company.com", "message": "…", "topic": "enterprise", "page": "/" }

2xx            → sukces (treść odpowiedzi ignorowana)
4xx / 5xx / sieć / timeout 10 s → stan błędu z fallbackiem hello@asyncode.ai
```
`topic ∈ { "general", "live-demo", "enterprise", "company-automation", "legal" }`.

## 6. Ręczna checklista QA (dla człowieka / etap `visual_ui_review` — NIE dla Developera)

- [ ] Modal w trybie dark i light: kontrast tekstu, pól, komunikatów błędu i sukcesu.
- [ ] Mobile (~375px) i desktop (≥1280px): brak poziomego scrolla, panel przewijalny przy otwartej klawiaturze ekranowej.
- [ ] Nawigacja klawiaturą: Tab/Shift+Tab w pętli, Escape zamyka, fokus wraca na CTA.
- [ ] Kliknięcie w tło zamyka; zaznaczenie tekstu w textarea z przeciągnięciem poza panel nie zamyka.
- [ ] Wszystkie 5 CTA (Final CTA ×2, Pricing ×2, `/terms` i `/privacy`) otwierają modal z poprawnym nagłówkiem.
- [ ] Przy braku backendu komunikat błędu zawiera `hello@asyncode.ai`, a wpisane dane nie znikają.

## 7. Uwagi

Załączone zrzuty ekranu (`.sfaas-attachments/zrzut-ekranu-1*.png`) przedstawiają panel innej aplikacji (płatności/faktury hotelowe) i nie dotyczą tego zadania — potraktowano je wyłącznie jako ogólną referencję estetyki ciemnego UI (zaokrąglone karty, pola z obramowaniem, wyraźny przycisk primary).
