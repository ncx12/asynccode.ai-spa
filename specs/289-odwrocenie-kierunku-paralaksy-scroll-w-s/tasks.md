# Tasks 289

- [X] T001 [US1] [C:3] **Odwrócenie znaku paralaksy tła USP**: W `src/styles/sections.css` w regule `.section-audit .audit-grid-backdrop` zmienić `transform` na `translate3d(0, calc(var(--scroll-parallax-y, 0px) * -1), 0)`. Zaktualizować asercje stringa transform w `tests/audit-pipeline.test.tsx` (~l.691) i `tests/scroll-parallax.test.tsx` (~l.1054) oraz dodać asercję, że reguła zawiera `* -1`. Uruchomić `vitest run tests/audit-pipeline.test.tsx tests/scroll-parallax.test.tsx tests/how-it-works.test.tsx` oraz `typecheck`.
