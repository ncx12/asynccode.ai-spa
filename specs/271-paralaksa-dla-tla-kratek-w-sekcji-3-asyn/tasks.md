# Tasks

- [X] T001 [US1] [C:2] **Zwiększenie amplitudy paralaksy kratki do 24 px**: w `src/lib/parallax.ts` ustaw `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX = 24`; zaktualizuj asercje amplitudy kratki w `tests/audit-pipeline.test.tsx` i `tests/shift-parallax.test.tsx` (nie zmieniaj wartości czasowych 16 ms). Bez zmian w `USP.tsx`, hooku i CSS. Weryfikacja: `npm test`, `npm run typecheck`, `npm run build`.
