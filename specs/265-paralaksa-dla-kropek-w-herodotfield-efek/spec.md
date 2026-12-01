# Specyfikacja Funkcjonalna: Paralaksa dla kropek w HeroDotField (efekt głębi przy ruchu myszką/tilt)

**Feature Branch**: `265-paralaksa-dla-kropek-w-herodotfield-efek`  
**Created**: 2026-11-30  
**Status**: Ready for Implementation  
**Complexity**: MEDIUM  
**UI Scope**: YES  

---

## 1. Kontekst i cel biznesowo-wizualny

Sekcja Hero (`src/components/Hero.tsx`) wykorzystuje animowane na elemencie `<canvas>` pole kropek (`src/components/HeroDotField.tsx`) oraz subtelny efekt nachylenia 3D makiety wizualnej obsługiwany przez hook `src/hooks/useHeroTilt.ts`. Celem funkcjonalności jest spójne ujednolicenie i rozszerzenie efektu głębi (paralaksy 2D w osiach X/Y) dla wszystkich kropek w `HeroDotField`:

- **Desktop (ruch kursora myszy)**: kropki płynnie przesuwają się względem środka sekcji Hero proporcjonalnie do znormalizowanego wychylenia kursora i kąta nachylenia `HERO_TILT_MAX_DEG` (`±3°`).
- **Mobile (nachylenie urządzenia / tilt sensor + dotyk)**: kropki reagują płynnym przesunięciem 2D na zmianę orientacji urządzenia (`deviceorientation`: osie `gamma` / `beta`) oraz interakcję dotykową przed przewinięciem, z natychmiastową i czystą dezaktywacją paralaksy podczas scrollowania strony (brak niepożądanych efektów „pływania” / floatowania kropek w trakcie i po przewinięciu).
- **Spójność architektoniczna i testowalność**: logika wyznaczania kątów nachylenia 2D pochodzi z kanonicznego modułu `src/hooks/useHeroTilt.ts`, przeliczenie na piksele korzysta wyłącznie ze stałej `PARALLAX_PX_PER_DEG` (`1.5` px/deg z `src/lib/heroDotSimulation.ts`), a komponent `HeroDotField` udostępnia opcjonalny prop `enableParallax?: boolean` (domyślnie `true`) pozwalający wyłączyć paralaksę w testach bez zatrzymywania animacji fali i soczewki grawitacyjnej.
- **Niezmienność efektów wizualnych i wydajności**: modulacja koloru i przezroczystości kropek (24 kubełki elewacji fali, przyciemnianie dolin fali w trybie dark/light, impulsy `pulsePool`) oraz budżet wydajnościowy pętli `requestAnimationFrame` (cap 60 FPS, zero alokacji w klatce) pozostają w 100% nienaruszone.

---

## 2. Historyjki użytkownika i scenariusze akceptacyjne

### User Story 1 — Efekt głębi 2D (desktop mouse + mobile tilt) z bezpieczną dezaktywacją przy scrollu (Priorytet: P1)

Jako odwiedzający stronę główną asyncode.ai na komputerze lub urządzeniu mobilnym chcę, aby tło kropkowe w sekcji Hero subtelnie i płynnie reagowało przesunięciem 2D na ruch kursora lub przechylenie telefonu, a podczas przewijania strony na urządzeniu mobilnym nie powodowało pływającego dryfu kropek.

**Niezależny test**: Render sekcji `Hero` lub izolowanego `HeroDotField`, symulacja zdarzeń `mousemove`, `deviceorientation` oraz `scroll`, a następnie weryfikacja współrzędnych `ctx.arc(cx, cy, ...)` w kolejnych klatkach `requestAnimationFrame`.

**Scenariusze akceptacyjne**:

1. **Given** aktywny komponent `HeroDotField` (domyślne `enableParallax = true`) w widoku z `prefers-reduced-motion: no-preference`, **When** użytkownik przesuwa kursor myszy względem środka sekcji Hero w osiach X i Y, **Then** każda kropka otrzymuje wygładzony wykładniczo (`~180 ms`) wektor paralaksy dążący do `(tiltXDeg * PARALLAX_PX_PER_DEG, tiltYDeg * PARALLAX_PX_PER_DEG)`, ograniczony do `±4.5 px` na oś (`HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG`).
2. **Given** aktywny komponent `HeroDotField` na urządzeniu mobilnym (brak aktywnego kursora myszy), **When** sensor orientacji emituje zdarzenie `deviceorientation` z prawidłowymi wartościami `gamma` (lewo/prawo) i `beta` (przód/tył), **Then** `useHeroTilt.ts` przelicza wychylenie na kąty `(tiltXDeg, tiltYDeg)` w zakresie `[-3°, +3°]`, a kropki płynnie przesuwają się w płaszczyźnie 2D zgodnie z współczynnikiem `PARALLAX_PX_PER_DEG`.
3. **Given** aktywne przesunięcie paralaksy na mobile (wywołane przez `deviceorientation` lub `touchstart`/`touchmove`), **When** użytkownik przewija stronę (`window` emituje zdarzenie `scroll`), **Then** paralaksa mobilna natychmiast dezaktywuje się i zeruje swój offset (`smoothParaX = 0`, `smoothParaY = 0`), eliminując jakiekolwiek „floatujące” wygaszanie lub dryf kropek w trakcie oraz po zakończeniu przewijania.
4. **Given** komponent `HeroDotField` wyrenderowany z propem `enableParallax={false}`, **When** występują zdarzenia `mousemove`, `touchmove` lub `deviceorientation`, **Then** przesunięcie paralaksy wynosi dokładnie `(0, 0)` w każdej klatce, natomiast animacja fali (`stepDots`) oraz przyciąganie kursora (`heroPointerFollower`) działają bez zmian.

---

### User Story 2 — Brak regresji modulacji koloru, wydajności 60 FPS i pełne pokrycie snapshotami (Priorytet: P1)

Jako inżynier utrzymujący warstwę wizualną landing page'a chcę mieć deterministyczne testy regresyjne oraz snapshoty potwierdzające poprawność wektorów paralaksy 2D, dezaktywacji mobilnej przy scrollu oraz nienaruszalność palety kolorów/alfa i kontraktu CSS.

**Niezależny test**: Uruchomienie zestawu testów Vitest (`tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx`, `tests/hero-dot-simulation.test.ts`).

**Scenariusze akceptacyjne**:

1. **Given** aktywny `HeroDotField` w motywie ciemnym (`dark`) i jasnym (`light`), **When** działa paralaksa kursora lub sensora nachylenia, **Then** 24-kubełkowa tablica LUT kolorów i przezroczystości (`paletteColors`, `paletteAlphas`, `HERO_DOT_TROUGH_BAND_END = 0.3`) oraz renderowanie impulsów (`pulsePool`) są identyczne z dotychczasowymi snapshotami (zero modyfikacji barwy czy alfa przez paralaksę).
2. **Given** pętla animacji na ekranie 60 Hz i 120 Hz, **When** przetwarzane są zdarzenia kursora i `deviceorientation`, **Then** w `tick()` i `draw()` nie powstają żadne alokacje obiektów/tablic na klatkę, liczba wywołań `ctx.fill()` nie przekracza `HERO_DOT_ELEVATION_BUCKETS` (z wyłączeniem aktywnych impulsów), a odmontowanie lub `prefers-reduced-motion: reduce` usuwa wszystkie nasłuchiwacze `mousemove`, `mouseleave`, `touch*`, `deviceorientation` i `scroll`.

---

## 3. Wymagania funkcjonalne i techniczne

- **FR-001 (Reużycie `src/hooks/useHeroTilt.ts`)**: Moduł `src/hooks/useHeroTilt.ts` MUSI pełnić rolę jedynego źródła prawdy dla obliczania kątów nachylenia 2D (`tiltXDeg`, `tiltYDeg` w przedziale `[-HERO_TILT_MAX_DEG, +HERO_TILT_MAX_DEG]`) zarówno z pozycji kursora/dotyku względem prostokąta sekcji Hero, jak i z odczytów sensora `deviceorientation` (`gamma`, `beta`), z zachowaniem pełnej kompatybilności wstecznej istniejącej sygnatury `useHeroTilt(areaRef, targetRef)` dla makiety `.hero-board-img` w `src/components/Hero.tsx`.
- **FR-002 (Wyłączne użycie `PARALLAX_PX_PER_DEG`)**: Docelowy wektor przesunięcia paralaksy w `src/components/HeroDotField.tsx` MUSI być wyliczany wyłącznie jako iloczyn bieżących kątów nachylenia X/Y z `useHeroTilt.ts` i stałej `PARALLAX_PX_PER_DEG` (`1.5` z `src/lib/heroDotSimulation.ts`), bez wprowadzania duplikujących stałych lub arbitralnych mnożników.
- **FR-003 (Obsługa 2D dla wszystkich kropek)**: Wygładzony wektor paralaksy `(smoothParaX, smoothParaY)` MUSI modyfikować położenie 2D (`cx`, `cy`) każdej rysowanej kropki (zarówno w zgrupowanych kubełkach elewacji fali, jak i w indywidualnych przebiegach `pulsePool`) oraz być uwzględniany w transformacji ogniska `setPointerTarget` dla `heroPointerFollower`.
- **FR-004 (Prop `enableParallax`)**: Interfejs `HeroDotFieldProps` w `src/components/HeroDotField.tsx` MUSI definiować opcjonalny prop `enableParallax?: boolean` o wartości domyślnej `true`. Gdy `enableParallax === false`, komponent nie rejestruje nasłuchiwacza `deviceorientation` i utrzymuje zerowy offset paralaksy `(0, 0)`.
- **FR-005 (Dezaktywacja paralaksy przy scrollu na mobile)**: Zdarzenie `scroll` na `window` w trybie mobilnym (aktywny odczyt `deviceorientation`, gest dotykowy `pointerKind === 'touch'` lub brak dopasowania desktopowego `HERO_TILT_MEDIA_QUERY`) MUSI natychmiast dezaktywować bieżące wychylenie paralaksy, wyzerować `smoothParaX` i `smoothParaY` oraz zablokować ponowne wzbudzenie paralaksy w trakcie trwającego gestu przewijania dotykowego i krótkiego okna ochronnego po scrollu (`180 ms` dla szumu żyroskopu/akcelerometru), zachowując jednocześnie leniwe odświeżanie `boundsDirty` (maksymalnie 1 `getBoundingClientRect()` na klatkę).
- **FR-006 (Ochrona istniejącej warstwy wizualnej i dostępności)**: Modulacja koloru i alfa kropek (`--hero-dot-field-color`, `--hero-dot-field-alpha`, `--hero-dot-field-trough-alpha`), maska górna CSS (`96px`), reguły `@media (prefers-reduced-motion: reduce)` oraz reguły CSS w `src/styles/tokens.css` i `src/styles/sections.css` NIE MOGĄ ulec zmianie.

---

## 4. Przypadki brzegowe (Edge Cases)

- **Brak wsparcia `DeviceOrientationEvent` lub puste zdarzenia sensora (`beta: null`, `gamma: null`, `NaN`)**: W środowiskach desktopowych i JSDOM zdarzenie `deviceorientation` może zawierać `null` lub `undefined` — funkcja obliczająca nachylenie musi bezpiecznie ignorować niepoprawne wartości bez zmiany stanu aktywności i bez polegania na `instanceof DeviceOrientationEvent` (niedostępnym domyślnie w JSDOM).
- **Wychylenie sensora lub kursora poza zakres**: Wartości `gamma`/`beta` przekraczające zakres bazowy (`±30°`) oraz współrzędne kursora poza obrysem sekcji Hero są klamrowane do `[-HERO_TILT_MAX_DEG, +HERO_TILT_MAX_DEG]` (`±3°`), dzięki czemu przesunięcie paralaksy nigdy nie przekracza `4.5 px` na oś (`4.5 * √2 ≈ 6.364 px` po przekątnej).
- **Opuszczenie viewportu (`IntersectionObserver` `isIntersecting = false`)**: Zatrzymanie pętli przy wyjściu sekcji Hero poza ekran resetuje stan nachylenia i wygładzony offset paralaksy (`smoothParaX = 0`, `smoothParaY = 0`), zapobiegając skokowi lub „pływaniu” kropek po ponownym przewinięciu w górę.
- **Brak kontekstu Canvas 2D / `matchMedia` / `IntersectionObserver`**: Podobnie jak dotychczas, brak wsparcia środowiska powoduje natychmiastowe wyjście przed rejestracją jakichkolwiek obserwatorów, rAF lub nasłuchiwaczy zdarzeń.
- **Priorytet wejścia**: Aktywny wskaźnik myszy/dotyku na obszarze sekcji Hero ma priorytet nad pasywnym odczytem `deviceorientation`; po `mouseleave` / `touchend` wskaźnik zwalnia kontrolę, a paralaksa płynnie wygasa do poziomu bazowego.

---

## 5. Kryteria sukcesu (Success Criteria)

- **SC-001**: 100% istniejących oraz nowych testów w `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx` i pozostałych plikach testowych przechodzi bez błędów.
- **SC-002**: Snapshoty inline potwierdzają deterministyczne wartości przesunięć 2D kropek dla głównych położeń kursora i kątów `deviceorientation`, zerowy offset przy `enableParallax={false}` oraz nienaruszone 24-kubełkowe palety LUT w motywach `dark` i `light`.
- **SC-003**: Po wywołaniu `scroll` na urządzeniu mobilnym przesunięcie paralaksy osiąga `0 px` już w najbliższej klatce renderowania i nie wykazuje dryfu w kolejnych klatkach po zakończeniu przewijania.
