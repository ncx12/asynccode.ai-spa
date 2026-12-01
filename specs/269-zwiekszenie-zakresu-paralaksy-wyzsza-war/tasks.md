# Tasks: Zwiększenie zakresu paralaksy

Zadania sekwencyjne, w jednym worktree.

- [ ] T001 [US1] [C:5] **Zakres 48 px i zapas siatki Hero**: W `src/lib/parallax.ts` ustawić `PARALLAX_MAX_OFFSET_PX = 48`; w `src/lib/heroDotSimulation.ts` wyprowadzić `PARALLAX_PX_PER_DEG` ze stałej i dodać `overscanPx`; w `src/components/HeroDotField.tsx` przekazać zapas do `createDotField` (wg `plan.md`). Zaktualizować `tests/parallax.test.ts`, `tests/shift-parallax.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`; w `tests/hero-dot-simulation.test.ts` dodać testy: pokrycie ≥ `overscanPx` na każdej krawędzi (dla 48 i 64 px offsetu), domyślna geometria bez zmian, limit `MAX_DOTS`. Zielone `npm run typecheck`, `npm test`, `npm run build`.
- [ ] T002 [US2] [C:3] **Weryfikacja wizualna**: Przejść scenariusze QA ze `specs/269-zwiekszenie-zakresu-paralaksy-wyzsza-war/spec.md` w przeglądarce (desktop i mobile, dark i light), sprawdzając także 64 px jako górną granicę (przywrócić 48). Artefakt w sekcji 2 poprawić minimalnie w `src/styles/sections.css`. W opisie PR podać wynik, punkty do design review i to, czego nie dało się sprawdzić (np. fizyczny tilt na urządzeniu).
