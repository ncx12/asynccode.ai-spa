# Plan (DELTA)

Zakres edycji (reuse-first):
- vite.config.ts
  - Funkcja: export function gtmTagManager(gtmId?: string)
  - Modyfikacja: rozszerzenie `transformIndexHtml()` o dodatkowy inline `<script>` w `<head>` z inicjalizacją `window.dataLayer`, definicją `gtag()` i wywołaniem `gtag('js', new Date())`, przed istniejącym bootstrapem GTM.
- .env.example
  - Doprecyzowanie komentarza + przykładowy (zakomentowany) identyfikator `GTM-54G9ZXDS` dla panelu.
- tests/gtm-plugin.test.ts (nowy)
  - Test jednostkowy weryfikujący, że `gtmTagManager('GTM-54G9ZXDS').transformIndexHtml()` zwraca: (1) snippet inicjalizacji dataLayer/gtag, (2) bootstrap GTM ładujący `gtm.js?id=GTM-54G9ZXDS` (async), (3) znacznik `<noscript>` z `ns.html?id=...`.

Before -> After (kontrakt transformIndexHtml):
- Before: Zwraca [ head:<script>(bootstrap GTM IIFE wstawiające async `gtm.js`), body-prepend:<noscript><iframe …> ].
- After: Zwraca [ head:<script>(`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`), head:<script>(bootstrap GTM IIFE jak dotąd), body-prepend:<noscript><iframe …> ].

Konfiguracja/aktyacja:
- Uruchomienie wyłącznie gdy `VITE_GTM_CONTAINER_ID` spełnia `^GTM-[A-Z0-9]+$` (status quo — bez zmian).
- Brak hardcodu ID; aktywacja per-środowisko (panel.asyncode.ai: `GTM-54G9ZXDS`).

Brak nowych zależności, brak zmian w SPA komponentach. 