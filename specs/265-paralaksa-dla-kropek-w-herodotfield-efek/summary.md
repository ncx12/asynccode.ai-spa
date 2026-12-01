Wdrożyłem rozwiązanie dla zadania „Paralaksa dla kropek w HeroDotField (efekt głębi przy ruchu myszką/tilt)”:

### Co zostało naprawione i dodane

1. **Kanoniczna obsługa kątów nachylenia 2D i kontroler paralaksy** (`src/hooks/useHeroTilt.ts`)

   - Wyodrębniono bezalokacyjne funkcje pomocnicze `computeHeroCursorTilt` oraz `computeHeroOrientationTilt` wraz ze stałymi `HERO_DEVICE_TILT_MAX_DEG = 30` i `HERO_MOBILE_SCROLL_COOLDOWN_MS = 180`, zapewniając klamrowanie kątów X/Y do zakresu `±HERO_TILT_MAX_DEG` (`±3°`) oraz bezpieczne ignorowanie wartości `null`, `undefined` i `NaN` z sensora orientacji bez użycia `instanceof DeviceOrientationEvent`.

   - Zrefaktoryzowano istniejący hook `useHeroTilt(areaRef, targetRef)` tak, aby reużywał `computeHeroCursorTilt` przy pełnym zachowaniu kompatybilności wstecznej zmiennych CSS `--hero-tilt-x` / `--hero-tilt-y` dla `src/components/Hero.tsx`.

   - Dodano i wyeksportowano bezalokacyjny kontroler `createHeroTiltController` oraz hook referencyjny `useHeroTiltController()`, zarządzający priorytetem aktywnego wskaźnika nad sensorem orientacji, natychmiastowym tłumieniem paralaksy przy mobilnym scrollu (`suppressOnMobileScroll`) oraz 180-milisekundowym oknem ochronnym po przewinięciu.

2. **Testy jednostkowe i regresyjne modelu nachylenia 2D** (`tests/hero-parallax-tilt.test.tsx`)

   - Rozszerzono zestaw testów o weryfikację funkcji `computeHeroCursorTilt` i `computeHeroOrientationTilt` (środek, ćwiartki, klamrowanie poza zakresem, normalizacja `-0` oraz odporność na `null`/`NaN` w środowisku JSDOM).

   - Zweryfikowano stabilność referencyjną `useHeroTiltController()`, brak efektów ubocznych DOM przy renderze, pierwszeństwo wskaźnika myszy/dotyku nad `deviceorientation` oraz blokadę paralaksy podczas mobilnego scrollu i okna ochronnego `180 ms`.
