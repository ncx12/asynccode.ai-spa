# Zadania Implementacyjne: Paralaksa dla kropek w HeroDotField (efekt głębi przy ruchu myszką/tilt)

**Feature Branch**: `265-paralaksa-dla-kropek-w-herodotfield-efek`  
**Spec**: `specs/265-paralaksa-dla-kropek-w-herodotfield-efek/spec.md`  
**Plan**: `specs/265-paralaksa-dla-kropek-w-herodotfield-efek/plan.md`  

---

## Faza 1: Logika kątów nachylenia 2D i integracja komponentu HeroDotField (US1)

- [X] T001 [US1] [C:5] **Rozszerzenie useHeroTilt o kanoniczną obsługę kąta 2D kursora i sensora nachylenia**: W pliku `src/hooks/useHeroTilt.ts` wyodrębnij bezalokacyjne funkcje pomocnicze `computeHeroCursorTilt` oraz `computeHeroOrientationTilt` (ze stałymi `HERO_DEVICE_TILT_MAX_DEG = 30` i `HERO_MOBILE_SCROLL_COOLDOWN_MS = 180`, z bezpiecznym ignorowaniem `null`/`NaN` w zdarzeniach `deviceorientation` bez użycia `instanceof DeviceOrientationEvent`), reużyj `computeHeroCursorTilt` wewnątrz istniejącego hooka `useHeroTilt(areaRef, targetRef)` z zachowaniem pełnej kompatybilności wstecznej dla `src/components/Hero.tsx`, a także wyeksportuj bezalokacyjny hook referencyjny `useHeroTiltController()` zarządzający stanem kątów 2D (`tiltXDeg`, `tiltYDeg` w zakresie `±HERO_TILT_MAX_DEG`) oraz tłumieniem paralaksy przy mobilnym scrollu.
- [X] T002 [US1] [C:6] **Integracja paralaksy 2D, propu enableParallax i dezaktywacji przy scrollu w HeroDotField**: W pliku `src/components/HeroDotField.tsx` rozszerz eksportowany interfejs `HeroDotFieldProps` o opcjonalny prop `enableParallax?: boolean` (domyślnie `true`), podłącz `useHeroTiltController()` z `src/hooks/useHeroTilt.ts` do obsługi kursora myszy, dotyku oraz pasywnego nasłuchiwacza `window` `'deviceorientation'` (rejestrowanego wyłącznie w `activate()` gdy `enableParallax === true` i usuwanego symetrycznie w `deactivate()`), wyliczaj docelowy wektor przesunięcia 2D kropek wyłącznie na podstawie `PARALLAX_PX_PER_DEG` z `src/lib/heroDotSimulation.ts` bez alokacji w pętli `tick()`/`draw()` i bez zmian w modulacji kolorów/alfa, oraz natychmiast dezaktywuj i zeruj `smoothParaX`/`smoothParaY` przy zdarzeniu `scroll` w trybie mobilnym i przy opuszczeniu viewportu (`isIntersecting = false`), eliminując efekty floatujące po przewinięciu.

---

## Faza 2: Testy regresji i snapshoty głównych przypadków (US2)

- [ ] T003 [US2] [C:4] **Testy regresji i snapshoty efektu paralaksy, mobile tilt oraz dezaktywacji przy scrollu**: Rozbuduj zestawy testowe w `tests/hero-parallax-tilt.test.tsx` oraz `tests/hero-dot-field.test.tsx` o testy regresyjne i deterministyczne snapshoty (`toMatchInlineSnapshot`) obejmujące: (1) przesunięcia 2D kropek oparte na `PARALLAX_PX_PER_DEG` dla ruchów myszki (środek, narożniki, ćwiartki, klamrowanie poza obrysem) oraz zdarzeń `deviceorientation` (`gamma`/`beta`, klamrowanie powyżej `±30°`, ignorowanie wartości `null`/`NaN`), (2) wyłączenie efektu paralaksy propem `enableParallax={false}` przy zachowaniu działania fali i przyciągania kursora, (3) natychmiastową dezaktywację paralaksy i brak efektów floatujących przy zdarzeniu `scroll` na mobile (zarówno dla `deviceorientation`, jak i gestu dotykowego) oraz symetryczne czyszczenie nasłuchiwacza `deviceorientation` w `StrictMode`, a także potwierdź pełne przejście istniejących snapshotów 24-kubełkowej palety kolorów dark/light i buildu projektu.
