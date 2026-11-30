Wdrożyłem rozwiązanie dla zadania „Hero: paralaksa i subtelne 3D dla siatki kropek oraz mockupu”:

### Co zostało naprawione i dodane

1. **Token prędkości dryfu dla paralaksy siatki kropek** (`src/styles/tokens.css`)

   - Obok bazowego tokenu `--hero-dots-speed: 28s` dodano zmienną `--hero-dots-speed-parallax: 56s`, spowalniającą cykl dryfu siatki kropek dwukrotnie w trybie desktopowej paralaksy.

2. **Desktopowa paralaksa CSS dla siatki kropek w sekcji Hero** (`src/styles/sections.css`)

   - Po bloku `@media (prefers-reduced-motion: reduce)` dla `.section-hero.has-gradient::after` dodano blok `@media (min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, w którym dla `.section-hero.has-gradient::after` ustawiono `background-attachment: fixed` oraz `animation-duration: var(--hero-dots-speed-parallax)`, zachowując bazowy kafel, krycie, maskę i `mix-blend-mode: screen`.

   - W tym samym zapytaniu desktopowym nadpisano `.section-hero.section-fade.will-animate.is-visible` regułą `transform: none`, eliminując transformację `translateY(0)` z animacji wejścia sekcji, która w przeglądarkach wyłączałaby działanie `background-attachment: fixed` na warstwie `::after`.

3. **Style CSS dla subtelnego efektu 3D tilt mockupu na desktopie** (`src/styles/sections.css`)

   - Po regule bazowej `.hero-board-img` dodano blok `@media (min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, nadający kontenerowi `.hero-board-frame` perspektywę `perspective: 1000px`.

   - Dla obrazu `.hero-board-img` w tym samym zapytaniu zdefiniowano kompozytowaną transformację `transform: rotateX(var(--hero-tilt-x, 0deg)) rotateY(var(--hero-tilt-y, 0deg)) translateZ(0)`, płynne wygładzanie i powrót `transition: transform 240ms ease-out` oraz wskazówkę `will-change: transform`.

4. **Hook `useHeroTilt` i podpięcie w komponencie Hero** (`src/hooks/useHeroTilt.ts`, `src/components/Hero.tsx`)

   - Utworzono hook `useHeroTilt` ze stałymi `HERO_TILT_MEDIA_QUERY` oraz `HERO_TILT_MAX_DEG = 3`, obsługujący weryfikację API przeglądarki (`matchMedia`, `IntersectionObserver`), nasłuch zmiany media query, odpinanie zdarzeń myszy poza viewportem, throttling przez `requestAnimationFrame`, ograniczenie odchylenia do ±3° oraz pełny reset zmiennych CSS (`--hero-tilt-x`, `--hero-tilt-y`) po opuszczeniu sekcji lub odmontowaniu.

   - W `src/components/Hero.tsx` dodano referencje `sectionRef` na `<section id="hero">` oraz `boardImgRef` na obraz `.hero-board-img` i wywołano `useHeroTilt(sectionRef, boardImgRef)` bez modyfikacji struktury DOM, treści ani początkowych stylów inline.
