# Spec (delta): Paralaksa scroll w sekcjach 2/3 i płynne wejście paralaksy hero (#273)

## Problem
1. Kropki hero (`HeroDotField`) szarpią przy pierwszym pojawieniu się kursora lub aktywacji tilt:
   - wygładzanie wykładnicze startuje od razu z maksymalną prędkością (skok celu 0 → do 24 px);
   - tilt jest liczony absolutnie (telefon trzymany pod kątem ok. 45° daje natychmiast pełne wychylenie).
2. Plama w sekcji 2 (`#shift`) i kratka w sekcji 3 (`#capabilities`, zrzut ekranu) reagują na kursor i tilt.
   Mają reagować wyłącznie na przewijanie.

## Niezmienniki biznesowe
- INV-1: Amplituda hero bez zmian (`HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24`, `HERO_TILT_MAX_DEG = 3`).
- INV-2: Start paralaksy hero ma zerową prędkość początkową i narasta przez ok. 600 ms. Po narośnięciu odczucie jak dziś (~180 ms).
- INV-3: Pierwszy odczyt tilt po aktywacji to punkt neutralny (offset 0). Dalej liczy się wychylenie względne (±30° = pełny zakres).
- INV-4: Sekcje 2 i 3 nie mają żadnych nasłuchów mouse/touch/deviceorientation dla paralaksy.
- INV-5: Offset w sekcjach 2/3 jest tylko pionowy i zależy od pozycji sekcji w viewporcie: od -A (wejście od dołu) przez 0 (środek) do +A (wyjście górą).
- INV-6: Amplitudy to stałe w `src/lib/parallax.ts`: plama 32 px, kratka 16 px (kratka maks. 32 px z uwagi na overscan).
- INV-7: Ruch przez `transform`/`translate`, bez zmian layoutu. Dryf plamy (`shiftGlowDrift`) działa dalej.
- INV-8: `prefers-reduced-motion: reduce` oznacza brak ruchu scroll i brak zmiennej CSS (także po zmianie w locie).
- INV-9: Brak `matchMedia`/`IntersectionObserver` oznacza statyczne tło, bez błędów. Bez `animation-timeline` (nie jest cross-browser).

## Przypadki brzegowe
- Strona załadowana w połowie (przywrócony scroll): offset ustawiony od razu dla bieżącej pozycji.
- Szybki przeskok scrolla poza sekcję (kotwica): offset kończy na wartości skrajnej ±A, nie zostaje nieaktualny.
- Zmiana rozmiaru okna lub orientacji: offset przeliczony bez czekania na scroll.
- Zerowa wysokość sekcji lub viewportu, amplituda `<= 0` lub nieskończona: brak zapisu.
- Mobile: scroll nadal natychmiast zeruje paralaksę hero (obecne zachowanie); ponowne włączenie tilt narasta płynnie.
- Wyjście hero z viewportu resetuje kalibrację tilt i narastanie.

## Scenariusze QA (checklista ręczna dla człowieka, poza zadaniami Developera)
1. Desktop: wjedź kursorem w róg hero. Kropki ruszają łagodnie; zjazd i powrót kursora również bez szarpnięcia.
2. Telefon trzymany pod kątem: po załadowaniu hero kropki nie przeskakują; przechylanie daje ruch jak dotąd.
3. Sekcje 2 i 3: ruch kursora i przechylanie nic nie zmieniają; scroll delikatnie przesuwa plamę i kratkę.
4. Chrome, Firefox, Safari (w tym iOS): brak migotania, odsłoniętych krawędzi kratki i poziomego paska przewijania.
5. Ograniczenie ruchu w systemie: tła sekcji 2/3 bez paralaksy.
6. Review: ocena amplitud 32/16 px i ewentualne dostrojenie stałych.

## Poza zakresem
Tilt obrazu tablicy w hero (`useHeroTilt`), fala i przyciąganie kropek, `requestPermission` dla czujników.
