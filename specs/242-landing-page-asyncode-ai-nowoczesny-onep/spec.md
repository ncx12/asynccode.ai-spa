# Spec — Landing page asyncode.ai (nowoczesny one‑pager React, bez backendu)

Autor: Agent Architekt (SpecKit)
Feature branch: 242-landing-page-asyncode-ai-nowoczesny-onep
Status: Proposed (SPECIFY)

1. Cel i zakres
- Stworzenie statycznego, nowoczesnego i minimalistycznego one‑pagera w React (SPA) bez backendu, gotowego do hostingu (Netlify/Vercel/Static).
- Monochromatyczny branding (czerni/bieli), użycie dostarczonych grafik (SVG logo/mark, board.png).
- Pełna responsywność, lekkość i wysoka wydajność (Lighthouse 90+), microinteractions (hover, smooth scroll), dostępność AA.
- Treści w języku polskim, z możliwością łatwej modyfikacji.

Out of scope
- Brak backendu, formularzy, realnego live chatu lub zbierania danych.
- Brak CMS/i18n (jedna wersja językowa).

2. Architektura i technologia
- Framework: React 18 (SPA), bez routera (nawigacja kotwicami do sekcji).
- Bundler: Vite (build statyczny do katalogu dist/).
- Język: TypeScript (preferowane) — prosta struktura typów, brak skomplikowanego modelu danych.
- Style: czysty CSS z tokenami (CSS variables) + modułowe pliki sekcji.
- Assets: trzymane w public/assets/ (import jako ścieżki statyczne).
- Brak zewnętrznych UI/frameworków; systemowe fonty, minimalne zależności.

3. Struktura katalogów (docelowa)
- index.html — punkt wejścia Vite
- vite.config.ts, tsconfig.json, package.json
- public/
  - assets/brand/
    - asyncode-logo.svg, asyncode-logo-white.svg, asyncode-mark.svg, asyncode-mark-white.svg
    - asyncode-logo-mono-black.svg, asyncode-logo-mono-white.svg, asyncode-logo-no-tld.svg
  - assets/img/
    - asyncode-logo-board.png
  - favicon.svg|ico (opcjonalnie na bazie mark)
- src/
  - main.tsx, App.tsx
  - styles/
    - tokens.css (zmienne kolorów/typografii), globals.css (reset i globalne)
    - sections.css (wspólne utilsy sekcji)
  - components/
    - Hero.tsx, USP.tsx, HowItWorks.tsx, ProductVisuals.tsx, LiveChatFab.tsx, Footer.tsx
    - icons/LinkedIn.tsx (prosty inline SVG)

4. Zasoby graficzne (źródła i mapowanie)
Do repozytorium wdrożeniowego należy skopiować następujące pliki z .sfaas-attachments/ do public/assets/ (bez commitowania .sfaas-attachments/):
- .sfaas-attachments/asyncode-logo.svg -> public/assets/brand/asyncode-logo.svg
- .sfaas-attachments/asyncode-logo-white.svg -> public/assets/brand/asyncode-logo-white.svg
- .sfaas-attachments/asyncode-logo-mono-black.svg -> public/assets/brand/asyncode-logo-mono-black.svg
- .sfaas-attachments/asyncode-logo-mono-white.svg -> public/assets/brand/asyncode-logo-mono-white.svg
- .sfaas-attachments/asyncode-logo-no-tld.svg -> public/assets/brand/asyncode-logo-no-tld.svg
- .sfaas-attachments/asyncode-mark.svg -> public/assets/brand/asyncode-mark.svg
- .sfaas-attachments/asyncode-mark-white.svg -> public/assets/brand/asyncode-mark-white.svg
- .sfaas-attachments/asyncode-loader.svg -> public/assets/brand/asyncode-loader.svg (opcjonalnie)
- .sfaas-attachments/asyncode-logo-board.png -> public/assets/img/asyncode-logo-board.png

5. UX/UI — layout, treści, zachowania
- Styl: czysty, monochromatyczny (kontrast 10:1), dużo „oddechu”, mocna typografia.
- Nawigacja: lekki top‑bar (logo + skróty do sekcji: Mocne strony, Jak to działa, Kontakt), smooth scroll (CSS: scroll-behavior: smooth). Top‑bar może być sticky.
- Sekcje:
  1) Hero (id="hero")
     - Logo (wariant w zależności od tła), tytuł i krótki opis.
     - CTA „Poznaj asyncode.ai” (scroll do #usp).
     - Kompozycja 2‑kolumnowa desktop: tekst po lewej, obraz (board.png) po prawej; jedna kolumna na mobile.
     - Przykładowy tekst:
       - H1: „asyncode.ai – Twój asystent AI do generowania backlogów i wdrożeń.”
       - Lead: „Minimum formalności, pełna kontrola procesu.”
  2) Mocne strony (USP) (id="usp") — wypunktowane przewagi:
     - Automatyzacja pracy devów i PO: AI sam generuje backlogi, prowadzi zadania, nadzoruje postęp.
     - Generowanie zadań po polsku lub angielsku, bez wchodzenia w kod.
     - Pełna widoczność procesu, statusy i historia zadań na dashboardzie.
     - Ścisła izolacja projektów i RBAC – bezpieczeństwo i przejrzystość.
     - Działa na chmurze lub lokalnie – start bez integracji własnych modeli.
     - Dodatkowe detale (krótkie zdania pomocnicze) można dodać w implementacji, zachowując minimalizm.
  3) Jak to działa (id="how") — 4 proste kroki (kafelki z numeracją):
     - 1. Zakładasz projekt
     - 2. Zlecasz zadania AI
     - 3. AI generuje kod lub backlog
     - 4. Review i integracja
  4) Wizualizacje produktu (id="visuals")
     - Wyświetlenie asyncode-logo-board.png jako hero/duża ilustracja lub tło sekcji, z opisem alt.
     - Możliwy efekt subtelnego parallax (CSS only: background-attachment: fixed na desktop, bez JS; z poszanowaniem prefers-reduced-motion).
  5) Livechat placeholder
     - Pływający, okrągły przycisk w prawym dolnym rogu (FAB), z ikoną dymku/marki. Bez akcji; aria-disabled.
  6) Stopka (id="contact")
     - Minimalistyczna: logo (wersja mono), prawa autorskie, ikona LinkedIn (link do profilu do uzupełnienia), miejsce na GitHub/Twitter (opcjonalnie). 

- Microinteractions:
  - Hover states na linkach/CTA (zmiana krycia/obrysu), czas trwania 150–200ms, ease-out.
  - Subtelne fade‑in sekcji przy wejściu w viewport wyłącznie CSS (animacja odroczona; fallback statyczny).

- Responsywność (breakpointy referencyjne):
  - Mobile: <640px — jedna kolumna, większe marginesy wewnętrzne.
  - Tablet: 640–1024px — siatka 2‑kolumnowa tam, gdzie ma to sens (Hero/USP/Visuals).
  - Desktop: ≥1024px — siatka 12 kolumn (mentalny model), max‑width kontenera 1200–1280px.

- Dostępność:
  - Kontrasty WCAG AA, focus outline widoczny, aria‑label dla FAB, alt dla obrazów, semantyczne nagłówki H1/H2.
  - Wsparcie prefers-reduced-motion (wyłączenie animacji niekrytycznych).

6. Wytyczne stylistyczne (tokens)
- Kolory (CSS variables w :root):
  - --bg: #000000; --bg-soft: #0A0A0A; --fg: #FFFFFF; --fg-muted: #BFBFBF; --border: #2A2A2A.
- Typografia:
  - Font stack: system-ui, -apple-system, Segoe UI, Roboto, Inter, Helvetica, Arial, sans-serif.
  - Skala: H1 44–56px/1.1, H2 28–36px/1.2, lead 18–20px/1.6, body 16–18px/1.6.
- Elementy UI:
  - Button/CTA: obrys 1px (--border), tło transparent/--fg na hover (odwrócenie kolorów), promień 9999px, padding 12–16px.

7. Komponenty (kontrakty i odpowiedzialności)
- App.tsx — składa sekcje w kolejności: Hero, USP, HowItWorks, ProductVisuals, Footer; renderuje LiveChatFab globalnie; dostarcza anchors id.
- Hero.tsx — wyświetla logo, H1, lead, CTA scroll do #usp, grafikę board (po prawej na desktop). Props: none.
- USP.tsx — lista 5 głównych punktów (z FR) jako karty lub list‑items. Props: none.
- HowItWorks.tsx — 4 kroki w układzie siatki; numeracja 1–4. Props: none.
- ProductVisuals.tsx — obraz board.png (img loading=lazy) z podpisem. Props: none.
- LiveChatFab.tsx — okrągły przycisk fixed bottom-right, aria-disabled, title="Livechat wkrótce". Props: none.
- Footer.tsx — logo mono, © rok dynamicznie, ikona LinkedIn (src/components/icons/LinkedIn.tsx) z rel="noopener". Props: none.
- icons/LinkedIn.tsx — prosty inline SVG; fill zależny od bieżącego koloru.

8. SEO, wydajność i jakość
- SEO:
  - <title>asyncode.ai — asystent AI do generowania backlogów i wdrożeń</title>
  - <meta name="description" content="Twój AI asystent do prowadzenia rozwoju produktu — generuje backlogi, prowadzi zadania i dba o przejrzystość procesu.">
  - Open Graph: og:title, og:description, og:image (public/assets/img/asyncode-logo-board.png), og:type=website.
- Performance:
  - Tylko niezbędne zależności; board.png lazy + width/height ustawione; rozmiar JS < 90KB gzip.
  - Lighthouse 90+ (Performance, Accessibility, Best Practices, SEO) na mobile i desktop.
- QA/kompatybilność: Chrome, Safari, Firefox, Edge (2 najnowsze wersje), iOS/Android.

9. Teksty (finalne propozycje — możliwe drobne modyfikacje stylistyczne w implementacji)
- Hero:
  - H1: „asyncode.ai – Twój asystent AI do generowania backlogów i wdrożeń.”
  - Lead: „Minimum formalności, pełna kontrola procesu.”
  - CTA: „Poznaj asyncode.ai”
- USP (nagłówek: „Mocne strony asyncode.ai”):
  - Automatyzacja pracy devów i PO — AI sam generuje backlogi, prowadzi zadania, nadzoruje postęp.
  - Dwujęzyczne zadania — generowanie po polsku lub angielsku, bez wchodzenia w kod.
  - Przejrzystość procesu — statusy i historia zadań na jednym dashboardzie.
  - Bezpieczeństwo i izolacja — ścisła izolacja projektów i RBAC.
  - Elastyczne uruchomienie — chmura lub lokalnie, bez integracji własnych modeli na start.
- Jak to działa:
  - 1. Zakładasz projekt  •  2. Zlecasz zadania AI  •  3. AI generuje kod lub backlog  •  4. Review i integracja
- Wizualizacje: podpis pod obrazem (opcjonalnie): „Widok tablicy zadań asyncode.ai (przykład)”
- Stopka: „© asyncode.ai {ROK}. Wszystkie prawa zastrzeżone.” + „LinkedIn”.

10. Kryteria akceptacji (DoD)
- UI/UX
  - Sekcje: Hero, USP, Jak to działa, Wizualizacje, Livechat placeholder, Stopka — obecne, estetyczne i zgodne z monochromatycznym stylem.
  - Smooth scroll działa dla odnośników nawigacji i CTA (bez JS, CSS scroll-behavior wystarczy).
  - Livechat FAB widoczny na każdej sekcji, nieaktywowany (aria-disabled, cursor: not-allowed/tooltip „Wkrótce”).
  - Pełna responsywność (mobile-first) i poprawne rozmieszczenie elementów na 3 progach: mobile/tablet/desktop.
- Techniczne
  - Brak błędów w konsoli przeglądarki; build Vite przechodzi i generuje dist/.
  - Obrazy i SVG poprawnie ładują się z public/assets/.
  - Lighthouse 90+ (P, A, BP, SEO) dla przykładowej strony zbudowanej lokalnie.
- Dostępność
  - Kontrast AA, alt‑teksty, focus outlines, aria‑label dla fab, semantyka nagłówków.
- SEO
  - Ustawione meta title/description, OG meta, poprawne atrybuty lang, canonical (opcjonalnie).

11. Ryzyka i ograniczenia
- Zależność od obrazka board.png (rozmiar). Mitigacja: lazy‑loading + zdefiniowane wymiary i maksymalna szerokość.
- Różne warianty logo (czarne/białe) — należy dobrać wersję względem tła; alternatywnie użyć mask‑image lub invert na ciemnym tle.
- Brak treści dynamicznych — intencjonalne, landing marketingowy.

12. Deployment i hosting
- Build: npm run build (Vite) -> dist/ (statyczne pliki).
- Netlify: publish = dist, Node 18+, prosty redirect na index.html (opcjonalny, SPA; jednak korzystamy z anchorów, więc brak routera => brak koniecznych rewrites).
- Vercel: projekt jako „Other / Vite”, komenda build: vite build, output: dist. Brak serverless.

13. Konwencje kodu
- Nazewnictwo komponentów PascalCase, funkcji camelCase.
- CSS: BEM‑like klasy pomocniczo, ale preferowane semantyczne klasy sekcji (np. section-hero, section-usp). Zmienne tylko w tokens.css.

14. Testy i weryfikacja ręczna (skrót)
- Sprawdź na iPhone SE/Android małym ekranie oraz desktop 1440px.
- Kliknij CTA i link w nav — przewinięcie gładkie do sekcji.
- Sprawdź klawiszem Tab: focus widoczny, FAB pomijany przez czytnik (aria-disabled, tabindex="-1" nie jest konieczny; jeśli obecny, komunikat „Wkrótce”).
- Lighthouse: uruchom w trybie InPrivate i zanotuj wyniki.
