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

5. **Testy jednostkowe i regresyjne paralaksy CSS oraz hooka tiltu** (`tests/hero-parallax-tilt.test.tsx`)

   - Utworzono zestaw testów z pełnymi, przywracanymi po każdym teście mockami `window.matchMedia`, `IntersectionObserver` oraz `requestAnimationFrame` / `cancelAnimationFrame`.

   - Zweryfikowano zachowanie `useHeroTilt` i komponentu `Hero`: brak atrybutów `style` przy pierwszym renderze, bezpieczne pominięcie nasłuchów przy braku API przeglądarki lub braku dopasowania media query, throttling serii zdarzeń `mousemove` do pojedynczej klatki rAF, prawidłowe znaki obrotu w osiach X/Y i klamrowanie wartości do ±3°, a także anulowanie oczekującej klatki i pełny reset po `mouseleave`, wyjściu sekcji z viewportu, zmianie `matchMedia` oraz odmontowaniu komponentu.

   - Zweryfikowano kontrakt arkuszy CSS: występowanie `background-attachment: fixed`, `perspective` oraz `will-change` wyłącznie wewnątrz bloków `@media` równych `HERO_TILT_MEDIA_QUERY`, obecność nadpisania `transform: none` dla `.section-hero.section-fade.will-animate.is-visible` oraz obecność tokenu `--hero-dots-speed-parallax: 56s` przy pełnym zachowaniu istniejących testów regresyjnych.

6. **Aktualizacja dokumentacji wdrożeniowej** (`docs/landing-page-brief.md`)

   - W sekcjach opisujących paletę i kierunek wizualny (linia 33), tło sekcji Hero (linia 54), wizualizację `board.png` w Hero (linia 69) oraz reguły faktograficzne i monochromatyczności (linia 253) dopisano specyfikację desktopowej paralaksy CSS (`background-attachment: fixed` z nadpisaniem `transform: none` na animacji wejścia sekcji), dwukrotnie wolniejszego cyklu dryfu (`--hero-dots-speed-parallax: 56s`), efektu 3D tilt mockupu w granicach `±3°` (`perspective: 1000px`, `will-change: transform`, `240ms ease-out`, throttling `requestAnimationFrame` w `useHeroTilt`, odpinanie przez `IntersectionObserver`) oraz warunki wyłączenia efektów (szerokość `<1024px`, wskaźnik `coarse`, `prefers-reduced-motion: reduce` ze statycznymi kropkami o `opacity: 0.4` lub brak `matchMedia`/`IntersectionObserver`).
