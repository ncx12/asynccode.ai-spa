Wdrożyłem rozwiązanie dla zadania „Delikatniejsza paralaksa w hero banner i implementacja paralaksy kratek w tle sekcji 3”:

### Co zostało naprawione i dodane

1. **Złagodzenie paralaksy kropek w hero** (`src/lib/parallax.ts`, `src/lib/heroDotSimulation.ts`, `src/components/HeroDotField.tsx`)

   - Dodano stałą `HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24` wraz z komentarzem kalibracyjnym w `src/lib/parallax.ts`.

   - Zmieniono `PARALLAX_PX_PER_DEG` w `src/lib/heroDotSimulation.ts` na `HERO_DOTS_PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG` (8 px/° zamiast 16 px/°).

   - Zaktualizowano `overscanPx` w `src/components/HeroDotField.tsx` na `HERO_DOTS_PARALLAX_MAX_OFFSET_PX + WAVE_CONFIG.amplitudePx` (32 px) oraz usunięto nieużywany import `PARALLAX_MAX_OFFSET_PX`.

2. **Zabezpieczenie paralaksy kratki w sekcji 3 i testy** (`tests/audit-pipeline.test.tsx`, `tests/parallax.test.ts`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`)

   - Dodano w `tests/audit-pipeline.test.tsx` asercje niezmiennika `0 < AUDIT_GRID_PARALLAX_MAX_OFFSET_PX <= 32` potwierdzające bezpieczną amplitudę (24 px) dla tła `.audit-grid-backdrop` w sekcji 3 bez modyfikacji jej kodu produkcyjnego.

   - Zweryfikowano całość poleceniem `npm run typecheck && npm test && npm run build` (9 plików testowych, 125 testów zaliczonych, build produkcyjny bez błędów).
