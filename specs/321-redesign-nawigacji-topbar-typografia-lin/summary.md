Wdrożyłem rozwiązanie dla zadania „Redesign nawigacji (topbar): typografia linków, hierarchia przycisków i spójność kontrolek”:

### Co zostało naprawione i dodane

1. **Tokeny separacji topbara** (`src/styles/tokens.css`)
   - Dodano tokeny `--color-topbar-rest-border` oraz `--color-topbar-rest-scrim` w obu blokach motywów (`:root` dark oraz `:root[data-theme='light']`), umożliwiające subtelną separację paska od sekcji Hero przed przewinięciem.

2. **Redesign typografii, hierarchii akcji, kontrolek i responsywności topbara** (`src/styles/sections.css`)
   - W `.topbar` zdefiniowano zmienne lokalne `--topbar-control-h: 44px` oraz `--topbar-link-pill-h: 32px`, dodano spoczynkowe tło `linear-gradient` z `--color-topbar-rest-scrim` i dolną krawędź `--color-topbar-rest-border`, a w `.topbar.is-scrolled, .topbar.is-menu-open` wyzerowano `background-image: none`.
   - Zaktualizowano `.topbar-nav` (wyśrodkowanie `flex: 1 1 auto`, `justify-content: center`, `min-width: 0`, `gap: var(--space-4)`) i `.topbar-link`: usunięto `text-transform: uppercase` oraz rozstrzelenie liter (`letter-spacing: normal`), ustawiono `var(--text-small)` (14px), pigułkę hover 32px w `::before` z zachowaniem celu dotykowego 44px oraz 2px wskaźnik aktywnej sekcji w `::after` dla `.is-active`.
   - Rozdzielono hierarchię akcji w `.topbar-actions`: `.topbar-login` jako przycisk drugorzędny typu ghost (`background-color: transparent`, `border-color: transparent`), `.topbar-cta` jako jedyne główne CTA solid (`font-weight: 600`, wypełnienie `--color-fg`, hover `--color-fg-muted` bez utraty wypełnienia, `:active` z `translateY(1px)`).
   - Ujednolicono `.theme-toggle` i `.topbar-menu-toggle` (osobne reguły CSS zachowujące kontrakty selektorów) do wspólnego rozmiaru `var(--topbar-control-h)` (44×44px), kształtu `--radius-pill` i obramowania `--color-border`; dodano `margin-inline-end: var(--space-4)` na `.topbar-actions .theme-toggle` po regule bazowej.
   - Zaktualizowano media queries (`1024–1279px` z kompaktowym znakiem logo bez zmniejszania fontu linków, `1024–1199px` z `padding-inline: var(--space-24)`, `max-width: 1023px` z panelem 16px, przewijaniem `max-height`/`overflow-y: auto` i pionowym wskaźnikiem aktywnej sekcji po lewej, `max-width: 400px` oraz nowy `max-width: 359px`) i dodano dedykowany blok `@media (prefers-reduced-motion: reduce)` wyłączający przejścia i transformacje w topbarze.

3. **Hook scroll-spy aktywnej sekcji** (`src/hooks/useActiveSection.ts`)
   - Zdefiniowano stałą `ACTIVE_SECTION_ROOT_MARGIN = '-64px 0px -60% 0px'` (górny margines dopasowany do `--topbar-h`) oraz czystą funkcję `resolveActiveSection(orderedIds, intersecting)` zwracającą pierwsze `id` z `orderedIds` obecne w zbiorze przecinających sekcji albo `null`.
   - Zaimplementowano hook `useActiveSection(ids)` z guardem na brak `window`/`IntersectionObserver` (bezpieczny w jsdom/SSR), pojedynczym `IntersectionObserver` obserwującym elementy `document.getElementById(id)`, lokalnym `Set<string>` aktualizowanym na podstawie `entry.isIntersecting`, stabilną zależnością efektu `ids.join('|')` oraz `observer.disconnect()` w cleanupie.
