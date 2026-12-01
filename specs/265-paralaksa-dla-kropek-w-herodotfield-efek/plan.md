# Plan Implementacji Technicznej: Paralaksa dla kropek w HeroDotField

**Feature Branch**: `265-paralaksa-dla-kropek-w-herodotfield-efek`  
**Spec Reference**: `specs/265-paralaksa-dla-kropek-w-herodotfield-efek/spec.md`  

---

## 1. Analiza Code Graph i strategia Reuse-First (Zero Duplication)

Na podstawie `Repository Architecture Map (Code Graph)` zidentyfikowano wszystkie kanoniczne moduły zaangażowane w symulację pola kropek oraz efekt nachylenia Hero. Zgodnie z zasadą DRY nie tworzymy żadnych nowych plików serwisowych ani zduplikowanych helperów matematycznych — rozszerzamy istniejące moduły centralne:

| Moduł z Code Graphu | Rola w architekturze (`importedByCount`) | Strategia Reuse / Rozszerzenia |
| :--- | :--- | :--- |
| `src/lib/heroDotSimulation.ts` | Hub symulacji (`używany przez: 6`) — definiuje `PARALLAX_PX_PER_DEG = 1.5`, `createDotField()`, `stepDots()`, `transferDotFieldState()` | **Reużycie bez modyfikacji logiki fizyki/koloru**: `PARALLAX_PX_PER_DEG` pozostaje jedynym kanonicznym współczynnikiem konwersji stopni nachylenia na piksele przesunięcia kropek. |
| `src/hooks/useHeroTilt.ts` | Hook i logika nachylenia Hero (`używany przez: 4`) — definiuje `HERO_TILT_MEDIA_QUERY`, `HERO_TILT_MAX_DEG = 3`, `useHeroTilt()` | **Rozszerzenie jako Single Source of Truth dla tilt 2D**: wyodrębnienie bezalokacyjnych funkcji obliczeniowych dla kursora/dotyku (`computeHeroCursorTilt`) i sensora orientacji (`computeHeroOrientationTilt`, stała `HERO_DEVICE_TILT_MAX_DEG = 30`) oraz hooka `useHeroTiltController()` ze stanem tłumienia mobilnego scrollu. Istniejący `useHeroTilt(areaRef, targetRef)` reużywa `computeHeroCursorTilt` bez zmiany kontraktu. |
| `src/components/HeroDotField.tsx` | Komponent Canvas 2D pola kropek (`używany przez: 3`) — pętla rAF 60 FPS, 24 kubełki elewacji fali, obsługa wskaźnika | **Rozszerzenie integracyjne**: dodanie opcjonalnego propu `enableParallax?: boolean` (domyślnie `true`), podłączenie `useHeroTiltController()` z `src/hooks/useHeroTilt.ts`, rejestracja pasywnego `deviceorientation` w cyklu `activate()`/`deactivate()`, obliczanie `targetParaX/Y` wyłącznie przez `PARALLAX_PX_PER_DEG` oraz natychmiastowa dezaktywacja paralaksy mobilnej przy `scroll` i opuszczeniu viewportu. |
| `src/components/Hero.tsx` | Kontener sekcji Hero (`używany przez: 3`) | **Zachowanie pełnej kompatybilności**: wywołuje `useHeroTilt(sectionRef, boardImgRef)` oraz renderuje `<HeroDotField areaRef={sectionRef} />` (paralaksa domyślnie aktywna). |
| `tests/hero-parallax-tilt.test.tsx` & `tests/hero-dot-field.test.tsx` | Zestawy testów integracyjnych i jednostkowych dla paralaksy, `useHeroTilt` i `HeroDotField` | **Rozszerzenie o testy regresji i snapshoty**: reużycie istniejących kontrolerów mocków (`installMatchMediaMock`, `installIntersectionObserverMock`, `installRafMock`, `installCanvas2dStub`, `readArcCoords`, `recordCanvasFillPasses`). |

---

## 2. Projekt techniczny zmian

### 2.1. Kanoniczny model nachylenia 2D i kontroler w `src/hooks/useHeroTilt.ts`

1. **Stałe i typy**:
   - Zachowanie eksportów `HERO_TILT_MEDIA_QUERY` oraz `HERO_TILT_MAX_DEG = 3`.
   - Dodanie stałej `HERO_DEVICE_TILT_MAX_DEG = 30` (pełne wychylenie fizyczne urządzenia `±30°` mapowane liniowo i klamrowane do `±HERO_TILT_MAX_DEG`) oraz `HERO_MOBILE_SCROLL_COOLDOWN_MS = 180`.
   - Zdefiniowanie lekkiego interfejsu bezalokacyjnego:
     ```ts
     export interface HeroTiltAngles {
       tiltXDeg: number; // oś X ekranu: [-HERO_TILT_MAX_DEG, +HERO_TILT_MAX_DEG] (+prawo / -lewo)
       tiltYDeg: number; // oś Y ekranu: [-HERO_TILT_MAX_DEG, +HERO_TILT_MAX_DEG] (+dół / -góra)
     }
     ```
2. **Czyste funkcje bez alokacji na klatkę**:
   - `computeHeroCursorTilt(clientX, clientY, left, top, width, height, out): boolean` — sprawdza skończoność wymiarów (`width > 0 && height > 0`), wyznacza `nx, ny ∈ [-1, 1]` względem środka obszaru i zapisuje `out.tiltXDeg = nx * HERO_TILT_MAX_DEG` oraz `out.tiltYDeg = ny * HERO_TILT_MAX_DEG`.
   - `computeHeroOrientationTilt(gamma, beta, out): boolean` — waliduje `typeof gamma === 'number' && typeof beta === 'number' && Number.isFinite(gamma) && Number.isFinite(beta)` (bez użycia `instanceof DeviceOrientationEvent`, co gwarantuje pełną zgodność z JSDOM oraz przeglądarkami emitującymi początkowe `{ beta: null, gamma: null }`), wyznacza `nx = clamp(-1, 1, gamma / HERO_DEVICE_TILT_MAX_DEG)` i `ny = clamp(-1, 1, beta / HERO_DEVICE_TILT_MAX_DEG)`, zapisując kąty w stopniach do `out`.
3. **Współdzielenie w `useHeroTilt(areaRef, targetRef)`**:
   - Istniejący hook desktopowy dla `.hero-board-img` reużywa `computeHeroCursorTilt` i ustawia `--hero-tilt-y: ${angles.tiltXDeg}deg` oraz `--hero-tilt-x: ${angles.tiltYDeg === 0 ? 0 : -angles.tiltYDeg}deg`.
   - Zachowuje 100% dotychczasowego zachowania: brak obserwatora gdy `HERO_TILT_MEDIA_QUERY` nie pasuje, brak nasłuchiwacza `scroll` na `window`, throttling `mousemove` do pojedynczego `requestAnimationFrame`.
4. **Hook `useHeroTiltController()` dla `HeroDotField`**:
   - Zwraca stabilny obiekt referencyjny (`useRef`) przechowujący prealokowany stan nachylenia (`tiltXDeg`, `tiltYDeg`, `hasOrientation`, `touchScrollSuppressed`, `lastMobileScrollAt`) oraz metody mutujące stan w miejscu (zero alokacji w pętli rAF, zero efektów ubocznych podczas pierwszego renderu przed weryfikacją kontekstu Canvas 2D):
     - `updateFromCursor(clientX, clientY, left, top, width, height, isTouch)` — aktualizuje kąty z kursora/dotyku (jeśli `isTouch && touchScrollSuppressed`, utrzymuje `0°`).
     - `updateFromOrientation(event, nowMs)` — aktualizuje kąty z `deviceorientation`, ignorując szum sensora w oknie `HERO_MOBILE_SCROLL_COOLDOWN_MS` po mobilnym scrollu.
     - `suppressOnMobileScroll(nowMs)` — natychmiast zeruje `tiltXDeg = 0`, `tiltYDeg = 0`, `hasOrientation = false`, ustawia `touchScrollSuppressed = true` dla trwającego gestu dotykowego i zapisuje znacznik czasu `lastMobileScrollAt`.
     - `releasePointer(isTouchEnded)` — zwalnia aktywność wskaźnika i resetuje `touchScrollSuppressed` po zakończeniu dotyku.
     - `reset()` — pełny reset stanu (przy `deactivate()` lub wyjściu sekcji z viewportu).

---

### 2.2. Integracja w `src/components/HeroDotField.tsx`

1. **Kontrakt propsów**:
   ```ts
   export interface HeroDotFieldProps {
     areaRef: RefObject<HTMLElement>;
     enableParallax?: boolean;
   }
   ```
   Domyślna wartość `enableParallax = true` zapewnia aktywną paralaksę w `src/components/Hero.tsx` bez konieczności zmian w drzewie komponentów nadrzędnych, a w testach pozwala przekazać `enableParallax={false}`.
2. **Obliczanie offsetu 2D wyłącznie przez `PARALLAX_PX_PER_DEG`**:
   - W `tick(ts)`:
     - Gdy `enableParallax === false`: `targetParaX = 0`, `targetParaY = 0`, `smoothParaX = 0`, `smoothParaY = 0`.
     - Gdy `enableParallax === true`:
       - Jeśli `hasPointer` (mysz lub nieprzewijający dotyk) i obrys ma dodatnie wymiary: `tiltCtrl.updateFromCursor(...)` wyznacza `(tiltXDeg, tiltYDeg)`, skąd `targetParaX = tiltXDeg * PARALLAX_PX_PER_DEG`, `targetParaY = tiltYDeg * PARALLAX_PX_PER_DEG`.
       - W przeciwnym razie, jeśli aktywny jest odczyt z sensora `deviceorientation` (`tiltCtrl.hasOrientation`): `targetParaX = tiltCtrl.tiltXDeg * PARALLAX_PX_PER_DEG`, `targetParaY = tiltCtrl.tiltYDeg * PARALLAX_PX_PER_DEG`.
       - W przeciwnym razie: `targetParaX = 0`, `targetParaY = 0`.
     - Wygładzanie wykładnicze (`PARALLAX_SMOOTH_MS = 180`, z `paraAlpha = 1` dla `dtMs === 0`) aktualizuje `smoothParaX` i `smoothParaY`.
     - `drawOffsetX = ENABLE_WAVE ? smoothParaX : driftOut.x + smoothParaX`, `drawOffsetY = ENABLE_WAVE ? smoothParaY : driftOut.y + smoothParaY` przesuwa każdą kropkę w `draw()` bez żadnych alokacji i bez ingerencji w `paletteColors` / `paletteAlphas`.
3. **Dezaktywacja paralaksy przy scrollu na mobile oraz przy wyjściu z viewportu**:
   - W `handleScroll(event)`:
     - Zawsze oznacza `boundsDirty = true` (leniwe odświeżenie obrysu w `tick()`, zero synchronicznych wywołań `getBoundingClientRect()`).
     - Sprawdza, czy interakcja odbywa się w kontekście mobilnym (`pointerKind === 'touch'` lub aktywny `tiltCtrl.hasOrientation` lub `!desktopTiltMq.matches`). Jeśli tak — wywołuje `tiltCtrl.suppressOnMobileScroll(eventTimeMs)` oraz natychmiast zeruje `smoothParaX = 0` i `smoothParaY = 0`. Dzięki temu po przewinięciu na mobile kropki nie wykonują żadnego opóźnionego ruchu „floatującego”, a przyciąganie fali (`follower`) zachowuje ciągłość odświeżania `cachedBounds`.
   - W `ioObserver` przy przejściu `intersecting -> false`: wywołuje `stopLoop()`, zwalnia wskaźnik (`hasPointer = false`, `releasePointer(follower)`), resetuje `tiltCtrl.reset()` oraz zeruje `smoothParaX = 0` i `smoothParaY = 0`.
4. **Zarządzanie nasłuchiwaczami**:
   - W `activate()` (tylko gdy `enableParallax` jest `true`): `window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true })`.
   - W `deactivate()`: symetryczne `window.removeEventListener('deviceorientation', handleDeviceOrientation)` i `tiltCtrl.reset()`.

---

## 3. Promień rażenia (Blast Radius) i świadomość regresji

| Modyfikowany plik | Konsumenci w Code Graphie | Potencjalne ryzyko regresji i zastosowane zabezpieczenie |
| :--- | :--- | :--- |
| `src/hooks/useHeroTilt.ts` (`importedByCount: 4`) | `src/components/Hero.tsx`, `src/components/HeroDotField.tsx`, `tests/hero-parallax-tilt.test.tsx`, `tests/hero-dot-field.test.tsx` | **Ryzyko**: Dodatkowy `IntersectionObserver`, `requestAnimationFrame` lub nasłuchiwacz `scroll` w `useHeroTilt(areaRef, targetRef)` złamałby ścisłe asercje liczników w `tests/hero-parallax-tilt.test.tsx`. **Zabezpieczenie**: `useHeroTilt(areaRef, targetRef)` zachowuje identyczny zestaw obserwatorów/nasłuchiwaczy, a `useHeroTiltController()` nie rejestruje efektów DOM przy samym wywołaniu hooka. |
| `src/components/HeroDotField.tsx` (`importedByCount: 3`) | `src/components/Hero.tsx`, `tests/hero-dot-field.test.tsx`, `tests/hero-parallax-tilt.test.tsx` | **Ryzyko 1**: Złamanie asercji wczesnego wyjścia przy `getContext('2d') === null` w JSDOM (`mqlCtrl.getChangeListenerCount() === 0`). **Zabezpieczenie**: Wszystkie nasłuchiwacze (w tym `deviceorientation`) są podpinane wyłącznie wewnątrz `activate()` po pomyślnym `acquireCanvas2dContext(canvas)`.<br>**Ryzyko 2**: Regresja leniwego odświeżania obrysu przy scrollu (`tests/hero-dot-field.test.tsx` L1763) lub snapshotów 24-kubełkowej palety kolorów (`dark`/`light`). **Zabezpieczenie**: `handleScroll` nie wywołuje `getBoundingClientRect()`, `hasPointer` pozostaje aktywne dla `follower`, a `syncTokens()` i `draw()` nie zmieniają logiki kolorów ani alfa. |

---

## 4. Plan weryfikacji

1. Uruchomienie pełnego zestawu testów jednostkowych i integracyjnych (`npm test` / `npx vitest run`):
   - `tests/hero-parallax-tilt.test.tsx` — testy `computeHeroCursorTilt` / `computeHeroOrientationTilt`, integracja `Hero` + `HeroDotField`, snapshoty wektorów paralaksy 2D dla kursora i `deviceorientation`.
   - `tests/hero-dot-field.test.tsx` — testy propu `enableParallax={false}` vs domyślnego `true`, testy dezaktywacji paralaksy przy `scroll` na mobile (brak floatowania po przewinięciu), testy symetrii `addEventListener`/`removeEventListener` w `StrictMode` dla `deviceorientation` oraz istniejące snapshoty LUT kolorów `dark`/`light` i budżet 60 FPS.
   - `tests/hero-dot-simulation.test.ts`, `tests/hero-pointer-follower.test.ts`, `tests/landing-page-ui.test.tsx`, `tests/project-setup.test.ts` — pełna weryfikacja braku regresji w całym projekcie.
2. Weryfikacja typów TypeScript i buildu produkcyjnego (`npm run build` / `npx tsc --noEmit`).
