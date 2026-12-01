# Specyfikacja: Sekcja Tiered SpecKit — kropki na przecięciach kratki

- **Branch**: `297-sekcja-tiered-speckit-kropki-na-przeciec`
- **Complexity**: LOW
- **UI Scope**: MINOR

## Cel i wymagania funkcjonalne
- **FR-001 (Warstwa kropek)**: Kropki są dodatkową warstwą `background-image` w istniejącej regule `.section-speckit::before` (kratka od połowy sekcji w dół, `inset: 50% 0 0 0`). Bez zmian we wspólnej regule `::before`/`::after` ani w poświacie `::after`.
- **FR-002 (Siatka i przesunięcie)**: Kropki używają tego samego kroku `--space-32` co linie i są wyśrodkowane dokładnie na przecięciu linii (przesunięcie `calc(50% - 1.5px) -1.5px` względem pozycji kafelka linii), więc pozostają na przecięciach przy każdej szerokości viewportu.
- **FR-003 (Rozmiar i kolor)**: Kropka ma średnicę ok. 2–3 px i jest wyraźniejsza od linii. Kolor wynika z tokenów kropek hero (`--hero-dot-field-color` i `--hero-dot-field-alpha`); bez nowych kolorów hardkodowanych. W jasnym motywie kropki są stonowane i nie obniżają czytelności treści.
- **FR-004 (Zanik)**: Kropki podlegają tej samej `mask-image` co kratka, więc znikają razem z nią ku `--color-bg`.
- **FR-005 (Statyczność i a11y)**: Bez animacji, `transition`, parallaxu i canvasa; bez poziomego scrolla; bez inline `style` w sekcji; bez zmian w `.speckit-card`. W `@media (forced-colors: active)` pseudo-element `::before` pozostaje ukryty.

## Kryteria akceptacji
1. Na każdym przecięciu linii kratki w dolnej połowie `#speckit` widać kropkę w obu motywach, na mobile i desktopie.
2. Kropki zanikają razem z kratką ku dołowi sekcji.
3. Test `tests/sales-sections.test.tsx` (tło `#speckit`) sprawdza warstwę kropek; istniejące testy przechodzą.

## Checklista ręcznego QA (tylko dla człowieka, nie dla Developera)
- Porównać w motywie ciemnym i jasnym (desktop oraz 375 px), że kropki stoją na przecięciach linii w dolnej połowie sekcji i nie przesuwają się przy zmianie szerokości okna.
- Sprawdzić, że kropki nie tworzą poziomego scrolla i że są stonowane w jasnym motywie.
