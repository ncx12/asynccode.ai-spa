Wdrożyłem rozwiązanie dla zadania „Integracja Cookie Consent + Chatwoot na asyncode.ai (ładowanie po zgodzie, użycie endpointu SFaaS)”:

### Co zostało naprawione i dodane

1. **Aktualizacja sekcji Privacy** (`src/constants/legal.ts`, `tests/legal-pages.test.tsx`)

   - Rozszerzono sekcję `local-storage` w `PRIVACY_POLICY` o informacje o zapisywaniu decyzji zgody na cookies czatu w `localStorage`, funkcjonalnych cookies Chatwoot (`cw_conversation`, `cw_user_*`) ładowanych wyłącznie po akceptacji oraz możliwości cofnięcia zgody w dowolnym momencie przez „Cookie settings”.

   - Dodano asercje w `tests/legal-pages.test.tsx` weryfikujące nową treść Privacy Policy oraz obecność bannera zgody na trasach prawnych (`/terms`, `/privacy`).

   - Zweryfikowano całość poleceniami `npm test` (22 pliki, 319 testów), `npm run typecheck` oraz `npm run build`.
