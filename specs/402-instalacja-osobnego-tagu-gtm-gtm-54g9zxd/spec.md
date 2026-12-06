# Spec (DELTA) — Instalacja osobnego tagu GTM (GTM-54G9ZXDS) na panel.asyncode.ai

Problem
- Potrzebny jest oddzielny kontener GTM dla panel.asyncode.ai, w pełnej separacji od landingu asyncode.ai.
- Repo już posiada wtyczkę Vite `gtmTagManager()` w vite.config.ts, która warunkowo wstrzykuje bootstrap GTM wg `VITE_GTM_CONTAINER_ID`, ale nie dodaje drugiego skryptu inicjalizującego `window.dataLayer` i `gtag('js', new Date())` z przekazanego snippetu.

Business Invariants / Edge Cases
- Ładowanie GTM tylko gdy `VITE_GTM_CONTAINER_ID` spełnia wzorzec `GTM-[A-Z0-9]+`; brak tagów gdy zmienna pusta/niepoprawna (dev/test pozostają bez GTM).
- Skrypt musi być asynchroniczny i nie blokować renderowania; brak błędów w konsoli.
- Zachowana separacja od landingu: brak hardcodu ID w kodzie; aktywacja wyłącznie przez zmienną środowiskową na panel.asyncode.ai.
- Iniekcja musi obejmować: 1) bootstrap GTM (już jest), 2) dodatkowy inline `<script>` z `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());` zgodnie z wymaganiem. Podwójna inicjalizacja `dataLayer` ma być idempotentna.

Concrete QA Scenarios
1) Build produkcyjny z `VITE_GTM_CONTAINER_ID=GTM-54G9ZXDS`:
   - W `<head>` jest inline `<script>` ładujący `https://www.googletagmanager.com/gtm.js?id=GTM-54G9ZXDS` (async poprzez bootstrap IIFE) oraz osobny inline `<script>` z `window.dataLayer`, `gtag` i `gtag('js', new Date())`.
   - W `<body>` na początku znajduje się `<noscript>` iframe z `ns.html?id=GTM-54G9ZXDS`.
   - Network: `gtm.js` pobrany, Console: brak błędów.
2) Build bez `VITE_GTM_CONTAINER_ID` lub z nieprawidłowym ID:
   - Brak jakichkolwiek tagów GTM i brak błędów w konsoli.
3) Weryfikacja separacji:
   - W repo landingu brak zmian konfiguracyjnych; w tym repo nie ma hardcodu ID. Włączanie/wyłączanie kontrolowane wyłącznie przez env.

[UI_SCOPE: NONE]
