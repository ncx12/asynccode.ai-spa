# Tasks

- [X] T001 [US1] [C:4] **Złagodzenie paralaksy kropek hero**: dodać `HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24` z komentarzem kalibracyjnym w `src/lib/parallax.ts`, użyć jej w `src/lib/heroDotSimulation.ts` (`PARALLAX_PX_PER_DEG`) i `src/components/HeroDotField.tsx` (`overscanPx`); zaktualizować `tests/parallax.test.ts`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`.
- [ ] T002 [US2] [C:2] **Zabezpieczenie paralaksy kratki w sekcji 3**: po T001 dodać w `tests/audit-pipeline.test.tsx` asercję `0 < AUDIT_GRID_PARALLAX_MAX_OFFSET_PX <= 32` (istniejące testy ruchu mysz/dotyk/tilt muszą przejść bez zmian w kodzie sekcji 3); uruchomić `npm run typecheck && npm test && npm run build`.
