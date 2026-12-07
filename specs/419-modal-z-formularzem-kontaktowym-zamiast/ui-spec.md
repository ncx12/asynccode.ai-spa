# UI/UX Spec: Modal kontaktowy zamiast linków `mailto:hello@asyncode.ai`

**Feature branch:** `419-modal-z-formularzem-kontaktowym-zamiast`
**Powiązane:** `spec.md` (AC1–AC3, FR-001…FR-007), `plan.md` (§3.3–3.4), `tasks.md` (T002–T005)
**Język UI:** angielski (cała strona asyncode.ai). Ten dokument jest po polsku, micro-copy w interfejsie po angielsku.
**Kierunek estetyczny:** prompt nie narzuca nowego stylu, więc stosujemy istniejący język SPA: monochromatyczny „dark enterprise”, pigułkowe przyciski `cta-btn` / `cta-btn-secondary`, karty `--radius-lg` z obramowaniem `1px` i jeden akcent marki. Zero nowych bibliotek i kolorów spoza `src/styles/tokens.css` (jedyny wyjątek to token błędu z §3.1).

> Załączone zrzuty (`.sfaas-attachments/zrzut-ekranu-1*.png`) pokazują panel innej aplikacji (oś zdarzeń rezerwacji). Biorę z nich tylko ogólną estetykę ciemnych kart z subtelnym obramowaniem i wyraźną hierarchią tytuł/opis. Nie przenoszę ich kolorów ani typografii.

---

## 1. Inwentarz punktów wejścia (triggery)

Każdy trigger to natywny `<button type="button" aria-haspopup="dialog">`, który **zachowuje dotychczasowy wygląd**. Wizualnie nic się na stronie nie zmienia, zmienia się tylko zachowanie.

| # | Lokalizacja | Etykieta (bez zmian) | Klasy (bez zmian) | `topic` | Dodatkowe atrybuty |
|---|-------------|----------------------|-------------------|---------|--------------------|
| 1 | `src/components/FinalCta.tsx`, `.final-cta-actions` | `Book a live demo` | `cta-btn-secondary` | `live-demo` | — |
| 2 | `src/components/FinalCta.tsx`, `.final-cta-actions` | `Contact us` | `cta-btn-secondary` | `general` | — |
| 3 | `src/components/Pricing.tsx`, karta Enterprise `.pricing-actions` | `Contact sales` | `cta-btn pricing-cta` | `enterprise` | `aria-describedby={headingId}` (jak dziś) |
| 4 | `src/components/Pricing.tsx`, `.company-automations-actions` | `Talk to us about company-wide rollout →` (strzałka `aria-hidden`) | `cta-btn` | `company-automation` | — |
| 5 | `src/pages/LegalPage.tsx`, każde wystąpienie `hello@asyncode.ai` w treści `/terms` i `/privacy` | `hello@asyncode.ai` | `legal-mail-link` | `legal` | `aria-label="Contact us at hello@asyncode.ai"` (żeby czytnik nie odczytał samego adresu jako linku pocztowego) |

**Bez zmian (tylko tekst, bez linku):** notka `Direct engineering contact · hello@asyncode.ai` w `.company-automations-note`.

### 1.1 Parytet wizualny `<a>` → `<button>` (obowiązkowe)
Globalny reset `button` w `src/styles/globals.css` ustawia `border: none; background: none; padding: 0`. Klasy `.cta-btn` / `.cta-btn-secondary` mają wyższą specyficzność, więc obramowanie, tło i padding zostają. Trzeba jednak dodać w `src/styles/sections.css`:

```css
.cta-btn,
.cta-btn-secondary {
  cursor: pointer;
  font-family: inherit;
  text-align: center;   /* <button> nie dziedziczy wyrównania tak jak <a> */
}
```

Wymóg do sprawdzenia przy review: **zrzut przed/po** sekcji Final CTA, Pricing (karta Enterprise i panel company-wide) na 1440 oraz 390 px. Różnica pikselowa w wysokości/szerokości przycisku = bloker P1.

`button.legal-mail-link` w `src/styles/legal.css` ma wyglądać jak dzisiejszy link inline (`.legal-section a`):

```css
.legal-mail-link {
  display: inline;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: var(--color-fg);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  overflow-wrap: anywhere;   /* długi adres nie rozpycha akapitu na 390 px */
}
.legal-mail-link:hover { color: var(--color-accent); }
```
`:focus-visible` dziedziczy globalny pierścień (`2px solid var(--color-accent)`, offset `3px`). Nie wyłączać go.

---

## 2. Anatomia modala

```
┌───────────────────────── backdrop .contact-modal (fixed, inset 0) ─────────────────────────┐
│                                                                                             │
│      ┌──────────── .contact-modal__panel  role=dialog  max-w 520 ────────────┐              │
│      │  [EYEBROW: CONTACT]                                          [ × ]    │ ← header     │
│      │  Enterprise plan                          (h2#contact-modal-title)     │              │
│      │  Tell us about your team and infrastructure — we'll reply within      │              │
│      │  one business day.                        (p#contact-modal-desc)       │              │
│      │ ─────────────────────────────────────────────────────────────────────  │              │
│      │  [!] Alert błędu (tylko stan error)                                    │ ← body       │
│      │                                                                        │              │
│      │  Email                                                                 │              │
│      │  ┌──────────────────────────────────────────────────────────────────┐ │              │
│      │  │ you@company.com                                                   │ │              │
│      │  └──────────────────────────────────────────────────────────────────┘ │              │
│      │  ⓘ Enter a valid email address.            (tylko przy błędzie)       │              │
│      │                                                                        │              │
│      │  Message                                                   0 / 5000   │              │
│      │  ┌──────────────────────────────────────────────────────────────────┐ │              │
│      │  │ How can we help?                                                  │ │              │
│      │  │                                                                   │ │              │
│      │  │                                                                   │ │              │
│      │  └──────────────────────────────────────────────────────────────────┘ │              │
│      │                                                                        │              │
│      │  We only use your email to reply.  [Privacy Policy]  (stopka, xs)     │ ← footer     │
│      │                                       [ Cancel ]  [ Send message ]    │              │
│      └────────────────────────────────────────────────────────────────────────┘              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Struktura DOM (kontrakt dla Developera i testów)

```html
<!-- portal → document.body -->
<div class="contact-modal" data-state="idle|submitting|success|error">     <!-- backdrop -->
  <div class="contact-modal__panel" role="dialog" aria-modal="true"
       aria-labelledby="contact-modal-title" aria-describedby="contact-modal-desc">
    <header class="contact-modal__header">
      <span class="section-eyebrow contact-modal__eyebrow">Contact</span>
      <h2 id="contact-modal-title" class="contact-modal__title">{title}</h2>
      <p id="contact-modal-desc" class="contact-modal__desc">{description}</p>
      <button type="button" class="contact-modal__close" aria-label="Close">× (SVG, aria-hidden)</button>
    </header>

    <!-- idle / submitting / error -->
    <form class="contact-modal__form" novalidate aria-busy="false|true">
      <p class="contact-modal__alert" role="alert">…</p>            <!-- tylko w stanie error -->
      <div class="contact-modal__field">
        <label for="contact-email" class="contact-modal__label">Email</label>
        <input id="contact-email" name="email" type="email" autocomplete="email"
               inputmode="email" required aria-required="true"
               aria-invalid="true?" aria-describedby="contact-email-error?"
               class="contact-modal__input" placeholder="you@company.com" />
        <p id="contact-email-error" class="contact-modal__error">…</p>  <!-- tylko przy błędzie -->
      </div>
      <div class="contact-modal__field">
        <div class="contact-modal__label-row">
          <label for="contact-message" class="contact-modal__label">Message</label>
          <span id="contact-message-count" class="contact-modal__counter">0 / 5000</span>
        </div>
        <textarea id="contact-message" name="message" rows="5" maxlength="5000" required
                  aria-required="true" aria-invalid="true?"
                  aria-describedby="contact-message-count contact-message-error?"
                  class="contact-modal__input contact-modal__textarea"
                  placeholder="{placeholder per topic}"></textarea>
        <p id="contact-message-error" class="contact-modal__error">…</p>
      </div>
      <footer class="contact-modal__footer">
        <p class="contact-modal__privacy">We only use your email to reply. <a href="/privacy">Privacy Policy</a></p>
        <div class="contact-modal__actions">
          <button type="button" class="cta-btn-secondary contact-modal__btn">Cancel</button>
          <button type="submit" class="cta-btn contact-modal__btn">Send message</button>
        </div>
      </footer>
    </form>

    <!-- success (zastępuje <form>) -->
    <div class="contact-modal__success" role="status">
      <span class="contact-modal__success-icon" aria-hidden="true">(SVG check)</span>
      <h3 class="contact-modal__success-title" tabindex="-1">Message sent</h3>
      <p>…</p>
      <button type="button" class="cta-btn contact-modal__btn">Close</button>
    </div>
  </div>
</div>
```

Uwagi:
- Eyebrow używa istniejącej klasy `.section-eyebrow`, żeby zachować spójność z nagłówkami sekcji. Jeśli jej marginesy zaburzają header, nadpisać tylko `margin` w `.contact-modal__eyebrow`.
- Link `Privacy Policy` w stopce jest dozwolony, bo to nie `mailto:`. Na stronie `/privacy` link nadal działa (prowadzi do tej samej strony), więc nie trzeba go ukrywać.
- Ikony (×, ✓, ⓘ) jako inline SVG przez istniejący `src/components/icons/StrokeIcon.tsx` (`stroke-width` spójny z resztą ikon), zawsze `aria-hidden="true"`. Bez emoji i bez znaków tekstowych.

---

## 3. Tokeny i styl (`src/styles/contact-modal.css`)

### 3.1 Nowy token błędu (`src/styles/tokens.css`)
W repo nie ma tokenu „danger”. Dodajemy go w obu motywach, w tym samym bloku co pozostałe semantyczne akcenty, z komentarzem o kontraście (konwencja pliku):

| Token | Dark (`:root`) | Light (`:root[data-theme='light']`) | Kontrast tekstu |
|-------|----------------|-------------------------------------|-----------------|
| `--color-accent-danger` | `#f87171` | `#b91c1c` | dark: ≈6.2:1 vs `#18181b`; light: ≈6.5:1 vs `#ffffff` |
| `--color-accent-danger-soft` | `rgba(248, 113, 113, 0.12)` | `rgba(185, 28, 28, 0.08)` | tło alertu; tekst alertu = `--color-fg` (AAA) |

Pozostałe kolory wyłącznie z istniejących tokenów. **Zakaz** hex/rgba wpisanych na sztywno w `contact-modal.css`, z wyjątkiem cienia backdropu wyprowadzonego przez `color-mix` z tokenu.

### 3.2 Tabela stylów

| Element | Właściwości |
|---------|-------------|
| `.contact-modal` (backdrop) | `position: fixed; inset: 0; z-index: 1100;` (powyżej topbara `100`, skip-linka `300` i cookie bannera `1000`); `display: grid; place-items: center; padding: var(--space-24);` `background: color-mix(in srgb, var(--color-bg) 72%, transparent); backdrop-filter: blur(6px);` `overflow-y: auto; overscroll-behavior: contain;` |
| `.contact-modal__panel` | `position: relative; width: 100%; max-width: 520px; max-height: calc(100dvh - 2 * var(--space-24)); overflow-y: auto;` `padding: var(--space-32);` `background: var(--color-bg-card); color: var(--color-fg);` `border: 1px solid var(--color-border); border-radius: var(--radius-lg);` `box-shadow: var(--shadow-visual);` `display: flex; flex-direction: column; gap: var(--space-24);` |
| `.contact-modal__header` | `display: grid; gap: var(--space-8); padding-right: var(--space-40)` (miejsce na ×) |
| `.contact-modal__title` | `font-size: var(--text-h3)` (16–20 px); `font-weight: 600; line-height: var(--lh-subhead); overflow-wrap: anywhere;` |
| `.contact-modal__desc` | `font-size: var(--text-small); line-height: var(--lh-body); color: var(--color-fg-subtle); max-width: 60ch;` |
| `.contact-modal__close` | `position: absolute; top: var(--space-16); right: var(--space-16);` `inline-size: 44px; block-size: 44px;` (cel dotykowy 44×44) `display: grid; place-items: center; border-radius: var(--radius-pill); color: var(--color-fg-subtle); cursor: pointer;` hover: `background: var(--color-bg-card-hover); color: var(--color-fg);` ikona 20 px |
| `.contact-modal__form` | `display: flex; flex-direction: column; gap: var(--space-20);` |
| `.contact-modal__field` | `display: grid; gap: var(--space-8); min-width: 0;` |
| `.contact-modal__label` | `font-size: var(--text-small); font-weight: 500; color: var(--color-fg);` |
| `.contact-modal__label-row` | `display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-8);` |
| `.contact-modal__counter` | `font-family: var(--font-mono); font-size: var(--text-xs); color: var(--color-fg-subtle); font-variant-numeric: tabular-nums;` Przy ≥ 4500 znaków: `color: var(--color-accent-warning)` |
| `.contact-modal__input` | `width: 100%; min-height: 44px; padding: var(--space-12) var(--space-16);` `font: inherit; font-size: var(--text-body)` (**16 px: zapobiega auto-zoomowi iOS**); `color: var(--color-fg); background: var(--color-bg-soft);` `border: 1px solid var(--color-border); border-radius: var(--radius-sm);` `transition: border-color var(--transition-fast), box-shadow var(--transition-fast);` |
| `.contact-modal__input::placeholder` | `color: var(--color-fg-subtle); opacity: 1;` |
| `.contact-modal__input:hover` | `border-color: var(--color-border-hover);` |
| `.contact-modal__input:focus-visible` | `outline: none; border-color: var(--brand-primary); box-shadow: 0 0 0 3px var(--color-accent-brand-soft);` (jedyny wyjątek od globalnego outline; ring musi mieć min. 3 px i kontrast obramowania ≥ 3:1) |
| `.contact-modal__input[aria-invalid='true']` | `border-color: var(--color-accent-danger);` na focus: `box-shadow: 0 0 0 3px var(--color-accent-danger-soft);` |
| `.contact-modal__input:disabled` | `opacity: 0.6; cursor: not-allowed;` |
| `.contact-modal__textarea` | `min-height: 128px; resize: vertical; max-height: 320px; line-height: var(--lh-body);` |
| `.contact-modal__error` | `display: flex; gap: var(--space-4); align-items: flex-start; font-size: var(--text-small); color: var(--color-accent-danger);` ikona ⓘ 16 px `aria-hidden` |
| `.contact-modal__alert` | `display: flex; gap: var(--space-12); padding: var(--space-12) var(--space-16);` `background: var(--color-accent-danger-soft); border: 1px solid color-mix(in srgb, var(--color-accent-danger) 40%, transparent); border-radius: var(--radius-sm);` `font-size: var(--text-small); color: var(--color-fg); line-height: var(--lh-body);` adres w `<strong>` z `user-select: all; overflow-wrap: anywhere;` |
| `.contact-modal__footer` | `display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-16); padding-top: var(--space-8);` |
| `.contact-modal__privacy` | `font-size: var(--text-xs); color: var(--color-fg-subtle);` link: `text-decoration: underline; text-underline-offset: 3px;` |
| `.contact-modal__actions` | `display: flex; flex-wrap: wrap; gap: var(--space-12); margin-left: auto;` |
| `.contact-modal__btn` | `cursor: pointer; padding-block: var(--space-12);` (kompaktowo w modalu, nadal `min-height: 44px` z bazowej klasy) `:disabled` → `opacity: 0.7; cursor: progress; transform: none;` |
| `.contact-modal__success` | `display: grid; justify-items: center; text-align: center; gap: var(--space-16); padding-block: var(--space-16);` |
| `.contact-modal__success-icon` | `inline-size: 48px; block-size: 48px; display: grid; place-items: center; border-radius: var(--radius-pill); background: var(--color-accent-success-soft); color: var(--color-accent-success-on-soft);` ikona 24 px |
| `.contact-modal__spinner` | 16 px, `border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: contact-spin 0.7s linear infinite;` |

### 3.3 Hierarchia akcji (Filar 3)
- **Jeden Primary** w każdym stanie: `Send message` (form) albo `Close` (success). Klasa `cta-btn`.
- `Cancel` to secondary (`cta-btn-secondary`), a `×` to akcja ghost. W modalu nie ma akcji destrukcyjnych.
- Kolejność przycisków: secondary po lewej, primary po prawej (desktop). Na mobile primary jest **na górze** stosu (§5).

### 3.4 Light mode
Wszystko działa przez tokeny. Dodatkowe nadpisania tylko tam, gdzie domyślne wartości dają za słaby kontrast:
- `:root[data-theme='light'] .contact-modal { background: color-mix(in srgb, var(--color-fg) 32%, transparent); }`: w trybie jasnym przyciemniamy tło stroną `--color-fg` (granat), bo biały panel na rozjaśnionym tle zlewa się z treścią.
- `:root[data-theme='light'] .contact-modal__panel { box-shadow: 0 0 0 1px var(--color-border), 0 24px 56px rgba(15, 23, 42, 0.18); }`. Ciemny `--shadow-visual` w light mode wygląda zbyt ciężko.
- Pola w light: `--color-bg-soft` (`#f8fafc`) na białym panelu z obramowaniem `--color-border` (`#e5e7eb`). Obramowanie pola ma tylko ≈1.2:1, ale granicę pola wyznacza też tło, a stan focus/błąd dodaje ring. Jeśli audyt wizualny uzna pole za słabo czytelne, podnieść obramowanie do `--color-border-hover` (P2, nie bloker).

### 3.5 Ruch
- Wejście: backdrop `opacity 0→1` w 150 ms, panel `opacity 0→1` + `translateY(8px)→0` + `scale(0.98)→1` w 200 ms `ease-out` (`--transition-mid`). Wyjście bez animacji: modal odmontowuje się natychmiast (prościej, bez ryzyka przy przywracaniu fokusu).
- `@media (prefers-reduced-motion: reduce)`: `animation: none` dla backdropu i panelu. Spinner zastąpiony statycznym tekstem `Sending…`, bez obrotu.

### 3.6 `forced-colors: active`
Konwencja jak w `sections.css`: `.contact-modal__panel { border: 1px solid CanvasText; }`, `.contact-modal__input { border-color: CanvasText; }`, `.contact-modal__alert { border-color: CanvasText; }`. To P2, nie bloker.

---

## 4. Stany (Filar 2: 4-state completeness)

`data-state` na `.contact-modal` służy wyłącznie jako hook do stylów i testów.

| Stan | Wyzwalacz | Widok | Fokus | Zamykanie |
|------|-----------|-------|-------|-----------|
| **Idle (empty)** | otwarcie modala | puste pola, placeholdery, licznik `0 / 5000`, brak alertu | `#contact-email` | Esc, backdrop, ×, Cancel |
| **Validation error** | submit z niepoprawnymi danymi | `aria-invalid="true"` + komunikat pod polem, czerwone obramowanie; **bez** alertu globalnego i **bez** `fetch` | pierwsze błędne pole | jak idle |
| **Submitting (loading)** | submit z poprawnymi danymi | primary: spinner + `Sending…`, `disabled`; Cancel/×: `disabled`; pola: `disabled` (wartości widoczne); `form[aria-busy="true"]` | pozostaje na przycisku submit (nie gubić fokusu na `disabled`: przy wyłączaniu przycisku zachować fokus w panelu, np. na nagłówku `tabindex=-1`, jeśli przeglądarka go zgubi) | **zablokowane** (Esc i backdrop ignorowane, × i Cancel `disabled`) |
| **Success** | odpowiedź `2xx` | `<form>` zastąpiony widokiem sukcesu: ikona ✓ w kółku `success-soft`, `Message sent`, tekst, primary `Close` | `Close` | Esc, backdrop, ×, Close |
| **Error (request)** | sieć / timeout 10 s / nie-`2xx` | alert `role="alert"` nad polami; pola odblokowane z **zachowanymi danymi**; przycisk wraca do `Send message` (ponowienie) | zostaje na `Send message` (alert odczytywany automatycznie przez `role="alert"`) | jak idle |
| **Overflow** | długi tytuł / mała wysokość viewportu / otwarta klawiatura ekranowa / długi adres | tytuł zawija się (`overflow-wrap: anywhere`), panel przewija się pionowo wewnątrz (`max-height` + `overflow-y: auto`), textarea `resize: vertical` z limitem 320 px | — | — |

Walidacja uruchamia się **przy submit**. Po pierwszym submit z błędem komunikat przy polu znika, gdy tylko wartość staje się poprawna (walidacja `onChange` tylko dla pól już oznaczonych jako błędne). Nie walidować `onBlur` przed pierwszym submitem, żeby czerwony komunikat nie pojawiał się, gdy ktoś tylko przechodzi Tabem.

Ponowne otwarcie modala zawsze startuje w stanie Idle z pustymi polami (AC3.8).

---

## 5. Responsywność (Filar 4)

| Viewport | Układ |
|----------|-------|
| **Desktop `1440×900`** | panel wyśrodkowany w pionie i poziomie, `max-width: 520px`, padding `32px`; stopka: notka prywatności po lewej, przyciski po prawej w jednym rzędzie; textarea 5 wierszy |
| **Tablet 641–1023 px** | jak desktop |
| **Mobile `390×844` (≤ 640 px)** | backdrop `padding: var(--space-16)`, `place-items: end center` (panel bliżej kciuka, nad dolną krawędzią z `padding-bottom: max(var(--space-16), env(safe-area-inset-bottom))`); panel `max-width: none; width: 100%; padding: var(--space-24); max-height: calc(100dvh - 2 * var(--space-16));` × przesunięte do `top/right: var(--space-8)`; stopka w kolumnie: `.contact-modal__actions { flex-direction: column-reverse; width: 100%; margin-left: 0 }`, przyciski `width: 100%` (Primary na górze); notka prywatności pod przyciskami (`order: 2`); textarea `rows=4`, `min-height: 112px` |
| **Niska wysokość (≤ 560 px, landscape / klawiatura)** | backdrop `place-items: start center`; przewija się panel, a nie strona (body zablokowane) |

Twarde reguły: zero poziomego scrolla (`min-width: 0` na polach, `overflow-wrap: anywhere` na tytule, adresie i opisie), brak stałych szerokości w px poza `max-width: 520px`. Cele dotykowe ≥ 44×44 (×, przyciski, pola).

---

## 6. Dostępność i klawiatura (Filar 5)

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby="contact-modal-title"`, `aria-describedby="contact-modal-desc"`, portal do `document.body`.
- **Fokus:** po otwarciu `#contact-email`; w success `Close`; po zamknięciu powrót na trigger (dla `legal-mail-link` na konkretny kliknięty przycisk, a nie pierwszy w dokumencie).
- **Focus trap:** Tab/Shift+Tab w pętli. Zbiór fokusowalnych elementów: ×, email, message, Privacy Policy, Cancel, Send (w kolejności DOM). `disabled` pomijane.
- **Klawisze:** `Escape` zamyka (oprócz stanu submitting); `Enter` w polu e-mail wysyła formularz (natywnie przez `<form>`); `Enter` w textarea wstawia nową linię; `Ctrl/⌘+Enter` w textarea wysyła (opcjonalnie, P2).
- **Backdrop:** zamyka tylko wtedy, gdy `mousedown` i `click` miały `target === currentTarget` (zaznaczenie tekstu przeciągnięte poza panel nie zamyka modala).
- **Scroll lock:** `body { overflow: hidden }` na czas otwarcia z przywróceniem poprzedniej wartości. Żeby uniknąć przesunięcia layoutu na desktopie, dodać `padding-right` równy szerokości scrollbara (`window.innerWidth - document.documentElement.clientWidth`).
- **Tło:** treść poza modalem jest wyłączona z drzewa dostępności przez `aria-modal`. `inert` na `#root` jest opcjonalne (nie wymagamy go, bo jsdom go nie obsługuje).
- **Błędy:** `aria-invalid="true"` + `aria-describedby` wskazujący `*-error`; komunikat zawiera ikonę `aria-hidden` i tekst. Nie polegamy wyłącznie na kolorze.
- **Live regions:** alert błędu `role="alert"`; widok sukcesu `role="status"`; przycisk w stanie submitting ma widoczny tekst `Sending…` (nie samą ikonę).
- **Kontrast:** tytuł/etykiety `--color-fg` (≥ 15:1), opis/licznik `--color-fg-subtle` (≥ 4.5:1 w obu motywach, wartości z tokens.css), błąd `--color-accent-danger` ≥ 6:1 (§3.1), sukces `--color-accent-success-on-soft` (7.6:1 / 6.2:1).
- Trigger `legal-mail-link` ma `aria-haspopup="dialog"`, więc czytnik zapowiada, że otworzy się okno, a nie klient poczty.

---

## 7. Micro-copy (Filar 6), finalne teksty EN

### 7.1 Teksty zależne od tematu (`CONTACT_TOPICS` w `src/lib/contactForm.ts`)

| `topic` | Tytuł (`h2`) | Opis | Placeholder `Message` |
|---------|--------------|------|-----------------------|
| `live-demo` | Book a live demo | Tell us about your team and repository — we'll reply with a few time slots for a 30-minute walkthrough. | Team size, stack, and what you'd like to see in the demo… |
| `general` | Contact us | Questions about asyncode.ai? Send us a message and an engineer will get back to you. | How can we help? |
| `enterprise` | Enterprise plan | Tell us about your infrastructure and compliance needs — we'll follow up with a tailored proposal. | Team size, deployment model (VPC / on-prem), SSO, compliance requirements… |
| `company-automation` | Company-wide automation | Planning a multi-repo rollout? Share your goals and we'll map out the next steps together. | Number of repositories and teams, workflows you want to automate… |
| `legal` | Legal & privacy | Questions about our Terms, Privacy Policy, or your personal data — we'll respond by email. | Your question or data request… |

Wspólna wskazówka pod opisem: brak (opisy kończą się obietnicą odpowiedzi). Nie obiecujemy konkretnego SLA poza „one business day” w stanie sukcesu.

### 7.2 Teksty stałe

| Klucz | Tekst |
|-------|-------|
| Eyebrow | `Contact` (renderowane wersalikami przez `.section-eyebrow`) |
| Etykieta e-mail | `Email` |
| Placeholder e-mail | `you@company.com` |
| Etykieta wiadomości | `Message` |
| Licznik | `{n} / 5000` (`tabular-nums`) |
| Notka prywatności | `We only use your email to reply.` + link `Privacy Policy` |
| Secondary | `Cancel` |
| Primary | `Send message` |
| Primary w stanie loading | `Sending…` (znak `…`, nie `...`) |
| × | `aria-label="Close"` |
| Błąd: pusty e-mail | `Enter your email address.` |
| Błąd: zły format | `Enter a valid email address, e.g. name@company.com.` |
| Błąd: pusta wiadomość | `Enter a message.` |
| Błąd: za długa wiadomość | `Keep your message under 5,000 characters.` |
| Alert błędu wysyłki | `We couldn't send your message right now. Please try again, or email us directly at` **`hello@asyncode.ai`**`.` |
| Sukces: tytuł | `Message sent` |
| Sukces: tekst | `Thanks — we'll get back to you at {email} within one business day.` (adres pogrubiony, `overflow-wrap: anywhere`) |
| Sukces: przycisk | `Close` |

Zakazy: żadnych kodów HTTP, `Failed to fetch`, `AbortError` ani stacktrace w UI. Adres w alercie to zwykły tekst z `CONTACT_EMAIL`, który da się zaznaczyć i skopiować, **bez** `mailto:`.

---

## 8. Mapowanie na testy (dla T002/T005, selektory stabilne)

| Selektor / atrybut | Cel |
|--------------------|-----|
| `[role="dialog"][aria-modal="true"]` | istnienie modala |
| `#contact-modal-title` | tytuł per temat (§7.1) |
| `#contact-email`, `#contact-message` | pola, `aria-invalid`, `aria-describedby` |
| `#contact-email-error`, `#contact-message-error` | treść błędów (§7.2) |
| `.contact-modal[data-state="…"]` | stan |
| `[role="alert"]` zawiera `hello@asyncode.ai` | fallback błędu |
| `button[aria-label="Close"]` | × |
| `a[href^="mailto:"]` = 0 w całym `document` | AC1.1 |
| `button[aria-haspopup="dialog"]` | 5 typów triggerów |

---

## 9. Checklista `visual_ui_review`

**Blokery P0/P1:**
1. Którykolwiek trigger z §1 nadal otwiera `mailto:`, nie otwiera modala albo otwiera go z błędnym tytułem.
2. Przyciski po zamianie `<a>` → `<button>` wyglądają inaczej niż przed zmianą (rozmiar, font, wyrównanie, kursor).
3. Modal wychodzi poza viewport na 390×844 lub na 1440×900, ma poziomy scroll albo ucina przyciski bez możliwości przewinięcia.
4. Brak któregokolwiek stanu z §4 (loading, błąd pola, błąd wysyłki z adresem, sukces).
5. Nieczytelny kontrast pól, błędów lub tekstu w dark albo light mode. Modal przykryty przez topbar lub cookie banner.
6. Brak focus trap, Escape, powrotu fokusu albo widocznego `:focus-visible` na polach i przyciskach.
7. Więcej niż jeden Primary w danym stanie albo kolory spoza tokenów.

**P2 (tylko w „Szczegółowa analiza”, nie blokują):** `forced-colors`, kosmetyczne odstępy ±4 px, siła obramowania pól w light mode (§3.4), skrót `Ctrl/⌘+Enter`, kompensacja szerokości scrollbara.
