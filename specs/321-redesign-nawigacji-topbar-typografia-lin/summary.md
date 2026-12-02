Wdrożyłem rozwiązanie dla zadania „Redesign nawigacji (topbar): typografia linków, hierarchia przycisków i spójność kontrolek”:

### Co zostało naprawione i dodane

1. **System typografii, hierarchia akcji, kontrolki 44px i separacja topbara** (`src/styles/tokens.css`, `src/styles/sections.css`)
   - Dodano tokeny separacji stanu spoczynkowego `--color-topbar-rest-border` i `--color-topbar-rest-scrim` w `:root` (dark) oraz `:root[data-theme='light']` (light); bazowy `.topbar` stosuje subtelny gradient scrim oraz dolne obramowanie, a `.topbar.is-scrolled, .topbar.is-menu-open` wyłącza gradient (`background-image: none`).
   - Zmieniono `.topbar-link` na sentence case (`letter-spacing: normal`, brak `text-transform: uppercase`), jednolity rozmiar `var(--text-small)` (14px) na wszystkich szerokościach ≥1024px, pigułkę hover `::before` (32px przy celu dotykowym 44px) oraz 2px wskaźnik aktywnej sekcji `::after` / `.is-active`.
   - Wprowadzono wyraźną hierarchię akcji: `.topbar-login` w wariancie ghost (`background-color: transparent`, `border-color: transparent`), `.topbar-cta` jako jedyny przycisk solid (`font-weight: 600`, hover zachowuje wypełnienie przez `--color-fg-muted`, aktywny `translateY(1px)`).
   - Ujednolicono wysokość i kształt kontrolek za pomocą `--topbar-control-h: 44px` oraz `border-radius: var(--radius-pill)` dla `.theme-toggle` i `.topbar-menu-toggle` (osobne reguły CSS, spójne stany hover/focus-visible).
   - Dostosowano media queries (`1024–1279px` z kompaktowym znakiem logo, `<1024px` z panelem 16px i pionowym wskaźnikiem po lewej, `≤400px` oraz `≤359px`) i dodano blok `@media (prefers-reduced-motion: reduce)` wyłączający przejścia oraz `transform` w topbarze.

2. **Wyróżnienie aktywnej sekcji (scroll-spy)** (`src/hooks/useActiveSection.ts`, `src/App.tsx`)
   - Zaimplementowano hook `useActiveSection(ids)` oraz czystą funkcję `resolveActiveSection(orderedIds, intersecting)` oparte o `IntersectionObserver` z `ACTIVE_SECTION_ROOT_MARGIN = '-64px 0px -60% 0px'`, bezpiecznym guardem braku API i czyszczeniem przez `disconnect()`.
   - Podłączono `useActiveSection` w `src/App.tsx` dla `NAV_SECTION_IDS` z ustawianiem klasy `is-active` oraz `aria-current="location"` wyłącznie na aktywnym linku nawigacji bez zmian w `NAV_LINKS` ani logice menu mobilnego.

3. **Testy kontraktowe i regresji** (`tests/topbar-navigation.test.tsx`, `tests/landing-page-ui.test.tsx`)
   - Dodano nowy pakiet `tests/topbar-navigation.test.tsx` (11 testów) pokrywający `resolveActiveSection`, integrację `<App />` z lokalnym mockiem `IntersectionObserver` (obserwacja 7 sekcji, priorytet kolejności, czyszczenie, brak API, `disconnect` przy unmount) oraz kontrakty CSS/tokenów AC-2…AC-6.
   - Zaktualizowano `tests/landing-page-ui.test.tsx` o nowy kontrakt CSS `.theme-toggle` (`--topbar-control-h`, `--radius-pill`, `background: transparent`) oraz dopuszczenie gradientu scrim w `.topbar`.
   - Zweryfikowano wszystkie bramki: `npm run typecheck`, `npm test` (16/16 plików, 229/229 testów) oraz `npm run build` zakończone sukcesem.
