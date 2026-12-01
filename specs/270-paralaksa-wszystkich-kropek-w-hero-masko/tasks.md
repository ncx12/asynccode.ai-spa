# Tasks

Zadania sekwencyjne, w jednym worktree (oba edytują `src/styles/sections.css`).

- [X] T001 [US1] [C:3] **Hero: jedna warstwa kropek i wygaszenie u dołu**: w `src/styles/sections.css` dodać dolne wygaszenie maski `.hero-dot-field`, ukryć `.hero-section-blend::after` przy `data-dot-field='active'`, zmienić maskę `.section-shift::before` wg `plan.md`. Zaktualizować asercję maski w `tests/hero-dot-field.test.tsx` i dodać asercje nowych reguł (FR-001–FR-003). Uruchomić `npm test`.
- [ ] T002 [US2] [C:5] **Sekcja 3: paralaksa kratki przez istniejący hook**: stała w `src/lib/parallax.ts`, parametr `maxOffsetPx` w `src/hooks/usePointerParallax.ts`, warstwa `.audit-grid-backdrop` w `src/components/USP.tsx`, style w `src/styles/sections.css`. Testy w `tests/shift-parallax.test.tsx` (domyślne ±48 px bez regresji) i `tests/audit-pipeline.test.tsx` (amplituda ±16 px, zmienne tylko na warstwie dekoracyjnej, reduced motion, `aria-hidden`, kontrakt CSS), wg scenariuszy 2–5 ze `spec.md`. Uruchomić `npm test`, `npm run typecheck`, `npm run build`.
