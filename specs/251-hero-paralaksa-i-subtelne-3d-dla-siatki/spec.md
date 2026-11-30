# Feature Specification: Hero: paralaksa i subtelne 3D dla siatki kropek oraz mockupu

**Branch**: `251-hero-paralaksa-i-subtelne-3d-dla-siatki` | **Date**: 2026-11-30 | **Status**: Ready

## Cel

Dodać w hero na desktopie paralaksę siatki kropek (tylko CSS) i bardzo delikatny tilt 3D mockupu za kursorem (mały hook JS). Mobile, `coarse` pointer i reduced motion nie dostają żadnego z nowych efektów.

**„Desktop” w tym dokumencie** oznacza spełnienie całego zapytania:
`(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`.

## User Stories

### US1 (P1): Paralaksa siatki kropek
Jako odwiedzający na desktopie widzę przy przewijaniu, że kropki zostają w miejscu względem okna, a treść przesuwa się nad nimi.

**Scenariusze akceptacji**
1. Na desktopie przy przewijaniu widać subtelną paralaksę; dryf nadal działa, ale dwa razy wolniej niż w #250.
2. Krycie (0.6), `mix-blend-mode: screen`, kafel i górna maska 96px są takie jak w #250.
3. Poniżej 1024px lub przy `coarse` pointer siatka zachowuje się dokładnie jak w #250 (dryf 28 s, bez `background-attachment: fixed`).

### US2 (P2): Tilt 3D mockupu
Jako odwiedzający z myszą widzę, że obraz w ramce lekko pochyla się za kursorem poruszającym się nad hero.

**Scenariusze akceptacji**
1. Ruch kursora nad sekcją hero obraca obraz w osiach X i Y, maksymalnie o 3° na oś; powierzchnia „patrzy” w stronę kursora.
2. Po wyjściu kursora z sekcji obraz płynnie wraca do pozycji neutralnej.
3. Gdy hero jest poza viewportem, nasłuch myszy jest odpięty, a obraz neutralny.
4. Poza desktopem (w rozumieniu definicji wyżej) tilt nie działa; zmiana warunków w trakcie sesji (resize, ustawienie systemowe) włącza go lub wyłącza bez przeładowania.

### US3 (P1): Dostępność i wydajność
1. Przy `prefers-reduced-motion: reduce` nie ma dryfu, paralaksy ani tiltu; kropki mają `opacity: 0.4`.
2. Brak poziomego scrolla, ostrzeżeń w konsoli, nowych żądań i regresji LCP/CLS; Lighthouse >= 90.
3. Treść, semantyka i kontrast hero bez zmian.

## Wymagania funkcjonalne

- **FR-001**: Na desktopie `.section-hero.has-gradient::after` ma `background-attachment: fixed`. Reguła istnieje wyłącznie w zapytaniu desktopowym.
- **FR-002**: Na desktopie czas dryfu pochodzi z nowego tokenu `--hero-dots-speed-parallax: 56s`; keyframes `heroDotsDrift` i `--hero-dots-speed` bez zmian.
- **FR-003**: Paralaksa musi faktycznie działać po uruchomieniu aplikacji: sekcja hero nie może na desktopie zachować `transform` innego niż `none` po animacji wejścia (`.section-fade`), bo wyłącza to `fixed`.
- **FR-004**: Scroll-paralaksa nie używa JavaScriptu.
- **FR-005**: Na desktopie `.hero-board-frame` ma `perspective`, a `.hero-board-img` ma `will-change: transform`, transform `rotateX/rotateY translateZ(0)` sterowany zmiennymi CSS (domyślnie `0deg`) i przejście `ease-out`.
- **FR-006**: Hook JS nasłuchuje `mousemove`/`mouseleave` na sekcji hero, aktualizuje wartości najwyżej raz na klatkę (`requestAnimationFrame`) i ogranicza je do ±3°.
- **FR-007**: `IntersectionObserver` odpina nasłuch poza viewportem. Odpięcie, zmiana media query i unmount anulują klatkę i zerują tilt.
- **FR-008**: Brak `matchMedia` lub `IntersectionObserver` oznacza brak tiltu, bez błędów.
- **FR-009**: Bez zmian w strukturze DOM, treści i zależnościach. Przy pierwszym renderze brak atrybutów `style`.
- **FR-010**: Testy i `docs/landing-page-brief.md` opisują nowe zachowanie.

## Kryteria sukcesu

- **SC-001**: Ręczny test na desktopie: około 60 fps przy przewijaniu i ruchu myszy.
- **SC-002**: Szerokości 375px, 768px, 1024px i 1440px bez poziomego scrolla.
- **SC-003**: Lighthouse >= 90; CLS bez zmian, LCP bez mierzalnej regresji.
- **SC-004**: `npm test`, `npm run typecheck`, `npm run build` przechodzą.

## Przypadki brzegowe

- Wejście pod kotwicę poniżej hero (np. `#pricing`): nasłuch nieaktywny do powrotu hero do viewportu.
- Przewinięcie bez ruchu myszy: po wyjściu hero z viewportu tilt się zeruje.
- Przeglądarka ignorująca `fixed`: kropki dryfują jak zwykle; akceptowalna degradacja.

## Poza zakresem

Zmiany gradientu, szumu, układu i treści; paralaksa innych warstw; żyroskop i dotyk; biblioteki animacji.

## Założenia

- „Kontener z perspective, obraz z will-change” rozumiemy dosłownie: ramka stoi nieruchomo, pochyla się obraz w jej wnętrzu.
- Pointer sprawdzany jest jako podstawowy wskaźnik urządzenia (`pointer: fine`, nie `any-pointer`).
