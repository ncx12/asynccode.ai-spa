# Tasks #281: How it works — oś „ticket → reviewed PR”

Wejście: `spec.md`, `plan.md` w tym katalogu. Przed startem `npm ci`. `[P]` = można równolegle (różne pliki, brak zależności w obrębie fazy).

## Faza 1: Fundament
- [X] T001 [P] [US1] [C:4] **Dane etapów i mocków**: Utworzyć `src/constants/howItWorks.tsx` z typami i 4 etapami wg plan.md „Dane” oraz FR-002, FR-006, FR-008 (copy tytułów/opisów przeniesione bez zmian z `src/components/HowItWorks.tsx`). Weryfikacja: `npm run typecheck`.
- [X] T002 [P] [US3] [C:2] **Stała parallaksy**: W `src/lib/parallax.ts` dodać `HOW_GRID_SCROLL_PARALLAX_PX = 16` (≤32) z komentarzem; asercja w `tests/parallax.test.ts`.

## Faza 2: US1 — treść i statyczna lista (MVP)
- [X] T003 [US1] [C:4] **Komponenty prezentacji artefaktów**: `src/components/how-it-works/ArtifactMock.tsx`, `ArtifactPanel.tsx` (ramka okna/terminala) i `RoleChips.tsx`; bez `form`/`input`/`button`/`a`, bez inline `style` i H4 (FR-006–FR-008). Zależy od T001.
- [X] T004 [US1] [C:4] **Statyczna lista i cienki kontener**: `src/components/how-it-works/HowStageList.tsx`; przebudować `src/components/HowItWorks.tsx` (nagłówek bez zmian, `id="how"`, `section-fade`, `aria-labelledby`, na tym etapie zawsze lista). Reużyć `StrokeIcon`. Zależy od T003.

## Faza 3: US2 — stepper i aktywacja
- [X] T005 [P] [US2] [C:4] **Hook trybu układu**: `src/components/how-it-works/useHowLayoutMode.ts` wg plan.md (fallback bez `matchMedia`/`IntersectionObserver`, reakcja na zmianę progu 1024px, cleanup).
- [X] T006 [P] [US2] [C:6] **Hook scrolla**: `src/components/how-it-works/useStageScroll.ts` — obserwator z pasem centralnym, `computeStageProgress`, rAF, `--how-progress`, cleanup (plan.md „useStageScroll”).
- [ ] T007 [US2] [C:6] **Stepper tablist i panel**: `src/components/how-it-works/HowStepper.tsx` (+ ewentualnie `HowTimeline.tsx`): ARIA, roving tabIndex, strzałki/Home/End, fokus bez odskoków, 4 panele z `data-active`, linia postępu; podpiąć w `src/components/HowItWorks.tsx` przez `useHowLayoutMode`. Zależy od T004–T006.

## Faza 4: US3 — wygląd i ruch
- [ ] T008 [US3] [C:6] **Style sekcji**: W `src/styles/sections.css` usunąć stare `.how-grid`/`.how-card*` (także z media queries) i dodać układ, sticky, listę mobile, chipy, focus ringi, crossfade i typing tylko w `no-preference`, `overflow: clip`; bez gradientów i nowych hexów; ewentualne tokeny w `src/styles/tokens.css` dla obu motywów z kontrastem ≥4.5:1. Zależy od T007.
- [ ] T009 [US3] [C:3] **Parallaksa tła**: W `src/components/HowItWorks.tsx` dodać `.how-backdrop` (`aria-hidden`) i `useScrollParallax(sectionRef, backdropRef, HOW_GRID_SCROLL_PARALLAX_PX)`; styl backdropu w `src/styles/sections.css` wg plan.md. Zależy od T002, T008.

## Faza 5: Testy i domknięcie
- [ ] T010 [P] [US2] [C:4] **Testy nowej sekcji**: `tests/how-it-works.test.tsx`: 4 etapy i artefakty; przełączanie klikiem i klawiaturą (`aria-selected`, `aria-controls`, `data-active`, fokus); aktywacja przez mock obserwatora; `computeStageProgress`; fallback bez `IntersectionObserver` i osobno bez `matchMedia`; tryb mobile i zmiana progu; reduced motion (wg plan.md „Blast radius i testy”); kontrakt CSS (sticky, `overflow: clip`, brak `.how-grid`); cleanup po unmount.
- [ ] T011 [P] [US1] [C:3] **Regresja landing**: Zaktualizować asercje sekcji 4 w `tests/landing-page-ui.test.tsx` (`.how-stage-title`, `.how-step-num`), nie osłabiając kontroli gradientów, hexów, `form` i `[style]`.
- [ ] T012 [P] [US1] [C:2] **Notatka w briefie**: W `docs/landing-page-brief.md`, Section 4, dopisać krótki opis prezentacji (stepper + panel, lista na mobile/fallback, reduced motion); copy bez zmian.
- [ ] T013 [US1] [C:2] **Bramka jakości**: `npm run typecheck`, `npm test`, `npm run build` przechodzą (brak skryptu `lint` w repo). Zależy od T001–T012.

## Zależności
T001 → T003 → T004 → T007 → T008 → T009 → T010 → T013. Równolegle: T001+T002; T005+T006; T010+T011+T012.
