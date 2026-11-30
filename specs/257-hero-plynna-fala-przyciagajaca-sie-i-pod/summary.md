Wdrożyłem rozwiązanie dla zadania „Hero: płynna fala przyciągająca się i podążająca za kursorem (desktop/mobil) — z wymuszonym CLI Opus-5-5 jako architekt/designer”:

### Co zostało naprawione i dodane

1. **Walidacja końcowa, audyt gorącej ścieżki renderowania i testy interaktywnej fali (`T012`, `T003`)** (`src/lib/heroDotSimulation.ts`, `tests/hero-dot-simulation.test.ts`, `specs/257-hero-plynna-fala-przyciagajaca-sie-i-pod/tasks.md`)

   - Przeprowadzono audyt funkcji gorącej ścieżki (`tick`, `draw`, `stepDots`, `applyInteractiveWave`, `stepPointerFollower`), potwierdzając brak alokacji na stercie (literałów obiektów/tablic, domknięć i `new`) w pętli `requestAnimationFrame` oraz usuwając zduplikowany komentarz JSDoc nad `stepDots`.

   - Zoptymalizowano ograniczenie amplitudy i statycznego przyciągania w `applyInteractiveWave` przez zastosowanie bezpiecznych granic `safeMaxAmp = WAVE_MAX_AMPLITUDE_PX * (1 - 1e-6)` i `safePullPx = pullPx * (1 - 1e-6)` z nierówności trójkąta (`|pᵢ| ≤ 1`, `|pullᵢ| ≤ pullPx · m`), co gwarantuje `|offsetᵢ| ≤ WAVE_MAX_AMPLITUDE_PX + pullPx` w reprezentacji `Float32` przy zachowaniu ściśle pojedynczego `Math.sin` i pojedynczego `Math.sqrt` na kropkę w każdej klatce.

   - Uzupełniono i zweryfikowano pełny zestaw 13 testów jednostkowych modelu „Gravity-Lens Steered Wave” w `tests/hero-dot-simulation.test.ts` (`describe('pointer interaction (gravity-lens steered wave)')`), obejmujący zgodność ze wzorem zamkniętym FR #255 w spoczynku, `wrapPi`, zbieżność grzbietów ku focusowi, profil przyciągania `lens pull` w odległości `R`, ograniczenie `|offset|` dla 2000 losowych konfiguracji, ogranicznik prędkości fazy i wektora offsetu (`≤ 3 px/klatkę` przy `16 ms` dla skoku celu zaangażowanego followera o `600 px`), brak opóźnienia przy wolnym ruchu (60 px/s), płynny powrót do `phaseSettled === true`, brak mutacji faz i offsetów przy `dt = 0`, zunifikowaną sanityzację `NaN`/`Infinity`, współdzielone wyliczanie fazy docelowej i próbkowanie reszty fazy sąsiadów, brak wywołań `rng`, ciągłość `transferDotFieldState` (zarówno faz, jak i ostatnich wyrenderowanych offsetów) przy odbudowie siatki `1920×1080` i zmianie DPR `1 → 2` po skoku celu o `600 px` (`0,000 px` skoku dla myszy i dotyku) oraz budżet `≤ 1 Math.sin` / `≤ 1 Math.sqrt` na kropkę i profilowanie Chrome DevTools Protocol (`Profiler` / `HeapProfiler`: desktop `1920×1080` DPR 1/2 `stepDots` śr. `0,26 ms`, pełny `tick+draw` śr. `0,36–0,53 ms`; mobile `390×844` DPR 2 `stepDots` śr. `0,058 ms` / `0,23 ms` przy 4× CPU).

   - Walidacja automatyczna projektu zakończyła się pomyślnie (82 testy w 6 plikach, sprawdzenie typów `tsc --noEmit` i produkcyjny `vite build`). W teście limitera do rysowania dopuszczono 600 z 600 callbacków przy interwale `1000/60 ms` (również z jitterem `±0,7 ms`) oraz 300 z 600 przy interwale `1000/120 ms`. W diagnostyce Chromium 159.0.8154.6 (`chrome-headless-shell` w kontenerze VM bez GPU `/dev/dri`) potwierdzono niski koszt głównego wątku `draw()` (`2,50–3,40 ms` mediana), `58,67 kl./s` dla izolowanego canvasu `3984` kropek na CPU oraz niezablokowany natywny scroll dotykowy (`window.scrollY = 260 px`), przyciąganie kropek pod palcem (`92,77 → 91,24 px`) i łagodne wygaszanie po `touchEnd`. Pięć prób odbiorowych wymagających sprzętowej kompozycji GPU w GUI Chrome DevTools oraz fizycznych telefonów iOS Safari i Android Chrome pozostaje jawnie otwartych (`0 z 5`) w rejestrze odbioru `specs/257-hero-plynna-fala-przyciagajaca-sie-i-pod/tasks.md` ze względu na blokadę sprzętową środowiska VM CLI.

2. **Testy regresji reduced-motion, CSS i izolacji tiltu od dotyku (`T011`)** (`tests/hero-dot-field.test.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/landing-page-ui.test.tsx`)

   - Rozszerzono test dynamicznego wyłączenia media query (`setMatches(false)`) w `tests/hero-dot-field.test.tsx` o scenariusz włączenia `prefers-reduced-motion` w trakcie aktywnej interakcji dotykowej i `scroll`, potwierdzając natychmiastowe zatrzymanie `requestAnimationFrame`, wyrejestrowanie wszystkich listenerów dotyku (`touchstart`, `touchmove`, `touchend`, `touchcancel`), myszy (`mousemove`, `mouseleave`) na sekcji oraz `scroll` na `window`, wyczyszczenie canvasu (`clearRect`) i usunięcie atrybutu `data-dot-field`.

   - Dodano test w `tests/hero-parallax-tilt.test.tsx` weryfikujący, że efekt 3D tilt mockupu (`--hero-tilt-x`, `--hero-tilt-y`) pozostaje ściśle ograniczony do `HERO_TILT_MEDIA_QUERY` (brak aktywacji przy samym `HERO_DOT_FIELD_MEDIA_QUERY` na mobile) oraz nie reaguje na zdarzenia dotykowe (`touchstart`, `touchmove`, `touchend`) ani na mobile, ani na desktopie.

   - Potwierdzono nienaruszoność asercji reguł CSS dla `prefers-reduced-motion: reduce` oraz `.section-hero[data-dot-field='active']::after`, a także obecność dokładnie jednego elementu `canvas.hero-dot-field[aria-hidden="true"]` bez atrybutu `style` w `tests/landing-page-ui.test.tsx`.

3. **Testy interakcji komponentu `HeroDotField` dla myszy, dotyku i scrolla (`T010`)** (`tests/hero-dot-field.test.tsx`)

   - Dodano blok `describe('HeroDotField – pointer & touch attraction')` weryfikujący przyciąganie kropek przy `mousemove` w środku sekcji po ~30 klatkach względem przebiegu referencyjnego o tych samych znacznikach czasu (spadek średniej odległości kropek z promienia soczewki `R = WAVE_INTERACTION_DEFAULTS.lensRadiusPx` od kursora, dokładnie 1 `fill` na klatkę, wszystkie współrzędne `arc` skończone, zero wywołań `Math.random`) oraz powrót do przebiegu bazowego w tolerancji ≤ 0,05 px (wraz z wygaszeniem paralaksy) po `mouseleave` i ~120 klatkach.

   - Zweryfikowano analogiczne angażowanie i wygaszanie efektu na widoku mobilnym (`HERO_DOT_FIELD_MEDIA_QUERY`) dla zdarzeń `touchstart` i `touchmove` tworzonych przez `new Event(..., { bubbles: true })` z `touches` definiowanym przez `Object.defineProperty`, a także powrót do przebiegu referencyjnego po `touchend` z `touches = []`.

   - Potwierdzono rejestrację listenerów `touchstart`, `touchmove` i `mousemove` na sekcji (oraz `scroll` na `window`) z opcją `{ passive: true }`, brak wywołań `preventDefault` na zdarzeniach dotykowych, 800-milisekundową blokadę emulowanego `mousemove` po `touchend`, leniwe odświeżanie granic sekcji po `scroll` na `window` co najwyżej raz na klatkę (z wyliczeniem focusu z nowych `bounds` przy kolejnym `touchmove`) oraz pełny bilans `addEventListener`/`removeEventListener` dla `touch*` i `scroll` podczas odmontowania w `StrictMode`.

4. **Aktualizacja helperów mocka `matchMedia` i podział testów aktywacji RMW vs mobile (`T009`)** (`tests/hero-dot-field.test.tsx`, `tests/hero-parallax-tilt.test.tsx`)

   - Rozszerzono helper `installMatchMediaMock(initialMatches, matchingQueries = [HERO_DOT_FIELD_MEDIA_QUERY, HERO_TILT_MEDIA_QUERY])` w obu plikach testowych, aby właściwość `matches` zwracała `true` dla `initialMatches && matchingQueries.includes(query)`, a zdarzenia `change` emitowane przy `setMatches(nextMatches)` niosły właściwe `media` oraz `matches` odpowiadające danemu zapytaniu.

   - Rozdzielono dotychczasowy test nieaktywacji w `tests/hero-dot-field.test.tsx` zgodnie z nową semantyką FR-4 na dwa odrębne przypadki: (a) `prefers-reduced-motion` (`HERO_DOT_FIELD_MEDIA_QUERY` false) — potwierdzenie braku aktywacji (`data-dot-field`), `IntersectionObserver`, `requestAnimationFrame`, rysowania `arc`/`fill` oraz listenerów dotyku, myszy i `scroll`; (b) widok mobilny (`HERO_TILT_MEDIA_QUERY` false, `HERO_DOT_FIELD_MEDIA_QUERY` true) — potwierdzenie aktywacji `data-dot-field="active"`, harmonogramowania rAF i rysowania kropek na canvasie.

5. **Obsługa wejścia dotykowego, spięcie followera i aktywacja mobilna w `HeroDotField` (`T006`–`T008`)** (`src/components/HeroDotField.tsx`)

   - Wprowadzono `HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)'` do aktywacji warstwy canvasu na desktopie, tabletach i telefonach z zachowaniem `HERO_TILT_MAX_DEG` dla paralaksy.

   - Spięto prealokowany `PointerFollower` z pętlą `tick()`, leniwym odświeżaniem `refreshBounds()` po `scroll` (≤ 1× na klatkę przy aktywnym wskaźniku), obsługą pasywnych zdarzeń myszy i dotyku (`touchstart`/`touchmove`/`touchend`/`touchcancel`) oraz 800-milisekundowym guardem przeciw emulowanym zdarzeniom `mousemove` po dotyku.

6. **Moduł dynamiki followera wskaźnika i testy jednostkowe (`T004`–`T005`)** (`src/lib/heroPointerFollower.ts`, `tests/hero-pointer-follower.test.ts`)

   - Zaimplementowano czysty moduł `heroPointerFollower` (analityczna sprężyna krytycznie tłumiona `criticallyDampedStep`, wykładnicze zaangażowanie `engagement`, sterowanie kierunkiem `steer` oraz sanitizacja wejścia bez alokacji w pętli krokowej) wraz z kompletem testów jednostkowych.

7. **Biblioteka symulacji fali interaktywnej i testy jednostkowe (`T001`–`T003`)** (`src/lib/heroDotSimulation.ts`, `tests/hero-dot-simulation.test.ts`)

   - Rozszerzono `DotField` oraz `stepDots` o model „Gravity-Lens Steered Wave” (`WaveInteraction`, `WAVE_INTERACTION_DEFAULTS`, `wrapPi`, `applyInteractiveWave` z ogranicznikiem prędkości fazy i szybką ścieżką `applyWave` w stanie spoczynku) wraz z testami jednostkowymi.
