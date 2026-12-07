Wdrożyłem rozwiązanie dla zadania „Modal z formularzem kontaktowym zamiast linków mailto:hello@asyncode.ai”:

### Co zostało naprawione i dodane

1. **Logika formularza kontaktowego i kontrakt tematów** (`src/lib/contactForm.ts`, `src/vite-env.d.ts`, `tests/contact-form.test.ts`)

   - Zdefiniowano typ `ContactTopic`, mapę `CONTACT_TOPICS` (tytuły, opisy i placeholdery zgodne z AC1.3 i `ui-spec.md`), stałe `CONTACT_ENDPOINT`, `CONTACT_MESSAGE_MAX_LENGTH` oraz `CONTACT_REQUEST_TIMEOUT_MS`.
   - Zaimplementowano walidację `validateContactForm` oraz wysyłkę `submitContactRequest` (POST JSON z `AbortController` i timeoutem 10 s).
   - Pokryto logikę testami jednostkowymi (10 testów przechodzących).

2. **Provider kontekstu i komponent modala kontaktowego** (`src/components/contact/ContactModalProvider.tsx`, `src/components/contact/ContactModal.tsx`, `tests/contact-modal.test.tsx`)

   - Utworzono `ContactModalProvider` oraz hook `useContactModal()` z bezpiecznym domyślnym no-op `openContact`, zapamiętywaniem aktywnego elementu-wyzwalacza i przywracaniem fokusu po zamknięciu oraz resetem stanu modala przy każdym otwarciu poprzez `key`.
   - Utworzono `ContactModal` renderowany przez `createPortal` do `document.body` z pełnymi atrybutami dostępności (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`), przyciskiem zamknięcia `×` (`aria-label="Close"`), formularzem `noValidate` (pola `Email` i `Message` z licznikiem znaków i walidacją przy polach z `aria-invalid`/`aria-describedby` oraz przeniesieniem fokusu na pierwsze błędne pole).
   - Zaimplementowano obsługę wszystkich stanów (`idle`, `submitting`, `success`, `error`): blokadę pól/przycisków i komunikat `Sending…` z zablokowanym zamykaniem w trakcie wysyłki, widok sukcesu (`role="status"`) z przyciskiem `Close` oraz alert błędu (`role="alert"`) wyświetlający `CONTACT_EMAIL` jako zwykły tekst (bez `mailto:`) z zachowaniem wpisanych danych.
   - Zaimplementowano obsługę `Escape`, kliknięcia w backdrop (wyłącznie gdy `mousedown` i `click` nastąpią na tle), focus trap (`Tab` / `Shift+Tab`), początkowy fokus na polu e-mail oraz blokadę scrolla `document.body` z przywracaniem poprzednich stylów.
   - Dodano zestaw 8 testów integracyjnych w `tests/contact-modal.test.tsx` (z mockiem `fetch`), wszystkie przechodzą.
