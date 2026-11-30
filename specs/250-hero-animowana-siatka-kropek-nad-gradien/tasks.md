# Tasks: Hero: animowana siatka kropek nad gradientem

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)  
Przed pierwszym uruchomieniem testów: `npm ci`.

`[P]` = można wykonać równolegle (różne pliki).

## Phase 1: Foundation

- [X] T001 [US1] [C:2] **Tokeny kropek**: W `src/styles/tokens.css` dodać `--hero-dots`, `--hero-dots-size` i `--hero-dots-speed` według plan.md.

## Phase 2: User Story 1 - Animowana siatka (P1, MVP)

- [X] T002 [US1] [C:3] **Warstwa i animacja**: W `src/styles/sections.css` po regule `.section-hero.has-gradient::before` dodać regułę `::after` i `@keyframes heroDotsDrift` według plan.md, bez komentarza bezpośrednio przed `::after`. Nie zmieniać `Hero.tsx`.

## Phase 3: User Story 2 - Dostępność i wydajność (P1)

- [X] T003 [US2] [C:2] **Reduced motion**: W `src/styles/sections.css`, po regule z T002, dodać `@media (prefers-reduced-motion: reduce)` z `animation: none` i `opacity: 0.4` dla `.section-hero.has-gradient::after`.
- [X] T004 [P] [US2] [C:3] **Testy CSS**: W `tests/landing-page-ui.test.tsx` rozszerzyć blok „Hero gradient rules” (i jego komentarz) o asercje: trzy tokeny (data-URL z `circle`, prędkość 25–30 s); deklaracje `::after` z FR-002–FR-005; `@keyframes heroDotsDrift` z `background-position`; reguła reduced motion z `animation: none` i `opacity: 0.4`. Zachować zakaz animacji dla reguły głównej i `::before`.
- [ ] T005 [P] [US2] [C:2] **Brief**: W `docs/landing-page-brief.md` zaktualizować opisy tła hero (ok. linii 33, 54, 253): statyczny `::before` oraz dryfująca siatka kropek w `::after`, statyczna przy reduced motion.

## Phase 4: Polish

- [ ] T006 [US2] [C:3] **Weryfikacja końcowa**: Uruchomić `npm test`, `npm run typecheck`, `npm run build`; sprawdzić podgląd przy 375px i 1440px (widoczność, płynność, brak szwu i migotania, czytelność tekstu i CTA), emulację reduced motion, brak nowych żądań oraz LCP/CLS w Lighthouse względem stanu przed zmianą. Zgłosić każdą kontrolę, której nie dało się wykonać. Potwierdzić brak zmian w `src/components/Hero.tsx`.

## Dependencies

- T001 → T002 → T003.
- T004 i T005 po T003; mogą iść równolegle.
- T006 na końcu.

## Strategy

MVP to T001–T003 (wydawane razem, aby animacja nie trafiła bez obsługi reduced motion). Potem testy, brief i weryfikacja.
