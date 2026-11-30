Wdrożyłem rozwiązanie dla zadania „Hero: paralaksa i subtelne 3D dla siatki kropek oraz mockupu”:

### Co zostało naprawione i dodane

1. **Token prędkości dryfu dla paralaksy siatki kropek** (`src/styles/tokens.css`)

   - Obok bazowego tokenu `--hero-dots-speed: 28s` dodano zmienną `--hero-dots-speed-parallax: 56s`, spowalniającą cykl dryfu siatki kropek dwukrotnie w trybie desktopowej paralaksy.

2. **Desktopowa paralaksa CSS dla siatki kropek w sekcji Hero** (`src/styles/sections.css`)

   - Po bloku `@media (prefers-reduced-motion: reduce)` dla `.section-hero.has-gradient::after` dodano blok `@media (min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, w którym dla `.section-hero.has-gradient::after` ustawiono `background-attachment: fixed` oraz `animation-duration: var(--hero-dots-speed-parallax)`, zachowując bazowy kafel, krycie, maskę i `mix-blend-mode: screen`.

   - W tym samym zapytaniu desktopowym nadpisano `.section-hero.section-fade.will-animate.is-visible` regułą `transform: none`, eliminując transformację `translateY(0)` z animacji wejścia sekcji, która w przeglądarkach wyłączałaby działanie `background-attachment: fixed` na warstwie `::after`.
