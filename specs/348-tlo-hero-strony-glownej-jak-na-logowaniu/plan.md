# Plan — tło hero bez paralaksy

## Kontrakt przed → po

- **Canvas (FR-001–FR-004).** W `src/components/Hero.tsx` komponent `Hero` dziś używa domyślnej paralaksy `HeroDotField`. Przekaż jawnie `enableParallax={false}` w istniejącym wywołaniu. Tryb z `src/components/HeroDotField.tsx` zeruje wspólny offset i pomija rejestrację `deviceorientation`. Zachowuje falę, lokalną reakcję na wskaźnik i obsługę przewijania potrzebną do odświeżenia geometrii. Zachowaj osobne wywołanie `useHeroTilt(sectionRef, productWindowRef)`.
- **CSS (FR-001–FR-004).** W `src/styles/sections.css` usuń `background-attachment: fixed` z desktopowej reguły `.section-hero.has-gradient::after`. Domyślne zachowanie CSS wiąże wzór z sekcją. Zachowaj czas animacji CSS, desktopowe `transform: none` sekcji, maskowanie, regułę `[data-dot-field='active']` i statyczny wariant `prefers-reduced-motion: reduce`.

## Reużycie i zakres

- Do FR wystarczą istniejąca właściwość komponentu i domyślne zachowanie CSS. Nie potrzeba nowych plików źródłowych ani zależności. `Hero.tsx` ma 71 linii, a zmiana w `sections.css` (3960 linii) to lokalne usunięcie deklaracji.
- Współdzielone `HeroDotField` (878 linii), `heroDotSimulation` (941 linii), `useHeroTilt`, `parallax` i style innych sekcji zachowują kontrakty. Opis zachowania logowania ze zgłoszenia stanowi wzorzec akceptacji.

## Regresja CLI

- W `tests/hero-parallax-tilt.test.tsx` dostosuj integrację `Hero` i kontrakt CSS. Porównaj współrzędne łuków z bazą plus bieżące offsety symulacji na kolejnych klatkach po wejściach desktop/mobile. Zachowaj asercje przechyłu makiety oraz reguł `perspective` i `will-change`. Dla selektora tła hero sprawdź brak `fixed` i zachowanie istniejących wariantów CSS.
- Wykorzystaj istniejące przypadki w `tests/hero-dot-field.test.tsx` dla wyłączonej paralaksy, animacji, zmiany preferencji ruchu i widocznego fallbacku. Pełny pakiet obejmuje też `tests/scroll-parallax.test.tsx` z regresjami pozostałych sekcji.
- Uruchom `npm run typecheck`, `npm test` i `npm run build`.
