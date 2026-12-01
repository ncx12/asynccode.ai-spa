Wdrożyłem rozwiązanie dla zadania „Paralaksa dla tła „kratek” w sekcji 3 (asyncode.ai spa)”:

### Co zostało naprawione i dodane

1. **Konfiguracja amplitudy paralaksy kratki** (`src/lib/parallax.ts`)

   - Zwiększono stałą `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX` z `16` do `24` px na oś, zachowując amplitudę niższą niż w sekcji hero (`PARALLAX_MAX_OFFSET_PX = 48`) i mieszczącą się w zapasie warstwy (`--space-32 = 32 px`).

   - Bez zmian w `src/components/USP.tsx`, `src/hooks/usePointerParallax.ts` oraz arkuszach CSS.

2. **Aktualizacja testów jednostkowych i integracyjnych** (`tests/audit-pipeline.test.tsx`, `tests/shift-parallax.test.tsx`)

   - Zaktualizowano asercje amplitudy kratki z `16` na `24` px dla kursora, dotyku, orientacji urządzenia (`deviceorientation`) oraz `CustomOffsetHarness`, pozostawiając wartości czasowe klatek (`16` ms) bez zmian.

   - Zweryfikowano powiązane zestawy testów (`tests/parallax.test.ts`, `tests/audit-pipeline.test.tsx`, `tests/shift-parallax.test.tsx` — 23/23 testy zaliczone).
