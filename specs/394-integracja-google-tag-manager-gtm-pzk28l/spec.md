Feature: Integracja Google Tag Manager (GTM-PZK28L6G) w aplikacji SFaaS (repo: landing SPA Vite + React)

Cel biznesowy
- Umożliwić pomiar ruchu i konwersji przez GTM na wszystkich stronach SPA (landing) — zgodnie z FR.

Zakres (dostosowany do Vite SPA)
- Wstrzyknięcie oficjalnego snippetu GTM (dataLayer.push({'gtm.start'..., event:'gtm.js'}); ładowanie gtm.js z googletagmanager.com) oraz fallback <noscript> z iframe https://www.googletagmanager.com/ns.html?id=... .
- Implementacja jako wtyczka Vite transformująca index.html (inject-only when configured), aby:
  - dodać inline <script> (GTM bootstrap) w <head>,
  - dodać <noscript> z iframe na początku <body>,
  - wykonać to WYŁĄCZNIE, gdy ustawiona jest publiczna zmienna środowiskowa z ID kontenera.
- Publiczna zmienna środowiskowa: VITE_GTM_CONTAINER_ID (np. GTM-PZK28L6G). Brak zmiennej lub niepoprawny format => brak iniekcji (żaden skrypt/iframe Google nie jest ładowany).
- Dokumentacja deployu i przykładowy wpis do .env dotyczący VITE_GTM_CONTAINER_ID.
- Rekomendacja rozszerzenia CSP na warstwie serwera (Nginx/Cloud) o niezbędne hosty GTM/GA4.

Poza zakresem
- Banner zgód cookies i logika opt-in/opt-out.
- Konfiguracja tagów/zdarzeń w panelu GTM/GA4.
- Aplikacja mobilna i panel dashboard (poza tym repozytorium).

Decyzje architektoniczne
- Vite-first injection: zamiast modyfikować kod aplikacji (App.tsx) lub index.html na sztywno, używamy dedykowanej wtyczki Vite (transformIndexHtml). Pozwala to warunkowo wstrzykiwać snippet i <noscript> tylko gdy istnieje VITE_GTM_CONTAINER_ID — spełnia bezpiecznie wymaganie "brak zmiennej = brak ładowania" oraz dostarcza <noscript> widoczne bez JS.
- Brak mieszania z gtag('js'): używamy wyłącznie oficjalnego bootstrapu GTM (dataLayer + gtm.js), zgodnie z wymaganiem.
- Format walidacji ID: akceptujemy wyłącznie ciągi pasujące do /^GTM-[A-Z0-9]+$/i — inne wartości są ignorowane.
- CSP: repo nie posiada dedykowanego modułu CSP; dostarczamy dokładne zalecenia konfiguracyjne dla reverse proxy/headrów. Nie osłabiamy istniejących dyrektyw.

Szczegóły implementacyjne
1) Wtyczka Vite gtmTagManager(gtmId?: string):
   - API: Plugin Vite z hookiem transformIndexHtml.
   - Gdy gtmId spełnia /^GTM-[A-Z0-9]+$/i — zwraca:
     - tag inline <script> w <head>: oficjalny bootstrap GTM z dataLayer i asynchronicznym dołączeniem gtm.js?id=GTM-... (zgodnie z dokumentacją Google Tag Manager for Web sites).
     - tag <noscript> w <body> (prepend): <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-..." height="0" width="0" style="display:none;visibility:hidden"></iframe>.
   - W przeciwnym razie (brak/niepoprawny ID) — brak modyfikacji HTML.

2) Integracja we vite.config.ts:
   - Przejście na funkcję konfiguracyjną export default defineConfig(({ mode }) => ...), załadowanie env przez loadEnv(mode, process.cwd(), '').
   - Pobranie const gtmId = env.VITE_GTM_CONTAINER_ID; dodanie pluginu gtmTagManager(gtmId) obok istniejących pluginów react() i staticRouteEntries().
   - Eksport nazwany gtmTagManager (do testów jednostkowych).

3) Dokumentacja i .env:
   - README: sekcja "Google Tag Manager (GTM) integration" z przykładem:
     - .env.production: VITE_GTM_CONTAINER_ID=GTM-PZK28L6G
     - Brak wartości w dev/self-hosted => snippet NIE jest wstrzykiwany.
   - CSP (reverse proxy / CDN) — zalecane hosty (przykład dla Nginx Content-Security-Policy header):
     - script-src: https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com
     - connect-src: https://www.google-analytics.com https://region1.google-analytics.com
     - img-src: https://www.googletagmanager.com https://www.google-analytics.com
     - frame-src: https://www.googletagmanager.com
     - Uwaga: zachować dotychczasowe dyrektywy (self, data:, inne istniejące integracje), nie dopuszczać 'unsafe-inline' poza niezbędnym inline bootstrapem GTM (który działa bez eval dzięki asynchronicznemu <script> tworzonemu dynamicznie przez snippet).

Akceptacja / testy
- Gdy VITE_GTM_CONTAINER_ID jest ustawione:
  - build zawiera w index.html inline <script> GTM w <head> i <noscript> iframe w <body>,
  - runtime: okno zawiera window.dataLayer z eventem 'gtm.js' (inicjalizacja snippetu),
  - network: ładuje się https://www.googletagmanager.com/gtm.js?id=GTM-PZK28L6G.
- Gdy zmienna nie jest ustawiona lub nieprawidłowa:
  - build NIE zawiera żadnego skryptu/iframe GTM,
  - runtime: window.dataLayer jest nieokreślone, brak zapytań do domen Google.
- CSP: przy aktywnym GTM — brak naruszeń CSP dla googletagmanager.com / google-analytics.com / region1.google-analytics.com.
- Brak regresji w istniejącym Chatwoot i testach landing page.

Ryzyka i kompatybilność
- Inline script w <head> — standardowy snippet GTM. Nie łamie testów (istnieją testy dot. inline STYLI — nie dot. skryptów).
- Wtyczka działa w dev/preview/build, kondycjonalnie; przy braku VITE_GTM_CONTAINER_ID — efekt zerowy.
- Chatwoot: bez zmian, dalej warunkowo aktywowany po consent w App.tsx.

Checklist ręcznego QA (do użycia przez UI/UX na etapie visual_ui_review)
- Z VITE_GTM_CONTAINER_ID ustawionym: sprawdzić w DevTools -> Network, że ładuje się gtm.js i brak błędów CSP; w Elements -> <noscript> z iframe.
- Bez VITE_GTM_CONTAINER_ID: brak żądania do googletagmanager.com, brak <noscript> iframe w DOM.

