# Tasks: Redesign nawigacji (topbar) — typografia linków, hierarchia przycisków i spójność kontrolek

Konwencja: `[P]` = może iść równolegle; `[US*]` = user story ze `spec.md`; `[C:n]` = złożoność. Wszystkie zadania wykonywalne w CLI (bez ręcznego QA w przeglądarce — checklista QA jest w `spec.md`). Treść, `href` i kolejność `NAV_LINKS` oraz logika menu mobilnego — **bez zmian**.

## Phase 1 — Style i tokeny

- [X] T001 [P] [US1] [US2] [US3] [US5] [C:5] **Redesign CSS topbara + tokeny separacji** (`src/styles/tokens.css`, `src/styles/sections.css` blok „Top-Bar” ~1228–1398 i reguły `.topbar*` w media queries ~4105–4198, ~4410–4422): wg `plan.md` „Projekt — CSS” i „Projekt — tokeny”:
  - `tokens.css`: `--color-topbar-rest-border` i `--color-topbar-rest-scrim` w `:root` i `:root[data-theme='light']` (wartości z FR-006).
  - `.topbar`: `--topbar-control-h: 44px`, scrim `background-image` + `border-bottom` z tokenów rest; `.topbar.is-scrolled, .topbar.is-menu-open` + `background-image: none`.
  - `.topbar-nav` (`flex: 1 1 auto`, `justify-content: center`, `min-width: 0`, `gap: var(--space-4)`); `.topbar-link` sentence case (usunąć `text-transform: uppercase`, `letter-spacing: normal`), 14px, pill, hover/active, `::after` wskaźnik + `.is-active` (FR-001).
  - `.topbar-login` ghost (`border-color`/`background-color: transparent`), `.topbar-cta` solid `font-weight: 600`, hover `--color-fg-muted` (bez `transparent`), `:active translateY(1px)`; `.topbar-actions` `gap: var(--space-8)`, `flex-shrink: 0`; `.topbar-actions .theme-toggle { margin-inline-end: var(--space-4) }` umieszczone **po** bazowej `.theme-toggle {` (FR-002).
  - `.theme-toggle` i `.topbar-menu-toggle` jako **osobne** reguły (nie łączyć selektorów — kontrakt regexów w testach): `width/height: var(--topbar-control-h)`, `border-radius: var(--radius-pill)`, `border: 1px solid var(--color-border)`, `background: transparent`, `color: var(--color-fg)`; osobne `:hover` (`--color-bg-card-hover`, `--color-border-hover`); `.theme-toggle:focus-visible` bez zmian (FR-003).
  - Media queries: zmodyfikować istniejące bloki `max-width: 1199px` (usunąć reguły `.topbar-link`/przycisków), `1024–1279px` (znak logo zamiast pełnego, paddingi bez zmniejszania fontu), `max-width: 1023px` (panel: 16px, sentence case, `--radius-sm`, aktywny z paskiem po lewej), `max-width: 400px`; dodać `@media (max-width: 359px)` (FR-005).
  - Blok `@media (prefers-reduced-motion: reduce)` w sekcji Top-Bar (`transition: none` dla 7 selektorów, `.topbar-cta:active { transform: none }`) (FR-007).
  - Tylko `var(--…)` w kolorach w `sections.css`; brak `will-change`, `background-attachment`, `perspective`; `--topbar-h` bez zmian.

## Phase 2 — Aktywna sekcja

- [X] T002 [P] [US4] [C:4] **Hook scroll-spy** (`src/hooks/useActiveSection.ts`, nowy): `ACTIVE_SECTION_ROOT_MARGIN = '-64px 0px -60% 0px'`, czysta `resolveActiveSection(orderedIds, intersecting)` (pierwszy z `orderedIds` obecny w secie, inaczej `null`) oraz `useActiveSection(ids)` — guard braku `window`/`IntersectionObserver`, jeden observer na elementy `getElementById`, aktualizacja `Set` po `entry.isIntersecting`, `disconnect()` w cleanup, zależność efektu `ids.join('|')` (FR-008, plan „Projekt — hook”).

- [ ] T003 [US4] [C:3] **Integracja z headerem** (`src/App.tsx`; zależy od T002): moduł-poziom `NAV_SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1))`, `const activeSectionId = useActiveSection(NAV_SECTION_IDS)`; w mapie `NAV_LINKS` klasa `topbar-link is-active` i `aria-current="location"` tylko dla aktywnego linku (`undefined` dla pozostałych). Pozostała logika `App` (scroll `is-scrolled`, menu mobilne, `section-fade`) — bez zmian.

## Phase 3 — Testy i bramki

- [ ] T004 [US1] [US2] [US3] [US4] [US5] [C:4] **Testy kontraktowe + bramki regresji** (`tests/topbar-navigation.test.tsx` nowy, `tests/landing-page-ui.test.tsx`; zależy od T001–T003):
  - `tests/landing-page-ui.test.tsx`, test „mounts ThemeToggle first in .topbar-actions…”: zamień asercje `width: 32px` / `height: 32px` / `background: var(--color-bg-card)` / `not.toContain('min-height: 44px')` na `width: var(--topbar-control-h);`, `height: var(--topbar-control-h);`, `border-radius: var(--radius-pill);`, `background: transparent;`, `not.toContain('32px')`, `not.toContain('--radius-sm')`; asercje `border`, `color`, `:hover`, `:focus-visible` i kolejności akcji — bez zmian. Kontrakt `NAV_LINKS`, akcji i menu mobilnego — bez zmian (muszą przechodzić).
  - `tests/topbar-navigation.test.tsx`:
    - `resolveActiveSection`: pusty set → `null`; `{pricing}` → `pricing`; `{speckit, how}` → `how`; id spoza listy ignorowane.
    - Integracja z `<App />` + lokalny mock `IntersectionObserver` (rejestr instancji z `options`, `observe`/`disconnect` spy; wybór obserwatora po `rootMargin === ACTIVE_SECTION_ROOT_MARGIN`): wywołanie callbacku z `#pricing` intersecting → tylko `a[href="#pricing"]` ma `.is-active` i `aria-current="location"`; `#how` + `#speckit` → aktywny `#how`; potem oba `isIntersecting: false` → żaden link bez `aria-current`; observer obserwuje 7 elementów; unmount → `disconnect` wywołany. Bez mocka (`IntersectionObserver` usunięty z `globalThis`) → render bez błędu, zero `[aria-current]` w `.topbar-nav`. Przywracanie globali w `afterEach` (wzorzec `snapshotProperty`/`restoreProperty` z `tests/how-stepper.test.tsx`, lokalnie).
    - Kontrakt CSS (po usunięciu komentarzy; lokalny `stripCssComments`): AC-2 (żadna reguła z `.topbar-link` w selektorze nie ma `text-transform: uppercase` ani `letter-spacing` ≠ `normal`; bazowa `.topbar-link` ma `font-size: var(--text-small)`; brak `--text-eyebrow` w regułach `.topbar-link`), AC-3 (`.topbar-login` ghost, `.topbar-cta` `font-weight: 600`, `.topbar-cta:hover` bez `transparent`), AC-4 (`.topbar {` zawiera `--topbar-control-h: 44px`; `.topbar-menu-toggle {` ma `width/height: var(--topbar-control-h)` i `border-radius: var(--radius-pill)`), AC-5 (oba tokeny rest w obu blokach `tokens.css`; `.topbar.is-scrolled` z `background-image: none`), AC-6 (blok `@media (prefers-reduced-motion: reduce)` z `.topbar-link` i `transition: none`).
  - Bramki: `npm run typecheck`, `npm test`, `npm run build` — wszystko zielone.
