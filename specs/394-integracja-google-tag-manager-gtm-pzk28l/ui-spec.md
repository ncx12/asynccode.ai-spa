# Kontrakt UI/UX: Integracja Google Tag Manager (GTM-PZK28L6G) w aplikacji SFaaS

> **Charakter zadania (Non-Visual / Headless Integration):** Integracja Google Tag Manager w aplikacji Vite + React SPA (`index.html`, `vite.config.ts`) jest zmianą wyłącznie infrastrukturalno-analityczną, realizowaną przez warunkową wtyczkę Vite (`gtmTagManager` / `transformIndexHtml`). **Kontrakt UI/UX definiuje zasadę „Zero Visual Footprint”** — brak jakichkolwiek nowych widocznych elementów interfejsu, brak wpływu na układ (CLS = 0), brak regresji w Light/Dark Mode, responsywności, dostępności (A11y) oraz istniejących komponentach (w tym `CookieConsentBanner` i Chatwoot).

---

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

Integracja GTM **nie wprowadza żadnych nowych komponentów UI, reguł CSS, bibliotek zewnętrznych ani stylów inline w komponentach React**. Cały istniejący Design System projektu pozostaje w 100% nienaruszony:

- **Pliki tokenów i stylów bazowych (tylko do zachowania ciągłości — zakaz modyfikacji w tym zadaniu):**
  - `src/styles/tokens.css` — paleta kolorów dla Dark Mode (`:root`: `--color-bg: #000000`, `--color-bg-soft: #09090b`, `--color-bg-card: #18181b`, `--color-fg: #ffffff`, `--color-border: #27272a`, `--brand-primary: #2f5bff`) oraz Light Mode (`:root[data-theme='light']`: `--color-bg: #ffffff`, `--color-bg-soft: #f8fafc`, `--color-fg: #0f172a`, `--color-border: #e5e7eb`, `--color-accent: #2f5bff`), siatka odstępów `4px/8px` (`--space-4`..`--space-128`), typografia (`--font-stack`, `--font-mono`), promienie (`--radius-sm`..`--radius-pill`), cienie (`--shadow-card`, `--shadow-visual`) i układ (`--topbar-h: 64px`, `--container-max: 1200px`).
  - `src/styles/globals.css` — reset, `overflow-x: clip`, `:focus-visible`, `.skip-link`.
  - `src/styles/cookie-consent.css` — istniejący baner zgód chatu (`.cookie-consent__banner`, `z-index: 1000`) i reguła widoczności Chatwoot (`html:not([data-chatwoot-visible])`).
- **Ochrona przed FOUC (Light/Dark Mode Bootstrap):**
  - W `index.html` istnieje synchroniczny skrypt inicjalizujący `document.documentElement.setAttribute('data-theme', theme)` z `localStorage.getItem('ui.theme')` / `prefers-color-scheme`.
  - Wstrzykiwany przez wtyczkę Vite skrypt GTM w `<head>` **nie może blokować, opóźniać ani zakłócać** działania skryptu `data-theme`.
- **Zgodność z regułą „Zero Foreign Styles” i testami regresji:**
  - `tests/landing-page-ui.test.tsx` weryfikuje brak atrybutów `[style]` wewnątrz wyrenderowanego drzewa React (`#app`).
  - Jedyny dopuszczalny atrybut `style="display:none;visibility:hidden"` znajduje się wyłącznie na oficjalnym elemencie fallback `<iframe>` wewnątrz `<noscript>` wstrzykiwanego bezpośrednio w `<body>` **poza** kontenerem `<div id="app">`.

---

## 2. Układ, Hierarchia Wizualna i Akcje CTA

- **Brak zmian w hierarchii wizualnej i CTA:**
  - Istniejąca hierarchia w `src/App.tsx` (Primary CTA: `Start building`, Secondary: `Log in`, przełącznik `ThemeToggle`, sekcje `Hero` -> `FinalCta`, `Footer`, podstrony `/terms` i `/privacy` w `src/pages/LegalPage.tsx`, `CookieConsentBanner` oraz widget Chatwoot) pozostaje **w 100% niezmieniona**.
  - Zakres zadania jawnie wyklucza modyfikację banera cookies oraz dodawanie nowych kontrolek UI.
- **Kontrakt umiejscowienia w strukturze DOM (`index.html` po transformacji Vite):**
  ```text
  <!doctype html>
  <html lang="en" data-theme="dark|light">
    <head>
      ... (istniejące meta, favicon, canonical, skrypt data-theme)
      [warunkowo, gdy VITE_GTM_CONTAINER_ID pasuje do /^GTM-[A-Z0-9]+$/i]:
      <script>/* oficjalny bootstrap GTM: window.dataLayer + async gtm.js */</script>
    </head>
    <body>
      [warunkowo, prepend przed #app]:
      <noscript>
        <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-..."
                height="0" width="0"
                style="display:none;visibility:hidden"></iframe>
      </noscript>
      <div id="app">... (React SPA: LandingPage / LegalPage + CookieConsentBanner)</div>
      <script type="module" src="/src/main.tsx"></script>
    </body>
  </html>
  ```
- **Gwarancja braku przesunięcia układu (CLS = 0):**
  - Element `<noscript>` nie zajmuje miejsca w przepływie dokumentu (przy włączonym JS jest nieaktywny; przy wyłączonym JS `iframe` ma wymiary `0×0` oraz `display:none;visibility:hidden`).
  - Pierwszy widoczny element wizualny (`header.topbar`) musi zachować dokładną pozycję `top: 0` bez żadnego dodatkowego marginesu ani pustej linii nad paskiem nawigacji.
- **Zasoby graficzne i SVG:** Brak nowych ikon, logotypów lub grafik wektorowych. Istniejące zasoby (`/favicon.svg`, `/assets/brand/asyncode-logo-color.svg`, `/assets/brand/asyncode-mark-color.svg`, `/assets/brand/asyncode-mark-white.svg`) pozostają bez zmian.

---

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Dla integracji headless/analitycznej 4 stany cyklu życia definiują zachowanie UI i DOM w każdym scenariuszu uruchomienia:

| Stan | Scenariusz / Warunek | Oczekiwane zachowanie UI, DOM i Runtime |
| --- | --- | --- |
| **1. Loading / Pending** | Ładowanie `gtm.js` podczas startu strony (`VITE_GTM_CONTAINER_ID` ustawione) | Skrypt GTM tworzy tag `<script>` z `async = true`, dzięki czemu **nie blokuje** renderowania pierwszego ekranu (FCP), inicjalizacji `data-theme`, hydracji `#app` ani interakcji z nawigacją, `Hero` czy `CookieConsentBanner`. Brak migotania i przesunięć układu (CLS = 0). |
| **2. Empty / Disabled** | Brak `VITE_GTM_CONTAINER_ID` (dev, test, self-hosted) lub niepoprawny format ID (niepasujący do `/^GTM-[A-Z0-9]+$/i`) | **Zero iniekcji:** `index.html` (oraz skopiowane `dist/terms/index.html`, `dist/privacy/index.html`) nie zawiera ani inline `<script>` GTM, ani `<noscript>` z iframe. W runtime `window.dataLayer` jest `undefined`, brak żądań sieciowych do `googletagmanager.com` / `google-analytics.com`. |
| **3. Error / Blocked** | Zablokowanie `gtm.js` przez AdBlocker, brak sieci, timeout lub rygorystyczną politykę CSP | **Cicha degradacja (graceful degradation):** brak nieobsłużonych wyjątków JS blokujących Reacta, brak jakichkolwiek banerów/toastów błędów dla użytkownika końcowego. Wszystkie funkcje landing page, stron prawnych, `CookieConsentBanner` i Chatwoot działają bez zakłóceń. Przy poprawnie skonfigurowanym CSP (wg `deploy/nginx/csp-google.conf`) brak błędów CSP w konsoli. |
| **4. Populated / Active** | Poprawne `VITE_GTM_CONTAINER_ID` (np. `GTM-PZK28L6G`) na wszystkich trasach (`/`, `/terms`, `/privacy`) — tryb JS ON oraz JS OFF | **JS ON:** `window.dataLayer` zawiera wpis inicjalizujący `event: 'gtm.js'` z `gtm.start`, sieć pobiera `https://www.googletagmanager.com/gtm.js?id=GTM-PZK28L6G`, wizualnie strona jest identyczna piksel-w-piksel z bazą. **JS OFF:** `<noscript>` z iframe `0×0` (`display:none;visibility:hidden`) pozostaje całkowicie niewidoczny i nie rozbija układu. |

---

## 4. Responsywność (Desktop 1440×900 & Mobile 390×844)

- **Brak wpływu na viewporty `1440×900` i `390×844`:**
  - Wstrzyknięty `<noscript>` w `<body>` nie może powodować powstawania paska przewijania poziomego (zachowane `overflow-x: clip` z `src/styles/globals.css`) ani dodatkowej wysokości strony.
  - Na Desktopie (`1440×900`) i Mobile (`390×844`) na wszystkich trasach (`/`, `/terms`, `/privacy`) w obu motywach (Light Mode i Dark Mode):
    - `header.topbar` utrzymuje wysokość `--topbar-h: 64px` i poprawne przypięcie bez przesunięć.
    - Menu mobilne (`.topbar-menu-toggle`, `#primary-navigation`), `.cookie-consent__banner` (`z-index: 1000`, `safe-area-inset-*`) oraz widget Chatwoot nie ulegają zasłonięciu ani kolizji z-index.
- **Skalowalność grafiki wektorowej:** Bez zmian — nie dodano nowych zasobów SVG; istniejące logo desktopowe (`155×28`) i sygnet mobilny (`23×28`) pozostają nienaruszone.

---

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- **Kolejność fokusu i nawigacja klawiaturą:**
  - Element `<a href="#hero" class="skip-link">Skip to content</a>` w `src/App.tsx` **musi pozostać pierwszym elementem przyjmującym fokus** po naciśnięciu klawisza `Tab`.
  - Wstrzyknięty `<noscript>` z ukrytym `<iframe>` (`height="0" width="0" style="display:none;visibility:hidden"`) **nie może** pojawiać się w kolejności `Tab` ani być odczytywany przez czytniki ekranu (w trybie JS ON przeglądarka traktuje zawartość `<noscript>` jako nieaktywną; w trybie JS OFF `display:none;visibility:hidden` wyklucza `iframe` z drzewa dostępności).
- **Semantyka landmarków i unikalność ID:**
  - Liczba i hierarchia landmarków (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) oraz pojedynczy nagłówek `<h1>` pozostają bez zmian.
  - Wstrzykiwane tagi GTM nie dodają żadnych zduplikowanych atrybutów `id` w DOM.
- **Kontrast i preferencje użytkownika:**
  - Kontrast w Light Mode i Dark Mode (WCAG AA/AAA w `src/styles/tokens.css`), obsługa `:focus-visible`, `Escape` w menu mobilnym oraz `prefers-reduced-motion` pozostają w 100% nienaruszone.

---

## 6. Kontrakt Micro-copy

- **Interfejs użytkownika (UI):**
  - **Brak zmian w tekstach interfejsu użytkownika.** Wszystkie istniejące etykiety, nagłówki, przyciski i komunikaty w języku angielskim (`src/App.tsx`, `src/components/CookieConsentBanner.tsx`, `src/constants/legal.ts`) pozostają bez zmian (baner zgód cookies jest jawnie poza zakresem tego zadania).
  - Błędy sieciowe lub blokady GTM nigdy nie wyświetlają użytkownikowi surowych komunikatów technicznych ani toastów.
- **Dokumentacja techniczna i konfiguracja (dla developerów / DevOps):**
  - `.env.example` — czytelny komentarz i przykładowy wpis `VITE_GTM_CONTAINER_ID=` (pusty lub zakomentowany z przykładem `GTM-PZK28L6G`, aby domyślnie w dev/self-hosted tag nie był wstrzykiwany).
  - `README.md` — zwięzła sekcja `Google Tag Manager (GTM) integration` opisująca zmienną `VITE_GTM_CONTAINER_ID`, zachowanie w dev vs prod (brak zmiennej = brak iniekcji) oraz odwołanie do zalecanej konfiguracji CSP.
  - `deploy/nginx/csp-google.conf` — gotowy, czytelny przykład rozszerzenia dyrektyw `script-src`, `connect-src`, `img-src`, `frame-src` dla hostów `googletagmanager.com`, `google-analytics.com`, `region1.google-analytics.com` z wyraźną notatką o zachowaniu istniejących dyrektyw (w tym Chatwoot).

---

## 7. Kierunek Estetyczny (Adaptacja do Promptu / Domyślny Styl Prosty i Nowoczesny) oraz Guidelines Graficzne

- **Kierunek estetyczny:** Prompt użytkownika nie wprowadza żadnego redesignu ani nowych elementów wizualnych. Obowiązuje pełne poszanowanie istniejącej estetyki projektu **Simple & Modern / Monochromatic Dark Enterprise** (z pełnym wsparciem Light Mode) zdefiniowanej w `src/styles/tokens.css`:
  - **Zasada 60-30-10 i gradacja powierzchni:** dominujące tło (`--color-bg`), powierzchnie drugorzędne (`--color-bg-soft`, `--color-bg-card`), oszczędny akcent marki (`--brand-primary: #2f5bff`, `--color-accent-brand`) oraz subtelne obramowania `1px` (`--color-border`).
  - **Siatka `4px/8px` i wyrównanie optyczne:** brak jakichkolwiek przesunięć siatki lub odstępów spowodowanych wstrzyknięciem znaczników GTM.
  - **Typografia i ikonografia:** zachowana skala typograficzna (`--text-h1`..`--text-eyebrow`, szerokość wiersza `60–75ch`, `tabular-nums` dla metryk i kodu) oraz spójna rodzina ikon `StrokeIcon`.
- **Kryterium odbioru wizualnego (`visual_ui_review`):**
  - **100% zgodności pikselowej (Zero Visual Regression)** na Desktopie (`1440×900`) i Mobile (`390×844`) w Light Mode i Dark Mode na `/`, `/terms` i `/privacy`, przy jednoczesnym potwierdzeniu poprawnej obecności/nieobecności GTM w DOM (`<script>` w `<head>`, `<noscript>` w `<body>`) oraz braku błędów CSP/konsoli.
