Wdrożyłem rozwiązanie dla zadania „Tło hero strony głównej jak na logowaniu — bez paralaksy”:

### Co zostało naprawione i dodane

1. **Wyłączenie paralaksy tła hero** (`src/components/Hero.tsx`, `src/styles/sections.css`)

   - W `src/components/Hero.tsx` przekazano `enableParallax={false}` do komponentu `HeroDotField`, co wyłącza przesunięcie paralaktyczne pola kropek oraz rejestrację zdarzeń `deviceorientation`, zachowując animację fali, lokalną reakcję na wskaźnik oraz osobny przechył makiety produktu (`useHeroTilt`).

   - W `src/styles/sections.css` usunięto `background-attachment: fixed` z desktopowej reguły `.section-hero.has-gradient::after`, zachowując czas animacji oraz regułę `transform: none` sekcji.
