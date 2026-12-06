- [ ] T001 [US1] [C:5] **Rozszerzenie wtyczki Vite o inicjalizację dataLayer/gtag**: W `vite.config.ts` w funkcji `gtmTagManager()` dodaj drugi tag `<script>` w `<head>` (przed bootstrapem GTM) z treścią:
      `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());` wraz z zachowaniem dotychczasowego bootstrapu i `<noscript>`.
      Uruchom `pnpm typecheck && pnpm test`.
- [ ] T002 [US1] [C:3] **Aktualizacja przykładu env**: W `.env.example` doprecyzuj komentarz i dodaj zakomentowany przykład `VITE_GTM_CONTAINER_ID=GTM-54G9ZXDS` jako wzorzec dla panelu.
- [ ] T003 [US1] [C:4] **Test jednostkowy wtyczki GTM**: Dodaj `tests/gtm-plugin.test.ts` pokrywający `gtmTagManager('GTM-54G9ZXDS')`: asercje, że `transformIndexHtml()` zwraca 3 wpisy: (1) head `<script>` z `window.dataLayer` i `gtag('js', new Date())`, (2) head `<script>` z bootstrapem wstawiającym async `gtm.js?id=GTM-54G9ZXDS`, (3) body-prepend `<noscript>` z `ns.html?id=GTM-54G9ZXDS`.

> **Status:** T001–T003 NIE zostały zrealizowane w tym repozytorium (landing `asyncode.ai`). Zmiany wycofano w commicie `d6b44af`, ponieważ docelowym repozytorium jest panel `panel.asyncode.ai` (projekt `sfaas`). Zadanie należy uruchomić ponownie w projekcie `sfaas`.
