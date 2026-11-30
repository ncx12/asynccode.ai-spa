# Tasks: Hero: paralaksa i subtelne 3D

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)  
Przed pierwszym uruchomieniem testów: `npm ci`.

`[P]` = można wykonać równolegle (różne pliki).

## Phase 1: Foundation

- [X] T001 [US1] [C:1] **Token prędkości**: W `src/styles/tokens.css` obok `--hero-dots-speed` dodać `--hero-dots-speed-parallax: 56s;`.

## Phase 2: User Story 1 - Paralaksa kropek (P1, MVP)

- [X] T002 [US1] [C:4] **CSS paralaksy**: W `src/styles/sections.css` po bloku reduced motion dla `.section-hero.has-gradient::after` dodać blok desktopowy z plan.md: `background-attachment: fixed`, wolniejszy dryf oraz `transform: none` dla `.section-hero.section-fade.will-animate.is-visible` (bez tego `fixed` nie działa).

## Phase 3: User Story 2 - Tilt mockupu (P2)

- [X] T003 [US2] [C:3] **CSS tiltu**: W `src/styles/sections.css` po `.hero-board-img` dodać blok desktopowy z plan.md (`perspective`, `transform` na zmiennych `--hero-tilt-x/y`, `transition` ease-out, `will-change`).
- [X] T004 [P] [US2] [C:5] **Hook tiltu**: Utworzyć `src/hooks/useHeroTilt.ts` według plan.md: guard media query z obsługą `change`, `IntersectionObserver`, throttle rAF, clamp ±3°, reset i pełny cleanup. Eksportować `HERO_TILT_MEDIA_QUERY` i `HERO_TILT_MAX_DEG`.
- [X] T005 [US2] [C:2] **Podpięcie w Hero**: W `src/components/Hero.tsx` dodać dwa refy i wywołanie `useHeroTilt`, bez zmian DOM i treści. Zależy od T004.

## Phase 4: User Story 3 - Dostępność, wydajność, weryfikacja (P1)

- [X] T006 [P] [US3] [C:4] **Testy**: Utworzyć `tests/hero-parallax-tilt.test.tsx` z mockami `matchMedia`, `IntersectionObserver` i rAF (przywracanymi po każdym teście). Hook: brak nasłuchu bez dopasowania i bez API; jedna klatka na serię zdarzeń; wartości w ±3° i poprawne znaki; reset po `mouseleave`, wyjściu z viewportu, zmianie media query i unmount. CSS: `background-attachment: fixed`, `perspective` i `will-change` występują tylko w blokach z zapytaniem równym `HERO_TILT_MEDIA_QUERY`; jest nadpisanie `transform: none` dla hero; token 56s. Istniejące testy przechodzą bez osłabiania asercji.
- [X] T007 [US3] [C:4] **Weryfikacja końcowa**: `npm test`, `npm run typecheck`, `npm run build`. W przeglądarce: 1440px i 1024px z myszą (paralaksa naprawdę widoczna po załadowaniu strony, tilt, powrót, krawędzie i rogi ramki, ostrość obrazu, ok. 60 fps); 768px i 375px oraz emulacja dotyku (brak tiltu i `fixed`, dryf jak w #250); reduced motion (statycznie, 0.4); konsola bez ostrzeżeń; brak poziomego scrolla; Lighthouse >= 90, LCP/CLS względem stanu przed zmianą. Zgłosić każdą kontrolę, której nie dało się wykonać.
- [X] T008 [P] [US3] [C:2] **Brief**: W `docs/landing-page-brief.md` (ok. linii 33, 54, 69, 253) dopisać desktopową paralaksę, wolniejszy dryf, tilt ±3° i warunki wyłączenia.

## Dependencies

- T001 → T002 → T003 (ten sam plik CSS).
- T004 → T005.
- T006 po T002, T003, T005; T008 po T002 i T003.
- T007 na końcu.

## Strategy

MVP to T001–T002. Potem tilt (T003–T005), testy, brief i weryfikacja.
