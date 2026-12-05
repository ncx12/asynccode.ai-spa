# Kontrakt UI/UX — Chatwoot na asyncode.ai (produkcyjne proxy i priorytet same-origin)

**Gałąź:** `366-chatwoot-na-asyncode-ai-produkcyjny-prox`  
**Zakres UI:** **Zamrożenie istniejącego UI/UX (UI Freeze / Zero Visual Changes — FR-004).** Zadanie obejmuje wyłącznie warstwę sieciową i wdrożeniową (`server/chatwoot-config.mjs`, `src/lib/chatwoot.ts`, konfigurację nginx/systemd). Istniejący komponent zgody (`src/components/CookieConsentBanner.tsx`), jego style (`src/styles/cookie-consent.css`) oraz zachowanie widoczności bąbelka Chatwoot (`html[data-chatwoot-visible]`) pozostają **bez zmian wizualnych i strukturalnych**. Poniższy dokument stanowi wiążący kontrakt braku regresji oraz kryteria odbioru wizualnego (`visual_ui_review`).

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Zakaz wprowadzania jakichkolwiek obcych bibliotek UI, nowych stylów inline oraz modyfikacji istniejących tokenów. Jedynym komponentem UI powiązanym z funkcją jest istniejący `CookieConsentBanner` (`src/components/CookieConsentBanner.tsx`) osadzony globalnie w `src/App.tsx` (wspólny dla `/` oraz tras prawnych `/privacy`, `/terms`), wraz z regułą widoczności widgetu Chatwoot w `src/styles/cookie-consent.css`.

### Reużywane tokeny CSS (`src/styles/tokens.css` i `src/styles/globals.css`)

| Rola | Token CSS | Dark Mode (`:root`, domyślny) | Light Mode (`:root[data-theme='light']`) | Zastosowanie |
| --- | --- | --- | --- | --- |
| Tło banera zgody | `--color-bg` | `#000000` | `#ffffff` | `.cookie-consent__banner` |
| Tło przycisków zgody i ustawień | `--color-bg-soft` | `#09090b` | `#f8fafc` | `.cookie-consent button` |
| Kolor tekstu dziedziczony | `--color-fg` (`inherit`) | `#ffffff` | `#0f172a` | Nagłówek, opis, link, przyciski |
| Obramowanie banera i przycisków | `--color-border-hover` | `#71717a` | `#cbd5e1` | `1px solid var(--color-border-hover)` |
| Obrys fokusu klawiatury | `--color-accent` | `#ffffff` | `#2f5bff` | `:focus-visible` (`outline: 2px solid`, `outline-offset: 3px`) |
| Typografia bazowa | `--font-stack`, `--text-body`, `--lh-body` | `Inter, Geist, system-ui, ...` / `16px` / `1.65` | identyczne | Cały kontener `.cookie-consent` |
| Promienie zaokrągleń | `0.75rem` (`12px`, `--radius-md`) / `0.375rem` (`6px`) | baner / przyciski | identyczne | Zachować dokładnie obecne wartości w `src/styles/cookie-consent.css` |

### Kontrakt stylowania widoczności widgetu Chatwoot

- W `src/styles/cookie-consent.css` obowiązuje nienaruszona reguła bramy widoczności:
  ```css
  html:not([data-chatwoot-visible]) :is(.woot--bubble-holder, .woot-widget-holder) {
    display: none !important;
  }
  ```
- Atrybut `data-chatwoot-visible` na elemencie `<html>` jest jedynym źródłem prawdy sterującym widocznością bąbelka i okna Chatwoot z poziomu aplikacji (`src/lib/chatwoot.ts`).

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

Nie wprowadzamy żadnych nowych elementów UI ani zmian w hierarchii istniejącego banera zgody.

### Drzewo komponentów (stan nienaruszony)

```text
App (src/App.tsx)
├── LandingPage | LegalPage
└── CookieConsentBanner (src/components/CookieConsentBanner.tsx)
    └── div.cookie-consent
        ├── [consent === 'unset' || editing]
        │   └── section.cookie-consent__banner (position: fixed, bottom-left, z-index: 1000)
        │       ├── h2#cookie-consent-heading ("Chat cookies")
        │       ├── p ("Allow cookies to use the optional support chat. " + a[href="/privacy"])
        │       └── div.cookie-consent__actions (flex, flex-wrap, gap: 0.5rem)
        │           ├── button ("Accept chat cookies")
        │           └── button ("Reject chat cookies")
        └── [consent !== 'unset' && !editing]
            └── button ("Cookie settings")
```

### Hierarchia akcji CTA (zasada neutralności zgody / brak dark patterns)

- **Brak wymuszonego wyróżniania opcji „Accept” kosztem „Reject”:** oba przyciski (`Accept chat cookies` oraz `Reject chat cookies`) zachowują równy, symetryczny styl drugorzędny (`.cookie-consent button`: `background: var(--color-bg-soft)`, `border: 1px solid var(--color-border-hover)`, `min-height: 44px`), co gwarantuje neutralny wybór użytkownika zgodny z wymogami zgody cookies.
- **Akcja powrotu do ustawień (`Cookie settings`):** po podjęciu decyzji baner `position: fixed` znika z obszaru roboczego, pozostawiając wyłącznie dyskretny przycisk `Cookie settings` w dolnym kontenerze `.cookie-consent` pod stopką.
- **Separacja przestrzenna od bąbelka Chatwoot:** baner zgody jest zakotwiczony przy `inset-inline-start` (lewy dolny róg), natomiast bąbelek Chatwoot renderuje się w prawym dolnym rogu, dzięki czemu ponowne otwarcie ustawień cookies nie zasłania bąbelka i nie koliduje z nim wizualnie.
- **Zasoby wektorowe / graficzne:** zadanie nie dodaje ani nie modyfikuje żadnych logotypów, ikon SVG ani grafik.

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Ponieważ funkcja dotyczy asynchronicznego uruchamiania opcjonalnego widgetu czatu po zgodzie użytkownika, wszystkie 4 stany interakcji definiują zachowanie wizualne i DOM bez dokładania zbędnych spinnerów lub banerów błędów (zgodnie z FR-003 i FR-004):

| Stan | Warunek wejściowy | Widoczny UI banera (`CookieConsentBanner`) | Atrybut `html[data-chatwoot-visible]` | Widoczność bąbelka Chatwoot | Oczekiwane zachowanie |
| --- | --- | --- | --- | --- | --- |
| **1. Loading / Pending State** | Kliknięto `Accept chat cookies`; trwa `GET /api/chatwoot/config` (limit 6 s) lub ładowanie `/packs/js/sdk.js` przed zdarzeniem `chatwoot:ready` | Baner natychmiast zamyka się i przełącza na przycisk `Cookie settings` (użytkownik może w każdej chwili kliknąć `Cookie settings` → `Reject chat cookies`, co anuluje żądanie przez `AbortController`) | **Brak atrybutu** | **Ukryty** (`display: none !important`) | Brak blokujących overlayów i brak migotania bąbelka przed gotowością SDK. Cofnięcie zgody w trakcie ładowania natychmiast przerywa inicjalizację i blokuje spóźnione `chatwoot:ready`. |
| **2. Empty / Pre-consent & Revoked State** | Pierwsza wizyta (`consent === 'unset'`), odrzucenie (`consent === 'rejected'`) lub cofnięcie zgody (również z innej karty przez `storage` event) | Dla `unset`: widoczny baner `.cookie-consent__banner`. Dla `rejected`: widoczny przycisk `Cookie settings`. | **Brak atrybutu** (usunięty przy cleanupie) | **Ukryty** (`toggle('close')`, `toggleBubbleVisibility('hide')`, brak żądań sieciowych przy `unset`/`rejected`) | Zero wywołań sieciowych przed zgodą; natychmiastowe ukrycie i zamknięcie otwartego okna czatu po cofnięciu zgody. |
| **3. Error / Validation / Disabled State** | Upstream/proxy zwraca `502`, błąd HTTP, timeout (> 6 s), błędny JSON, `enabled: false`, nieprawidłowy `baseUrl`/`websiteToken` lub błąd ładowania `sdk.js` | Bez zmian — widoczny przycisk `Cookie settings` (cicha degradacja opcjonalnego widgetu; **zakaz** wyświetlania toastów/alertów z błędem sieciowym lub technicznych komunikatów użytkownikowi) | **Brak atrybutu** | **Ukryty** | Cicha, elegancka degradacja: widget się nie pojawia, brak nieobsłużonych wyjątków w konsoli, w produkcji brak `console.debug` (diagnostyka wyłącznie w `import.meta.env.DEV` bez wycieku tokenów/konfiguracji). |
| **4. Populated / Active & Overflow State** | `consent === 'accepted'`, poprawna konfiguracja `200 JSON` (priorytet same-origin `/api/chatwoot/config`), załadowany `sdk.js` i otrzymane zdarzenie `chatwoot:ready` (< 3 s przy zdrowym upstreamie) | Widoczny przycisk `Cookie settings`; ponowne kliknięcie otwiera baner bez rozrywania układu | **Obecny** (`data-chatwoot-visible=""`) | **Widoczny** (`toggleBubbleVisibility('show')`) | Bąbelek czatu pojawia się płynnie w prawym dolnym rogu. Baner `.cookie-consent__banner` ma zabezpieczenie przed przepełnieniem pionowym (`max-height: calc(100dvh - 1.5rem); overflow: auto`) oraz zawijaniem przycisków (`flex-wrap: wrap`). |

---

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

Układ musi zachować pełną integralność bez poziomego przewijania (`overflow-x: clip` w `src/styles/globals.css`) na obu referencyjnych viewportach:

- **Desktop (`1440x900`):**
  - Baner `.cookie-consent__banner` zajmuje szerokość `28rem` (`448px`), zakotwiczony w lewym dolnym rogu (`inset-inline-start: max(0.75rem, env(safe-area-inset-left))`, `bottom: max(0.75rem, env(safe-area-inset-bottom))`, `z-index: 1000`).
  - Przyciski `Accept chat cookies` i `Reject chat cookies` mieszczą się w jednym wierszu z odstępem `0.5rem` (`8px`).
  - Po akceptacji bąbelek Chatwoot w prawym dolnym rogu nie koliduje z treścią sekcji ani z przyciskiem `Cookie settings`.
- **Mobile (`390x844`):**
  - Szerokość banera dostosowuje się automatycznie przez `width: min(28rem, calc(100% - 1.5rem))` (brak sztywnego `width` w pikselach wychodzącego poza viewport, bezpieczne marginesy `12px` po bokach i respektowanie `env(safe-area-inset-*)`).
  - Kontener `.cookie-consent__actions` posiada `display: flex; flex-wrap: wrap; gap: 0.5rem`, dzięki czemu przyciski bezpiecznie zawijają się przy powiększeniu fontu bez nachodzenia na siebie.
  - Maksymalna wysokość `max-height: calc(100dvh - 1.5rem)` i `overflow: auto` chronią przed ucięciem banera na niskich ekranach poziomych.
  - Każdy przycisk zachowuje minimalną wysokość dotykową `min-height: 44px` (WCAG 2.5.5 / Mobile touch target).

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

Wszystkie istniejące mechanizmy dostępności muszą pozostać w pełni sprawne (weryfikowane testami w `tests/chatwoot-consent.test.tsx` oraz audytem wizualnym):

- **Kontrast w Light Mode i Dark Mode:**
  - Dark Mode: `#ffffff` na `#000000` (21:1) oraz na `#09090b` (~19.9:1); obramowanie `#71717a` wyraźnie odcina kartę banera i przyciski.
  - Light Mode: `#0f172a` na `#ffffff` (17.7:1) oraz na `#f8fafc` (~16.9:1); obramowanie `#cbd5e1` zapewnia czytelne granice.
- **Semantyka i etykiety:**
  - Baner jest semantycznym regionem `<section className="cookie-consent__banner" aria-labelledby="cookie-consent-heading">` z nagłówkiem `<h2 id="cookie-consent-heading" tabIndex={-1}>Chat cookies</h2>`.
  - Link do polityki prywatności posiada wyraźne podkreślenie (`text-decoration: underline`) i prowadzi do `/privacy`.
  - Wszystkie przyciski używają natywnego `<button type="button">` z jednoznaczną etykietą tekstową.
- **Zarządzanie fokusem i obsługa klawiatury:**
  - Na świeżej wizycie otwarty baner **nie kradnie fokusu** z `document.body`.
  - Po wyborze decyzji (`Accept` / `Reject`) z fokusem wewnątrz komponentu fokus przenosi się na przycisk `Cookie settings`; po jego kliknięciu fokus wraca na `#cookie-consent-heading` (`useLayoutEffect` w `src/components/CookieConsentBanner.tsx`).
  - Wszystkie elementy interaktywne dziedziczą globalny styl `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }` (`src/styles/globals.css`).
- **Preferencja ograniczonego ruchu (`prefers-reduced-motion: reduce`):**
  - Zgodnie z FR-004 i SC-003 przepływ zgody (`Accept` → `data-chatwoot-visible` → widoczny bąbelek → `Cookie settings` → `Reject` → ukryty bąbelek i usunięty `data-chatwoot-visible`) musi działać identycznie przy włączonym `prefers-reduced-motion: reduce`, z zachowaniem globalnego wygaszenia animacji/przejść z `src/styles/globals.css`.

---

## 6. Kontrakt Micro-copy

Językiem interfejsu `asyncode.ai` jest **język angielski**. Wszystkie poniższe komunikaty są zamrożone i **nie mogą ulec zmianie**:

| Element | Dokładny tekst (EN) | Uwagi |
| --- | --- | --- |
| Nagłówek banera (`h2#cookie-consent-heading`) | `Chat cookies` | Stała etykieta regionu `aria-labelledby` |
| Treść objaśnienia (`p`) | `Allow cookies to use the optional support chat.` | Zwięzły, nietechniczny opis |
| Link do polityki prywatności (`a[href="/privacy"]`) | `Privacy Policy` | Podkreślony link w tym samym akapicie |
| Przycisk akceptacji (`button`) | `Accept chat cookies` | Uruchamia `activateChatwoot()` |
| Przycisk odrzucenia / cofnięcia (`button`) | `Reject chat cookies` | Blokuje lub cofa zgodę i ukrywa widget |
| Przycisk ponownego otwarcia (`button`) | `Cookie settings` | Widoczny po podjęciu decyzji |
| Komunikaty błędów UI | *(brak — cicha degradacja)* | Zakaz wyświetlania użytkownikowi surowych błędów HTTP/CORS/JSON lub wyjątków. Logi `console.debug` wyłącznie w trybie DEV (`import.meta.env.DEV`) jako krótkie komunikaty o etapie/wyniku bez tokenów i payloadu. |

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

- **Adaptacja do promptu:** Prompt użytkownika i specyfikacja (`FR-004`) jednoznacznie wymagają **braku jakichkolwiek zmian wizualnych w UI oraz mechanizmie zgody**. Zadanie utrzymuje dotychczasowy, prosty i nowoczesny styl (*Simple & Modern / Monochrome Dark & Light Enterprise*) całej witryny `asyncode.ai`.
- **Siatka odstępów `4px`/`8px` i wyrównanie optyczne:**
  - Istniejący komponent zachowuje rytm wielokrotności `4px`/`8px`: marginesy bezpieczne `0.75rem` (`12px`), padding banera `1rem` (`16px`), odstępy akapitu `0.5rem` / `0.75rem` (`8px` / `12px`), odstęp przycisków `0.5rem` (`8px`), padding przycisków `0.5rem 0.75rem` (`8px 12px`).
- **Typografia i czytelność:**
  - Szerokość kontenera banera `28rem` (`448px`) naturalnie ogranicza długość wiersza w granicach komfortowych dla krótkiego komunikatu zgody, z dziedziczonym `line-height: 1.65` (`--lh-body`).
- **Harmonia kolorystyczna `60-30-10` i gradacja powierzchni:**
  - Baner pozostaje w neutralnej, stonowanej palecie (`--color-bg`, `--color-bg-soft`, obramowanie `1px solid var(--color-border-hover)`), nie konkurując z głównym CTA strony (`Start building`) ani z opcjonalnym bąbelkiem czatu po jego aktywacji.
- **Kryteria bramki wizualnej (`visual_ui_review`):**
  - Brak wizualnych regresji na `/` oraz `/privacy` i `/terms` w Dark Mode i Light Mode na `1440x900` i `390x844`.
  - Potwierdzenie spójności atrybutu `html[data-chatwoot-visible]` ze stanem zgody (przed zgodą: brak; po zgodzie i gotowości SDK: obecny; po cofnięciu zgody lub awarii upstreamu: brak), także przy `prefers-reduced-motion: reduce`.
