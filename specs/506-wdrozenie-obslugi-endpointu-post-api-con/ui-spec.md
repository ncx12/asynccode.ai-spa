# Kontrakt UI/UX: Wdrożenie obsługi endpointu `POST /api/contact`

- **Feature Branch**: `506-wdrozenie-obslugi-endpointu-post-api-con`
- **UI Scope**: `NO` (zadanie backendowo-wdrożeniowe; istniejący komponent `src/components/contact/ContactModal.tsx` oraz arkusz `src/styles/contact-modal.css` **nie wymagają modyfikacji**)
- **Cel kontraktu**: Udokumentowanie wiążącego kontraktu istniejącego interfejsu `ContactModal` oraz precyzyjnego mapowania odpowiedzi HTTP z nowego serwisu `server/contact.mjs` (`POST /api/contact`) na stany UI, komunikaty micro-copy i wymagania dostępności, aby zapewnić pełną zgodność end-to-end i zero regresji wizualnych.

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Interfejs formularza kontaktowego jest już w pełni zaimplementowany w `src/components/contact/ContactModal.tsx`, `src/components/contact/ContactModalProvider.tsx` oraz `src/styles/contact-modal.css` w oparciu o centralny system tokenów CSS w `src/styles/tokens.css`. **ZAKAZ wprowadzania obcych bibliotek UI, nadpisywania stylów inline oraz modyfikowania istniejących klas i tokenów.**

### Komponenty bazowe (do zachowania bez zmian)
- `src/components/contact/ContactModal.tsx` — portalowy modal dialogowy (`createPortal(..., document.body)`) obsługujący 5 tematów (`CONTACT_TOPICS` z `src/lib/contactForm.ts`).
- `src/components/contact/ContactModalProvider.tsx` — kontekst zarządzający otwieraniem modala i przywracaniem fokusu na element wyzwalający po zamknięciu.
- `src/components/icons/StrokeIcon.tsx` — spójna rodzina ikon wektorowych (`viewBox="0 0 24 24"`, `stroke="currentColor"`, `strokeWidth={1.5}`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `aria-hidden="true"`).
- Globalne klasy przycisków projektu: `.cta-btn` (Primary CTA), `.cta-btn-secondary` (Secondary CTA) oraz `.section-eyebrow`.

### Tokeny kolorystyczne (Dark Mode domyślny oraz Light Mode `:root[data-theme='light']`)

| Rola wizualna | Token CSS (`src/styles/tokens.css`) | Dark Mode (domyślny) | Light Mode (`[data-theme='light']`) |
| --- | --- | --- | --- |
| Tło modala (karta) | `--color-bg-card` | `#18181b` | `#ffffff` |
| Tło pól formularza | `--color-bg-soft` | `#09090b` | `#f8fafc` |
| Hover powierzchni (zamknij) | `--color-bg-card-hover` | `#27272a` | `#f1f5f9` |
| Tekst główny | `--color-fg` | `#ffffff` | `#0f172a` |
| Tekst drugorzędny / linki | `--color-fg-muted` | `#e4e4e7` | `#334155` |
| Tekst pomocniczy / opis / licznik | `--color-fg-subtle` | `rgba(228, 228, 231, 0.78)` | `rgba(51, 65, 85, 0.78)` |
| Obramowanie bazowe (`1px`) | `--color-border` | `#27272a` | `#e5e7eb` |
| Obramowanie hover | `--color-border-hover` | `#71717a` | `#cbd5e1` |
| Focus ring akcentu marki | `--brand-primary` / `--color-accent-brand-soft` | `#2f5bff` / `rgba(142, 162, 255, 0.14)` | `#2f5bff` / `rgba(47, 91, 255, 0.1)` |
| Sukces (ikona `Message sent`) | `--color-accent-success-on-soft` / `--color-accent-success-soft` | `#4ade80` / `rgba(74, 222, 128, 0.14)` | `#166534` / `rgba(21, 128, 61, 0.1)` |
| Ostrzeżenie (licznik ≥ 4500 znaków) | `--color-accent-warning` | `#fbbf24` | `#b45309` |
| Błąd / walidacja / alert | `--color-accent-danger` / `--color-accent-danger-soft` | `#f87171` / `rgba(248, 113, 113, 0.12)` | `#b91c1c` / `rgba(185, 28, 28, 0.08)` |

### Typografia, spacing, promienie i cienie
- **Fonty**: `--font-stack` (`Inter, Geist, system-ui, ...`) dla etykiet, pól i treści; `--font-mono` (`JetBrains Mono, ui-monospace, ...`) z `font-variant-numeric: tabular-nums` dla licznika znaków `.contact-modal__counter`.
- **Skala typograficzna**: `--text-h3` (`clamp(16px, 2vw, 20px)`, `font-weight: 600`, `--lh-subhead: 1.25`), `--text-body` (`16px`), `--text-small` (`14px`, `--lh-body: 1.65`), `--text-xs` (`12px`), `--text-eyebrow` (`11px`).
- **Siatka odstępów (`4px`/`8px`)**: `--space-4`, `--space-8`, `--space-12`, `--space-16`, `--space-20`, `--space-24`, `--space-32`, `--space-40`.
- **Promienie zaokrągleń**: `--radius-lg` (`16px`) dla panelu `.contact-modal__panel`, `--radius-sm` (`8px`) dla pól `.contact-modal__input` i banera `.contact-modal__alert`, `--radius-pill` (`9999px`) dla przycisku zamknięcia i ikony sukcesu.
- **Cienie i przejścia**: `--shadow-visual` (Dark) / `0 0 0 1px var(--color-border), 0 24px 56px rgba(15, 23, 42, 0.18)` (Light), `--transition-fast` (`150ms ease-out`), `--transition-mid` (`200ms ease-out`).

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

### Hierarchia akcji CTA (1 Primary CTA na ekran)
- **Primary CTA**:
  - W stanie formularza: przycisk `Send message` (`type="submit"`, klasa `.cta-btn.contact-modal__btn`) — jedyny wyróżniony akcent pierwszorzędny.
  - W stanie sukcesu: przycisk `Close` (`type="button"`, klasa `.cta-btn.contact-modal__btn`) — jedyna akcja zamykająca po zakończeniu zadania.
- **Secondary / Ghost CTA**:
  - Przycisk `Cancel` (`type="button"`, klasa `.cta-btn-secondary.contact-modal__btn`) umieszczony po lewej stronie od `Send message` na Desktopie (i poniżej na Mobile).
  - Przycisk ikonowy zamknięcia `×` (`.contact-modal__close`, `44x44px`, styl ghost bez obramowania, prawy górny róg panelu).
- **Destructive CTA**: Brak akcji niszczących w modalu.

### Struktura komponentu (Component Tree / Wireframe)

```text
ContactModal (backdrop .contact-modal [data-state="idle|submitting|success|error"])
└── .contact-modal__panel (role="dialog", aria-modal="true", max-width: 520px)
    ├── <header class="contact-modal__header">
    │   ├── span.section-eyebrow.contact-modal__eyebrow ("Contact")
    │   ├── h2#contact-modal-title ({topicMeta.title})
    │   ├── p#contact-modal-desc ({topicMeta.description})
    │   └── button.contact-modal__close (aria-label="Close", StrokeIcon 20px)
    │
    ├── [status === 'success'] .contact-modal__success (role="status")
    │   ├── span.contact-modal__success-icon (48x48px, StrokeIcon 24px check)
    │   ├── h3.contact-modal__success-title ("Message sent")
    │   ├── p.contact-modal__success-text ("Thanks — we'll get back to you at {submittedEmail}...")
    │   └── button.cta-btn ("Close")
    │
    └── [status !== 'success'] <form class="contact-modal__form" noValidate>
        ├── [status === 'error'] p.contact-modal__alert (role="alert", StrokeIcon 18px)
        ├── .contact-modal__field (Email: <label> + <input type="email"> + opcjonalny .contact-modal__error)
        ├── .contact-modal__field (Message: <label> + licznik 0 / 5000 + <textarea rows={5}> + opcjonalny .contact-modal__error)
        └── <footer class="contact-modal__footer">
            ├── p.contact-modal__privacy ("We only use your email to reply. Privacy Policy")
            └── .contact-modal__actions (Cancel [secondary] | Send message [primary])
```

### Geometria ikon SVG
Wszystkie ikony w modalu pochodzą z komponentu `src/components/icons/StrokeIcon.tsx` (`viewBox="0 0 24 24"`, jednolity obrys `strokeWidth={1.5}`, `stroke="currentColor"`):
- Zamknięcie (`×`): `size={20}` — dwie czyste ścieżki diagonalne.
- Sukces (`✓`): `size={24}` — pojedyncza ścieżka `M20 6 9 17l-5-5` w okręgu `48x48px`.
- Alert błędu: `size={18}` — okrąg z wykrzyknikiem.
- Błąd walidacji pola: `size={16}` — okrąg z ikoną informacji.

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness) oraz Kontrakt API

Frontendowy klient `submitContactRequest` (`src/lib/contactForm.ts`) wysyła `POST /api/contact` z nagłówkiem `Content-Type: application/json`, payloadem `{ email, message, topic, page }` i timeoutem `10000 ms` (`CONTACT_REQUEST_TIMEOUT_MS`). Zwraca `{ ok: true }` dla każdego statusu `2xx` (`res.ok`) oraz `{ ok: false }` dla dowolnego statusu `4xx`/`5xx`, błędu sieci lub timeoutu.

| Stan UI | Wyzwalacz (Frontend + Backend `POST /api/contact`) | Zachowanie wizualne i interakcyjne |
| --- | --- | --- |
| **1. Loading / Pending** (`data-state="submitting"`) | Kliknięcie `Send message` po przejściu walidacji klienckiej; oczekiwanie na odpowiedź z `POST /api/contact` (timeout backendu SMTP `8000 ms` < `proxy_read_timeout 10s` i `CONTACT_REQUEST_TIMEOUT_MS 10000 ms`, aby odpowiedź błędu zdążyła dotrzeć przed przerwaniem po stronie klienta). | `aria-busy="true"` na formularzu; pola `email`, `message` oraz przyciski `Send message`, `Cancel` i `Close` są `disabled` (blokada podwójnej wysyłki i zamknięcia modala przez `Escape`/backdrop); na przycisku Primary wyświetla się `.contact-modal__spinner` + tekst `Sending…` (przy `prefers-reduced-motion: reduce` spinner jest ukryty, tekst pozostaje). |
| **2. Empty / Initial** (`data-state="idle"`) | Otwarcie modala dla dowolnego `topic` (`general`, `live-demo`, `enterprise`, `company-automation`, `legal`). | Puste pola `email` i `message` z kontekstowymi placeholderami z `CONTACT_TOPICS`; licznik znaków `0 / 5000`; fokus automatycznie ustawiony na polu `Email`. |
| **3. Error / Validation** (`data-state="idle"` z błędami pól lub `data-state="error"`) | **Walidacja kliencka**: pusty/niepoprawny email lub pusta/za długa wiadomość (`> 5000` znaków).<br>**Błąd API / sieci**: `POST /api/contact` zwraca `400`, `405`, `413`, `429`, `502`, `503` lub upływa timeout. | **Błędy pól**: czerwona ramka `--color-accent-danger`, `aria-invalid="true"`, inline komunikat `.contact-modal__error` pod polem, fokus na pierwsze błędne pole, czyszczenie błędu na bieżąco podczas edycji.<br>**Błąd wysyłki**: baner `.contact-modal__alert` (`role="alert"`) na górze formularza z komunikatem ponowienia i adresem `hello@asyncode.ai`, zachowanie wpisanych danych w polach (bez utraty treści), przywrócenie fokusu na przycisk `Send message` umożliwiający ponowienie.<br>**Wymóg bezpieczeństwa backendu**: odpowiedzi `4xx`/`5xx` zwracają wyłącznie czysty JSON bez hosta SMTP, haseł, stack trace i surowych błędów serwera pocztowego. |
| **4. Populated / Success / Overflow** (`data-state="success"` oraz długie wartości) | **Sukces**: `POST /api/contact` zwraca `200 OK` z `{ "ok": true }`.<br>**Overflow**: bardzo długi `email` (do 254 znaków), długi tekst `message` (do 5000 znaków) lub długi `topicMeta.title`. | **Sukces**: zamiana formularza na widok `.contact-modal__success` (`role="status"`) z ikoną check, nagłówkiem `Message sent`, potwierdzeniem adresu `submittedEmail` i przyciskiem `Close` (automatyczny fokus).<br>**Overflow**: `min-width: 0` na polach, `overflow-wrap: anywhere` na tytule, opisie, alercie i `submittedEmail`; licznik znaków zmienia kolor na `--color-accent-warning` od `4500` znaków; `textarea` ograniczona do `max-height: 320px` z pionowym przewijaniem; cały panel ma `max-height: calc(100dvh - 2 * var(--space-24))` i `overflow-y: auto`. |

---

## 4. Responsywność (Desktop `1440x900` & Mobile `390x844`)

Układ jest w pełni responsywny bez sztywnych szerokości wykraczających poza viewport:

- **Desktop (`1440x900`, `> 640px`)**:
  - Modal wycentrowany wertykalnie i horyzontalnie (`place-items: center`), padding kontenera `--space-24`.
  - Panel: `width: 100%; max-width: 520px; padding: var(--space-32); gap: var(--space-24)`.
  - Stopka `.contact-modal__footer`: układ poziomy z `flex-wrap: wrap` — po lewej nota o prywatności, po prawej grupa akcji `.contact-modal__actions` (`Cancel` + `Send message`).
- **Mobile (`390x844`, `@media (max-width: 640px)`)**:
  - Modal zakotwiczony u dołu ekranu w stylu bottom-sheet (`place-items: end center`), z uwzględnieniem `env(safe-area-inset-bottom)` i paddingiem `--space-16`.
  - Panel: `max-width: none; width: 100%; padding: var(--space-24); max-height: calc(100dvh - 2 * var(--space-16))`.
  - Stopka przechodzi w układ kolumnowy (`flex-direction: column; align-items: stretch`); przyciski akcji zajmują `width: 100%` w kolejności `flex-direction: column-reverse` (Primary `Send message` na górze, Secondary `Cancel` poniżej), a nota o prywatności znajduje się pod przyciskami (`order: 2; text-align: center`).
- **Niskie viewporty (`@media (max-height: 560px)`)**:
  - Wyrównanie `place-items: start center` z przewijaniem wewnętrznym, aby górna krawędź i przycisk `Close` były zawsze dostępne.
- **Skalowalność ikon SVG**:
  - `StrokeIcon` zachowuje ostrość wektorową we wszystkich używanych rozmiarach (`16px`, `18px`, `20px`, `24px`) na ekranach HiDPI i standardowych.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- **Kontrast WCAG AA/AAA (Light & Dark Mode)**:
  - Wszystkie tokeny z `src/styles/tokens.css` spełniają min. `4.5:1` względem tła karty (`--color-accent-danger`: ~6.2:1 Dark / ~6.5:1 Light; `--color-accent-success-on-soft`: 7.64:1 Dark / 6.23:1 Light; `--color-accent-warning`: 10.61:1 Dark / 5.02:1 Light).
  - Obsługa trybu wysokiego kontrastu (`@media (forced-colors: active)` wymusza `border-color: CanvasText` dla panelu, pól i alertu).
- **Semantyka ARIA i etykiety**:
  - Kontener dialogu: `role="dialog"`, `aria-modal="true"`, `aria-labelledby="contact-modal-title"`, `aria-describedby="contact-modal-desc"`.
  - Każde pole ma powiązany `<label htmlFor="...">`, `aria-required="true"`, `aria-invalid="true"` w stanie błędu oraz `aria-describedby` wskazujące na licznik i/lub komunikat błędu.
  - Przycisk ikonowy zamknięcia posiada `aria-label="Close"`; wszystkie ikony `StrokeIcon` mają `aria-hidden="true"`.
  - Komunikaty dynamiczne używają regionów live: `role="alert"` dla błędu wysyłki i `role="status"` dla potwierdzenia `Message sent`.
- **Obsługa klawiatury i focus management**:
  - Pełny **focus trap** (`Tab` / `Shift+Tab` zapętlony wewnątrz panelu modala).
  - `Escape` zamyka modal (zablokowane podczas `submitting`, by zapobiec przypadkowemu przerwaniu feedbacku).
  - `Enter` w polu `Email` wysyła formularz; w `textarea` wstawia nową linię.
  - Wyraźny pierścień `:focus-visible` (`border-color: var(--brand-primary)` + `box-shadow: 0 0 0 3px var(--color-accent-brand-soft)`).
  - Po zamknięciu modala `ContactModalProvider` przywraca fokus na element, który otworzył dialog (`trigger.focus({ preventScroll: true })`).
  - Blokada przewijania tła (`document.body.style.overflow = 'hidden'`) z kompensacją szerokości paska przewijania (`paddingRight`), eliminująca przeskok layoutu.

---

## 6. Kontrakt Micro-copy

Język interfejsu projektu `asyncode.ai` to **angielski**. Wszystkie teksty UI w `ContactModal.tsx` i `contactForm.ts` są zamrożone; backend `server/contact.mjs` musi używać spójnych etykiet tematów oraz zwięzłych, pozbawionych żargonu technicznego komunikatów JSON.

### Teksty UI modala (bez zmian w frontendzie)
- **Eyebrow**: `Contact`
- **Etykiety pól**: `Email`, `Message`
- **Placeholder email**: `you@company.com`
- **Przyciski**: `Send message` (stan `submitting`: `Sending…`), `Cancel`, `Close`
- **Nota prywatności**: `We only use your email to reply. Privacy Policy` (link `/privacy`)
- **Walidacja kliencka**:
  - `Email is required.`
  - `Please enter a valid email address.`
  - `Message is required.`
  - `Message is too long (max 5000 characters).`
- **Stan sukcesu**:
  - Nagłówek: `Message sent`
  - Treść: `Thanks — we'll get back to you at {submittedEmail} within one business day.`
- **Stan błędu wysyłki**:
  - `We couldn't send your message right now. Please try again, or email us directly at hello@asyncode.ai.`

### Mapowanie `topic` → temat wiadomości e-mail (Backend `server/contact.mjs`)
Backend musi mapować identyfikator `topic` na odpowiadającą mu etykietę z `CONTACT_TOPICS` (`src/lib/contactForm.ts`), aby temat e-maila (`Subject`) był czytelny dla zespołu odbiorczego:

| `topic` | Etykieta z `CONTACT_TOPICS` | Przykładowy `Subject` e-maila |
| --- | --- | --- |
| `general` | `Contact us` | `[asyncode.ai] Contact us (general)` |
| `live-demo` | `Book a live demo` | `[asyncode.ai] Book a live demo (live-demo)` |
| `enterprise` | `Enterprise plan` | `[asyncode.ai] Enterprise plan (enterprise)` |
| `company-automation` | `Company-wide automation` | `[asyncode.ai] Company-wide automation (company-automation)` |
| `legal` | `Legal & privacy` | `[asyncode.ai] Legal & privacy (legal)` |

### Komunikaty błędów JSON zwracane przez backend (bez żargonu i wycieku danych)
- `400 Bad Request` (walidacja): `{ "ok": false, "error": "Validation failed.", "fields": { ... } }`
- `405 Method Not Allowed`: `{ "ok": false, "error": "Method not allowed." }` (z nagłówkiem `Allow: POST`)
- `413 Payload Too Large`: `{ "ok": false, "error": "Payload too large." }`
- `429 Too Many Requests`: `{ "ok": false, "error": "Too many requests. Please try again later." }` (z nagłówkiem `Retry-After`)
- `502 Bad Gateway` / `503 Service Unavailable`: `{ "ok": false, "error": "Unable to send message right now." }`

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

Prompt użytkownika dotyczy wyłącznie uruchomienia realnego dostarczania wiadomości dla istniejącego modala i **nie wprowadza zmian wizualnych ani redesignu**. Obowiązuje więc zachowanie natywnego dla projektu stylu **Simple & Modern / Monochromatic Dark Enterprise** (oraz jego odpowiednika Light Mode) z `src/styles/tokens.css`:

- **Siatka `4px`/`8px` i wyrównanie optyczne**: Wszystkie marginesy, paddingi i odstępy w `src/styles/contact-modal.css` opierają się na tokenach `--space-4`..`--space-40`; ikony w komunikatach błędu i alertach mają `margin-top: 2px` dla wyrównania optycznego z pierwszą linią tekstu, a cel dotykowy przycisku `Close` i pól formularza wynosi min. `44px`.
- **Skala typograficzna i `tabular-nums`**: Opis modala ograniczony jest do `max-width: 60ch`, tekst sukcesu do `max-width: 44ch` (optymalna szerokość czytania), a dynamiczny licznik znaków (`0 / 5000`) stosuje `--font-mono` z `font-variant-numeric: tabular-nums`, co zapobiega drganiu cyfr podczas pisania.
- **Harmonia kolorystyczna `60-30-10` i gradacja powierzchni**:
  - `60%` dominujące neutralne tło (`--color-bg-card`),
  - `30%` wtórne powierzchnie pól (`--color-bg-soft`) oddzielone subtelnym obramowaniem `1px solid var(--color-border)`,
  - `10%` oszczędnie dozowany akcent marki (`--brand-primary` na focusie i Primary CTA) oraz semantyczne akcenty stanów (sukces, ostrzeżenie, błąd).
- **Spójna ikonografia i dyskretne mikro-interakcje**: Jedna rodzina `StrokeIcon` (`strokeWidth={1.5}`), krótkie przejścia `150–200ms ease-out` oraz pełne poszanowanie `@media (prefers-reduced-motion: reduce)`.
