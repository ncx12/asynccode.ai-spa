### Co zostało naprawione i dodane

- [X] T003 — Style modala (dark/light, RWD, reduced motion):

1. Utworzono kompletny arkusz stylów `src/styles/contact-modal.css`:
   - Backdrop modala: półprzezroczysty, rozmyty (`color-mix` + `backdrop-filter: blur(9px)`), wyśrodkowanie panelu, szeroki zasięg `z-index` (>1300).
   - Panel modala: tło `--color-bg-card`, tekst `--color-fg`, obramowanie i zaokrąglenia jak karty pricing, `max-width: 520px`, responsywne ograniczenia wysokości i szerokości (`max-height: calc(100dvh - 32px)`, marginesy, overscroll block/auto).
   - Pola formularza: focus ring na `--brand-primary`, stany `[aria-invalid='true']` bazujące na nowych tokenach błędu (`--color-accent-danger`, `--color-accent-danger-soft`), alert błędu stylowany jasno/czytelnie.
   - Stan sukcesu (`contact-modal-success`) — gradient na `--color-accent-success`, czytelny tekst, ikona, border-radius.
   - Przycisk zamykania × (`contact-modal-close`): proper focus style, wysokokontrastowy, bez tła.
   - Akcje: `.cta-btn`/`.cta-btn-secondary` mają prawidłowy styl także jako `<button>` dzięki ujednoliceniu w sekcji `.cta-btn, .cta-btn-secondary` w `sections.css` (font: inherit, cursor: pointer, border reset dla buttonów, transitions, touch area, disabled styl).
   - Responsywność: mobile (`@media (max-width: 640px)`) — panel full-width z bezpiecznym marginesem, przyciski na 100%, żadnych poziomych scrolli nawet na najmniejszym viewport.
   - Ruch ograniczony (`@media (prefers-reduced-motion: reduce)`) — animacje/transition wyłączone.

2. Dodano tokeny `--color-accent-danger`, `--color-accent-danger-soft` do `src/styles/tokens.css` zarówno w `:root` (dark) jak i `:root[data-theme='light']` (light), idealnie kompatybilne z aktualnymi tokenami success/warning/info.

3. Ujednolicono style przycisków CTA (`.cta-btn`, `.cta-btn-secondary`) w `src/styles/sections.css`, żeby `<button>` i `<a>` wyglądały identycznie w sekcji Pricing i Final CTA niezależnie od renderowanego elementu, także full-width w panelu kontaktowym na mobile.

4. W `src/styles/legal.css` dodano reset/skin do klasy `button.legal-mail-link`, by taki <button> wyglądał wizualnie jak inline-link na stronach prawnych i jasno sygnalizował focus.

Wszystkie pliki CSS zostały ręcznie zredagowane, zachowane tylko konieczne nadpisania — żaden inny kod nie został zmieniony.
