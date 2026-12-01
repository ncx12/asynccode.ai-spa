Wdrożyłem rozwiązanie dla zadania „Paralaksa (efekt głębi) dla zblurowanej plamy światła w sekcji 2”:

### Co zostało naprawione i dodane

1. **Wspólne helpery i stałe paralaksy** (`src/lib/parallax.ts`)

   - Utworzono bezalokacyjny moduł współdzielonych stałych i czystych funkcji matematycznych paralaksy zgodnie z `plan.md` §2.1, importujący `PARALLAX_PX_PER_DEG` z `src/lib/heroDotSimulation.ts`.

   - Zdefiniowano stałe `HERO_TILT_MAX_DEG = 3`, `PARALLAX_MAX_OFFSET_PX = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG` (`4.5` px), `PARALLAX_SMOOTH_MS = 180` oraz `TOUCH_MOUSE_GUARD_MS = 800`.

   - Dodano funkcję `normalizePointerAxis(client, start, size)` normalizującą współrzędną wskaźnika do przedziału `[-1, 1]` z klamrowaniem oraz bezpiecznym zwrotem `0` dla zdegenerowanych (`size <= 0`) lub niefinitywnych wartości wejściowych.

   - Dodano funkcję `parallaxSmoothingAlpha(dtMs)` wyliczającą współczynnik wykładniczego wygładzania ruchu (`1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS)` dla dodatnich, skończonych `dtMs` oraz `1` w pozostałych przypadkach), zachowującą dokładną semantykę `HeroDotField`.

2. **Testy jednostkowe helperów paralaksy** (`tests/parallax.test.ts`)

   - Dodano testy weryfikujące zgodność eksportowanych stałych z parametrami `HeroDotField` (`HERO_TILT_MAX_DEG = 3`, `PARALLAX_MAX_OFFSET_PX = 4.5`, `PARALLAX_SMOOTH_MS = 180`, `TOUCH_MOUSE_GUARD_MS = 800`).

   - Pokryto testami `normalizePointerAxis` dla liniowego mapowania współrzędnych w granicach obszaru (w tym dla ujemnego początku), klamrowania poza granicami do `[-1, 1]` oraz przypadków brzegowych (zerowy lub ujemny rozmiar, `NaN`, `±Infinity`, brak `-0`).

   - Pokryto testami `parallaxSmoothingAlpha` dla `dt <= 0` oraz wartości niefinitywnych (zwrot `1`) i dla `dt > 0` (zgodność ze wzorem wykładniczym `1 - Math.exp(-dt / 180)`, monotoniczność oraz niezależność od klatkażu przy składaniu kroków czasowych).

3. **Refaktor `HeroDotField` i `useHeroTilt` na wspólne helpery paralaksy** (`src/components/HeroDotField.tsx`, `src/hooks/useHeroTilt.ts`)

   - W `src/components/HeroDotField.tsx` zastąpiono lokalne stałe (`PARALLAX_SMOOTH_MS`, `TOUCH_MOUSE_GUARD_MS`) oraz bezpośredni import `HERO_TILT_MAX_DEG` z `src/hooks/useHeroTilt.ts` importami z `src/lib/parallax.ts`, a w bezalokacyjnej pętli `tick` użyto `parallaxSmoothingAlpha(dtMs)` i `normalizePointerAxis` bez zmiany zachowania, kolejności mnożenia i eksportów.

   - W `src/hooks/useHeroTilt.ts` zaimportowano i wyeksportowano ponownie `HERO_TILT_MAX_DEG` z `src/lib/parallax.ts` oraz zastąpiono inline'ową normalizację współrzędnych wskaźnika wywołaniami `normalizePointerAxis`, zachowując dotychczasowy guard na zerowe wymiary (`bounds.width <= 0 || bounds.height <= 0`), znaki osi i niezmienione publiczne API hooka.

4. **Hook paralaksy dla myszy, dotyku i nachylenia urządzenia** (`src/hooks/usePointerParallax.ts`)

   - Utworzono hook `usePointerParallax(areaRef, targetRef)` aktualizujący bezpośrednio właściwości CSS `--parallax-x` oraz `--parallax-y` na elemencie docelowym bez wywoływania `setState` i re-renderów Reacta.

   - Zaimplementowano pełne bramkowanie cyklu życia: bezpieczne wyjście przy braku refów, `matchMedia` lub `IntersectionObserver`, dynamiczną reakcję na `(prefers-reduced-motion: no-preference)`, podpinanie listenerów wyłącznie dla widocznej sekcji przez `IntersectionObserver` oraz wstrzymywanie i wznawianie pętli przy `visibilitychange`.

   - Dodano pasywną obsługę zdarzeń myszy (`mousemove`, `mouseleave`) oraz pierwszego punktu dotyku (`touchstart`, `touchmove`, `touchend`, `touchcancel` z `{ passive: true }`) wraz z 800-milisekundowym strażnikiem ignorującym emulowane zdarzenia myszy po dotyku (`TOUCH_MOUSE_GUARD_MS`).

   - Dodano progresywną obsługę `deviceorientation` na `window` wyłącznie dla `(pointer: coarse)` (`COARSE_POINTER_MEDIA_QUERY`, w tym reakcję na dynamiczną zmianę zapytania mediów) bez wywoływania `DeviceOrientationEvent.requestPermission()`: odrzucanie odczytów `beta`/`gamma` równych `null` lub niefinitywnych, kalibrację punktu bazowego z pierwszego odczytu, zawijanie delt kątowych do `[-180, 180]`, mapowanie osi według `window.screen.orientation?.angle ?? 0` (`0°`, `90°`, `180°`, `270°` z ponowną kalibracją przy zmianie kąta), klamrowanie zakresu `±15°` (`TILT_RANGE_DEG = 15`) do `±4.5` px, pierwszeństwo aktywnego dotyku nad nachyleniem oraz reset kalibracji po wyjściu sekcji z viewportu lub odmontowaniu.

   - Wprowadzono pętlę `requestAnimationFrame` uruchamianą wyłącznie na żądanie (odczyt `getBoundingClientRect` tylko w klatce dla wejścia wskaźnikowego, pierwsza klatka po bezczynności z `dt = 1000/60` ms, limit `dt <= 100` ms, wykładnicze wygładzanie do `±4.5` px, zatrzymanie pętli przy różnicy `< 0.05` px na obu osiach oraz usunięcie właściwości CSS dla celu `(0, 0)` i przy sprzątaniu).

5. **Podpięcie hooka paralaksy i reguły CSS `translate` w sekcji 2 (`#shift`)** (`src/components/TheShift.tsx`, `src/styles/sections.css`)

   - Dodano referencje `sectionRef` (`useRef<HTMLElement>(null)`) na kontener obszaru wejścia `section#shift` oraz `gridRef` (`useRef<HTMLDivElement>(null)`) na element docelowy `div.shift-grid` przenoszący zmienne CSS `--parallax-x` i `--parallax-y` do pseudo-elementu plamy światła.

   - Wywołano `usePointerParallax(sectionRef, gridRef)` w komponencie `TheShift`, zachowując w 100% dotychczasowy markup DOM, klasy CSS, atrybuty dostępności (`aria-labelledby`) oraz treść kart.

   - W `src/styles/sections.css` dodano po bloku `@media (prefers-reduced-motion: reduce)` plamy niezależną regułę `@media (prefers-reduced-motion: no-preference)` ustawiającą dla `.section-shift .shift-grid::before` właściwość `translate: var(--parallax-x, 0px) var(--parallax-y, 0px)`, która składa się z animacją `shiftGlowDrift` (`transform`) bez modyfikowania istniejących reguł, tokenów `--shift-glow-*`, `transition`, `will-change` ani `perspective`.

6. **Testy hooka `usePointerParallax` i integracji z sekcją `#shift`** (`tests/shift-parallax.test.tsx`)

   - Dodano testy weryfikujące płynne dojście bez początkowego skoku (`dt = 1000/60` ms w pierwszej klatce, klamrowanie `dt <= 100` ms), ścisły limit przesunięcia `±4.5` px na oś, zatrzymanie pętli `requestAnimationFrame` po osiągnięciu celu (`< 0.05` px), pojedyncze planowanie klatki dla serii zdarzeń i brak mutacji stylów na pozostałych elementach sekcji (`section#shift`, `header.shift-header`, `article.shift-card`).

   - Pokryto płynny powrót do `(0, 0)` po `mouseleave` / zakończeniu dotyku wraz z usunięciem właściwości `--parallax-x` i `--parallax-y` z `.shift-grid`, a także bezpieczną obsługę zerowych wymiarów sekcji oraz niefinitywnych współrzędnych wskaźnika.

   - Zweryfikowano pasywne listenery dotyku (`touchstart`, `touchmove`, `touchend`, `touchcancel` z obsługą pozostałego palca przy częściowym `touchend`) oraz 800-milisekundowego strażnika ignorującego emulowane zdarzenia myszy po dotyku (`TOUCH_MOUSE_GUARD_MS`) i wznawiającego obsługę myszy po upływie okna ochronnego.

   - Pokryto obsługę `deviceorientation` na `(pointer: coarse)` bez wywołań `DeviceOrientationEvent.requestPermission`: kalibrację punktu bazowego z pierwszego odczytu, mapowanie zakresu `±15°` do `±4.5` px, obrót ekranu o `90°` z ponowną kalibracją osi, odrzucanie wartości `null` / niefinitywnych oraz priorytet aktywnego dotyku nad nachyleniem.

   - Zweryfikowano bramkowanie dostępności i cyklu życia (`prefers-reduced-motion` na starcie i przełączone w locie, degradację bez `matchMedia` / `IntersectionObserver` / refów, wyjście z viewportu z resetem kalibracji tiltu, wstrzymanie i wznowienie rAF dla ukrytej karty `document.hidden` oraz pełne sprzątanie zasobów w `StrictMode` i przy odmontowaniu), a także kontrakt CSS reguły `translate` w `src/styles/sections.css`.

7. **Weryfikacja regresji, typowania, buildu produkcyjnego i integralności układu** (`package.json`, `src/styles/sections.css`, `tests/hero-dot-field.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/landing-page-ui.test.tsx`)

   - Uruchomiono `npm ci`, `npm test`, `npm run typecheck` (`tsc --noEmit`) oraz `npm run build` (`vite build`) — wszystkie 8 plików testowych (107 testów) oraz budowanie paczki produkcyjnej zakończyły się powodzeniem bez ostrzeżeń i błędów kompilacji.

   - Potwierdzono względem gałęzi bazowej `main`, że żaden z istniejących plików testowych (w tym `tests/hero-dot-field.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-simulation.test.ts`, `tests/hero-pointer-follower.test.ts`, `tests/landing-page-ui.test.tsx` i `tests/project-setup.test.ts`) nie został zmodyfikowany ani osłabiony.

   - Zweryfikowano w kodzie źródłowym i skompilowanym arkuszu produkcyjnym zachowanie integralności układu w pełnym zakresie szerokości `320–1920 px` (desktop, tablet, mobile): `.section-shift` utrzymuje `overflow: hidden` zapobiegający poziomemu przewijaniu przy przesunięciu `±4.5` px i zachowuje bezpieczne marginesy `inset` we wszystkich breakpointach (`≥1024 px`, `<1024 px`, `<640 px`), a indywidualna właściwość `translate` na `.section-shift .shift-grid::before` składa się niezależnie z animacją `@keyframes shiftGlowDrift` (`transform`, `opacity`) bez poruszania kart, nagłówka ani pasa kropek `.section-shift::before`.
