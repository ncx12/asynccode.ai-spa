Wdrożyłem rozwiązanie dla zadania „Hero: płynna fala przyciągająca się i podążająca za kursorem (desktop/mobil) — z wymuszonym CLI Opus-5-5 jako architekt/designer”:

### Co zostało naprawione i dodane

1. **Obsługa wejścia dotykowego na urządzeniach mobilnych i tabletach (`T008`)** (`src/components/HeroDotField.tsx`)

   - Dodano handlery `handleTouchStart` oraz `handleTouchMove` (wraz ze wspólnym helperem `applyPrimaryTouch` z sanitizacją współrzędnych skończonych), które odczytują pierwszy punkt dotyku `event.touches[0]` i aktualizują `pointerX`, `pointerY`, `hasPointer = true`, `pointerKind = 'touch'` oraz znacznik czasu `lastTouchAt = event.timeStamp` (współpracujący z 800-milisekundową blokadą emulowanych zdarzeń `mousemove`).

   - Dodano handler `handleTouchEnd` obsługujący zarówno `touchend`, jak i `touchcancel`: zapisuje `lastTouchAt = event.timeStamp`, ustawia `hasPointer = false` (z wyzerowaniem `pointerX/Y`) gdy `touches.length === 0`, a przy pozostałych aktywnych palcach płynnie przełącza śledzenie na `touches[0]`.

   - Zarejestrowano listenery na `safeArea` w `activate()` (`touchstart` i `touchmove` z `{ passive: true }`, `touchend` i `touchcancel` bez opcji) oraz dodano symetryczne ich usuwanie i zerowanie `pointerX/Y` w `deactivate()` — bez użycia `preventDefault`, zmian `touch-action` ani inline `style`, przy pełnym współdzieleniu `pointerX/Y/hasPointer` z formułą paralaksy.

2. **Spięcie followera z pętlą renderowania, obsługą myszy i leniwym odświeżaniem bounds po scrollu (`T007`)** (`src/components/HeroDotField.tsx`)

   - Dodano stan interakcji wskaźnika: prealokowany `follower = createPointerFollower(Math.cos(θ₀) || 0, -Math.sin(θ₀) || 0)` (z `DEFAULT_WAVE.directionDeg`, spójnie z `createDotField`), `pointerKind: PointerKind = 'mouse'`, `boundsDirty = false` oraz `lastTouchAt = -Infinity`.

   - Wydzielono helper `refreshBounds()` aktualizujący zbuforowane granice sekcji (`cachedBoundsLeft/Top/Width/Height`) i zerujący `boundsDirty = false`, reużyty w `tick()`, `syncSize()` oraz callbacku `IntersectionObserver` (zamiast zduplikowanych przypisań).

   - Przebudowano kolejność w `tick()` bez dodatkowych alokacji na klatkę: warunkowe `refreshBounds()` gdy `hasPointer && boundsDirty`, obliczenie wygładzonej paralaksy (`smoothParaX/Y`), aktualizacja celu followera w lokalnym układzie pola (`pointerX - cachedBoundsLeft - smoothParaX`, `pointerY - cachedBoundsTop - smoothParaY`) lub `releasePointer(follower)`, krok `stepPointerFollower(follower, dtSec)`, a następnie `stepDots(field, dtSec, undefined, ENABLE_WAVE ? follower : null)`.

   - Rozszerzono `handleMouseMove` o ochronę przed emulowanymi zdarzeniami myszy po dotyku (`event.timeStamp - lastTouchAt < 800`) i ustawienie `pointerKind = 'mouse'`; dodano pasywny listener `scroll` na `window` (`boundsDirty = true`), przekazanie `follower` do `stepDots(field, 0, undefined, follower)` w `syncSize()` bez resetu followera oraz pełny reset stanu (`resetPointerFollower`, `lastTouchAt = -Infinity`, `boundsDirty = false`, zdjęcie listenera `scroll`) w `deactivate()`.

3. **Zapytanie Media Query aktywacji canvasu (`T006`)** (`src/components/HeroDotField.tsx`)

   - Dodano eksportowaną stałą `export const HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)'` umożliwiającą aktywację warstwy canvasu na urządzeniach mobilnych i tabletach z poszanowaniem `prefers-reduced-motion`.

   - Zastąpiono `HERO_TILT_MEDIA_QUERY` przez `HERO_DOT_FIELD_MEDIA_QUERY` w wywołaniu `window.matchMedia(...)` przy zachowaniu `HERO_TILT_MAX_DEG` dla paralaksy.

4. **Moduł dynamiki followera wskaźnika i testy jednostkowe (`T004`–`T005`)** (`src/lib/heroPointerFollower.ts`, `tests/hero-pointer-follower.test.ts`)

   - Zaimplementowano czysty moduł `heroPointerFollower` (analityczna sprężyna krytycznie tłumiona `criticallyDampedStep`, wykładnicze zaangażowanie `engagement`, sterowanie kierunkiem `steer` oraz sanitizacja wejścia bez alokacji w pętli krokowej) wraz z kompletem testów jednostkowych.

5. **Biblioteka symulacji fali interaktywnej i testy jednostkowe (`T001`–`T003`)** (`src/lib/heroDotSimulation.ts`, `tests/hero-dot-simulation.test.ts`)

   - Rozszerzono `DotField` oraz `stepDots` o model „Gravity-Lens Steered Wave” (`WaveInteraction`, `WAVE_INTERACTION_DEFAULTS`, `wrapPi`, `applyInteractiveWave` z ogranicznikiem prędkości fazy i szybką ścieżką `applyWave` w stanie spoczynku) wraz z testami jednostkowymi.
