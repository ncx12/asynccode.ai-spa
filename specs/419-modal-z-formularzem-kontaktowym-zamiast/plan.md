# Plan techniczny: Modal z formularzem kontaktowym

**Spec:** `specs/419-modal-z-formularzem-kontaktowym-zamiast/spec.md`
**Stack:** React 18 + TypeScript + Vite 5, Vitest + jsdom, czysty CSS z tokenami (`src/styles/tokens.css`). Brak bibliotek UI/form — i tak zostaje (zero nowych zależności).

## 1. Analiza Code Graph

| Moduł | Rola w zadaniu | Decyzja |
|-------|----------------|---------|
| `src/components/FinalCta.tsx` (68 l.) | 2× mailto | zamiana `<a>` → `<button>` + `openContact()` |
| `src/components/Pricing.tsx` (**1046 l. — powyżej progu filaru 8**) | `PricingCta.href` mailto (Enterprise), `COMPANY_AUTOMATION_MAILTO` | tylko cienkie podpięcie: rozszerzenie `PricingCta` o opcjonalny `contactTopic`, render `<button>` gdy ustawiony; **żadnej nowej logiki w tym pliku** |
| `src/pages/LegalPage.tsx` | `renderWithContactLink()` → `<a mailto>` | ta sama funkcja renderuje `<button class="legal-mail-link">` |
| `src/constants/navigation.ts` (używany przez 5) | `CONTACT_EMAIL`, `CONTACT_MAILTO` | `CONTACT_EMAIL` reużyty (fallback w komunikacie błędu), `CONTACT_MAILTO` usunięty (jedynym konsumentem jest `FinalCta`) |
| `src/constants/legal.ts` | `LEGAL_CONTACT_EMAIL` | bez zmian (dalej dzieli tekst na fragmenty) |
| `src/App.tsx` | korzeń; renderuje `LandingPage` lub `LegalPage` + `CookieConsentBanner` | montaż `ContactModalProvider` wokół obu tras |
| `src/lib/chatwoot.ts` | wzorzec `import.meta.env.VITE_*` z fallbackiem, `fetch` z timeoutem | wzorzec skopiowany koncepcyjnie dla `VITE_CONTACT_ENDPOINT` |
| `src/components/CookieConsentBanner.tsx` | wzorzec: komponent importuje własny CSS (`../styles/cookie-consent.css`), zarządzanie fokusem w `useLayoutEffect` | ten sam wzorzec dla `contact-modal.css` |
| `deploy/nginx/csp-google.conf` | CSP `connect-src 'self'` | domyślny endpoint same-origin → bez zmian w CSP |

Nie istnieje żaden modal/dialog ani formularz w repo — nic do reużycia poza tokenami i klasami `cta-btn` / `cta-btn-secondary` (`src/styles/sections.css`).

## 2. Drabinka decyzyjna (filar 2)

1. **Potrzebne?** Tak — FR-001…FR-007.
2. **Istnieje?** Brak modala/formularza. Reużywamy: `CONTACT_EMAIL`, tokeny kolorów, klasy przycisków, wzorzec env z `chatwoot.ts`.
3. **Natywne API:** `fetch` + `AbortController` (timeout), `createPortal` z `react-dom`, natywna walidacja formatu nie (spójne komunikaty) — prosty regex. **Natywny `<dialog>.showModal()` odrzucony**: jsdom 25 go nie implementuje (testy wymagałyby polyfilli), a Escape/backdrop/restore-focus i tak trzeba obsłużyć ręcznie dla spójnego zachowania.
4. **Zainstalowane zależności:** tylko React — wystarcza.
5. **Nowy kod:** 1 moduł logiki (`src/lib/contactForm.ts`), 2 komponenty (`ContactModalProvider`, `ContactModal`), 1 plik CSS.

## 3. Architektura

```
App
└── ContactModalProvider            (context: { openContact(topic) })
    ├── LandingPage
    │   ├── Pricing  ──── useContactModal().openContact('enterprise' | 'company-automation')
    │   └── FinalCta ──── useContactModal().openContact('live-demo' | 'general')
    ├── LegalPage    ──── useContactModal().openContact('legal')
    ├── CookieConsentBanner
    └── ContactModal (portal → document.body, renderowany tylko gdy topic !== null)
```

### 3.1 `src/lib/contactForm.ts` — czysta logika (bez Reacta)
```ts
export type ContactTopic = 'general' | 'live-demo' | 'enterprise' | 'company-automation' | 'legal';
export const CONTACT_TOPICS: Record<ContactTopic, { title: string; description: string }>;
export const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact';
export const CONTACT_MESSAGE_MAX_LENGTH = 5000;
export const CONTACT_REQUEST_TIMEOUT_MS = 10_000;

export interface ContactFormValues { email: string; message: string }
export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;
export function validateContactForm(values: ContactFormValues): ContactFormErrors;
  // email: trim; pusty → "Enter your email address."; regex /^[^\s@]+@[^\s@]+\.[^\s@]+$/ → "Enter a valid email address."
  // message: trim; pusty → "Enter a message."; > MAX → "Keep your message under 5000 characters."

export interface ContactRequestPayload extends ContactFormValues { topic: ContactTopic; page: string }
export async function submitContactRequest(
  payload: ContactRequestPayload,
  options?: { endpoint?: string; fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<{ ok: true } | { ok: false }>;
  // POST JSON, credentials: 'same-origin', AbortController + setTimeout; 2xx → ok; reszta / throw → {ok:false}. Nigdy nie rzuca.
```
Typ `ImportMetaEnv` rozszerzony w `src/vite-env.d.ts` o `readonly VITE_CONTACT_ENDPOINT?: string`.

### 3.2 `src/components/contact/ContactModalProvider.tsx`
- `ContactModalContext` z wartością domyślną `{ openContact: () => {} }` — dzięki temu `Pricing` renderowany samodzielnie w `tests/pricing-glow.test.tsx` i `tests/sales-sections.test.tsx` nie wymaga providera (brak crasha, przyciski po prostu nic nie robią).
- Stan: `topic: ContactTopic | null`; `openContact(topic)` zapamiętuje `document.activeElement` jako `returnFocusRef` i ustawia temat; `close()` zeruje temat i w `useEffect` przywraca fokus na zapamiętany element.
- Eksport: `ContactModalProvider`, `useContactModal()`.
- Renderuje `{topic && <ContactModal key={openCount} topic={topic} onClose={close} />}` — `key` gwarantuje czysty stan przy każdym otwarciu (AC3.8).

### 3.3 `src/components/contact/ContactModal.tsx`
- `createPortal(…, document.body)`: `div.contact-modal` (backdrop, `onMouseDown`/`onClick` — zamyka tylko, gdy oba zdarzenia miały `target === currentTarget`) → `div.contact-modal__panel[role=dialog][aria-modal=true][aria-labelledby][aria-describedby]`.
- Stan lokalny: `values`, `errors`, `status: 'idle' | 'submitting' | 'success' | 'error'`.
- Efekty: (a) fokus na `#contact-email` po montażu; (b) `keydown` na `document`: `Escape` → `onClose()` (o ile `status !== 'submitting'`), `Tab` → focus trap (lista fokusowalnych elementów w panelu, zawijanie first/last); (c) `document.body.style.overflow = 'hidden'` z przywróceniem poprzedniej wartości w cleanup.
- Submit: `preventDefault` → `validateContactForm` → przy błędach `setErrors` + fokus na pierwsze błędne pole → inaczej `submitting` → `submitContactRequest({ ...trimmed, topic, page: window.location.pathname })` → `success` / `error`. Ochrona przed `setState` po odmontowaniu (flaga `mounted` ref).
- Widok `success`: ikona ✓ (`StrokeIcon` nie jest wymagany — wystarczy znak tekstowy `aria-hidden`), nagłówek „Message sent”, tekst, przycisk `Close` (`cta-btn`) z fokusem.
- Widok `error`: `<p role="alert" class="contact-modal__alert">We couldn't send your message right now. Please try again or email us directly at <strong>hello@asyncode.ai</strong>.</p>` — adres z `CONTACT_EMAIL`, bez `mailto:`.
- Identyfikatory stałe (`contact-modal-title`, `contact-email`, `contact-message`, `contact-email-error`, `contact-message-error`) — w danym momencie istnieje tylko jeden modal.
- Komponent < ~220 linii; jeśli przekroczy, focus-trap wydzielić do `src/hooks/useFocusTrap.ts` (decyzja Developera, nie osobny task).

### 3.4 `src/styles/contact-modal.css` (import w `ContactModal.tsx`)
- `.contact-modal` fixed inset 0, `z-index` powyżej topbara i cookie bannera (sprawdzić aktualne wartości w `globals.css` / `cookie-consent.css`), backdrop `color-mix(in srgb, var(--color-bg) 72%, transparent)` + `backdrop-filter: blur(6px)`.
- `.contact-modal__panel`: `background: var(--color-bg-card)`, `color: var(--color-fg)`, border `var(--color-topbar-rest-border)` lub odpowiednik tokenowy, `border-radius` zgodny z kartami pricing, `max-width: 520px`, `max-height: calc(100dvh - 32px)`, `overflow-y: auto`.
- Pola: `.contact-modal__input` (tło `var(--color-bg-soft)`, focus ring `var(--brand-primary)`), stan `[aria-invalid='true']` → kolor błędu (nowy token `--color-accent-danger` w `tokens.css` dla dark i light, jeśli brak istniejącego).
- `@media (max-width: 640px)` — panel na pełną szerokość z `margin: 16px`, przyciski full-width.
- `@media (prefers-reduced-motion: reduce)` — `animation: none`.
- Light mode: wyłącznie przez tokeny (automatycznie przez `:root[data-theme='light']`); tylko gdy potrzebne — dodatkowe nadpisania pod `:root[data-theme='light'] .contact-modal…`.
- Reset dla `button.legal-mail-link` (wygląd linku: `background: none; border: 0; padding: 0; font: inherit; color: inherit; text-decoration: underline; cursor: pointer`) w `src/styles/legal.css`; sprawdzić, że `.cta-btn` / `.cta-btn-secondary` w `sections.css` wyglądają identycznie na `<button>` (dodać `font: inherit; cursor: pointer; border` jeśli brak).

## 4. Zmiany w konsumentach (Blast radius — filar 4)

- **`Pricing.tsx`**: `PricingCta` → `{ label; variant; href?: string; contactTopic?: ContactTopic }` (dokładnie jedno z dwóch). Enterprise CTA: `contactTopic: 'enterprise'`. Render w `.pricing-actions`: `cta.contactTopic ? <button type="button" aria-haspopup="dialog" …same classes, aria-describedby> : <a …>`. Panel company-wide: `<button type="button" className="cta-btn" onClick={() => openContact('company-automation')}>`. Usunąć eksport `COMPANY_AUTOMATION_MAILTO` (sprawdzić `grep` — konsumenci tylko w testach). Hook `useContactModal()` wywołany raz w `Pricing()`. Łącznie ~15 zmienionych linii — zgodne z filarem 8.
- **`FinalCta.tsx`**: dwa `<button type="button" className="cta-btn-secondary" aria-haspopup="dialog">`; import `CONTACT_MAILTO` usunięty.
- **`navigation.ts`**: usunąć `CONTACT_MAILTO`.
- **`LegalPage.tsx`**: `renderWithContactLink` przyjmuje `onContact` (lub komponent wywołuje hook i przekazuje callback).
- **`App.tsx`**: owinięcie zawartości `App()` w `<ContactModalProvider>`.

## 5. Testy

| Plik | Zmiana |
|------|--------|
| `tests/contact-form.test.ts` (nowy) | `validateContactForm` (puste, białe znaki, zły format, limit długości, poprawne); `submitContactRequest` z `fetchImpl` mock: payload/metoda/nagłówki/endpoint, 2xx → ok, 500 → !ok, reject → !ok, timeout (fake timers) → !ok |
| `tests/contact-modal.test.tsx` (nowy) | render `ContactModalProvider` + przycisk testowy: otwarcie, `role=dialog`/`aria-modal`/`aria-labelledby`, fokus na email, Escape, klik w backdrop, ×, focus trap Tab/Shift+Tab, powrót fokusu, blokada scrolla body, walidacja (brak `fetch`, `aria-invalid`, komunikaty), submitting (disabled), success + Close, error z `hello@asyncode.ai` i brakiem `a[href^="mailto:"]`, reset stanu po ponownym otwarciu |
| `tests/landing-page-ui.test.tsx` | sekcja Final CTA: `form` count = 0 przed otwarciem; `.final-cta-panel button.cta-btn-secondary` z etykietami; klik → dialog z tytułem; Pricing: liczba CTA `.pricing-actions a, .pricing-actions button` = 7, Enterprise = `button`, company-automation = `button`; globalnie `a[href^="mailto:"]` = 0 |
| `tests/sales-sections.test.tsx` | dla samodzielnie renderowanego `Pricing`: brak `a[href^="mailto:"]`, przyciski Enterprise / company-wide istnieją i kliknięcie nie rzuca bez providera |
| `tests/legal-pages.test.tsx` | zamiast `section#contact a[href="mailto:…"]` → `section#contact button.legal-mail-link` z tekstem `hello@asyncode.ai`; klik otwiera dialog z tytułem „Legal & privacy”; brak `mailto:` w dokumencie |

Bramki: `npm run typecheck`, `npm test`, `npm run build`.

## 6. Ryzyka

- **Brak backendu `/api/contact` w momencie wdrożenia** → każda wysyłka kończy się stanem błędu z adresem e-mail (świadoma decyzja, poza zakresem — zob. spec §4). Backend może zostać dodany później wg wzorca `server/chatwoot-config.mjs` + `deploy/nginx/*.conf`.
- `z-index` kolizja z topbarem / cookie bannerem — Developer weryfikuje wartości w CSS i ustawia wyższą.
- Testy liczące `a` w Pricing / FinalCta — zaktualizowane w T005.
