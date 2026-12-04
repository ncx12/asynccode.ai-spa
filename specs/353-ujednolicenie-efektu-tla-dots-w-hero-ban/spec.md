# Ujednolicenie tła kropek hero z logowaniem SFaaS Self-Hosted

## Problem

Hero strony głównej ma własną symulację i animowany fallback CSS. Wzorzec odbioru stanowi [ekran logowania](https://panel.asyncode.ai/pl/login), z implementacją przypiętą w planie.

## Wymagania i przypadki brzegowe

**US1 (P1)** — Osoba odwiedzająca stronę główną widzi w hero efekt kropek zgodny 1:1 z logowaniem przy tych samych wymiarach pola, czasie i wejściu wskaźnika.

- **FR-001** — Odtworzyć siatkę, falę, dryf, impulsy, kolory, promienie i przezroczystość z logowania. Zachować kierunek, dynamikę, wygaszanie i promień oddziaływania wskaźnika. Seria zdarzeń przed klatką zasila symulację ostatnią pozycją, tak jak na logowaniu.
- **FR-002** — Zachować wspólną ścieżkę Pointer Events dla myszy i dotyku, także na urządzeniu hybrydowym. Gesty nie blokują przewijania, a wygaszanie następuje według zdarzeń obsługiwanych przez wzorzec.
- **FR-003** — Pole jest ograniczone do hero i stosuje wyłącznie mechanikę logowania. Usunąć z tła paralaksę, lokalny wariant wybrzuszenia, animowany fallback CSS i dodatkową siatkę w przejściu do następnej sekcji.
- **FR-004** — Canvas jest dekoracyjny i przepuszcza wskaźnik. Tekst, linki i kontrolki pozostają czytelne i używalne na szerokich i wąskich ekranach, w obu motywach. SSR może pokazać samo tło do inicjalizacji canvas; przy braku Canvas 2D treść pozostaje dostępna.
- **FR-005** — Przy ograniczonym ruchu efekt przyjmuje statyczny wariant logowania. Po ukryciu dokumentu zatrzymuje się i wznawia zgodnie ze wzorcem. Zmiana wymiarów zachowuje fazę symulacji.

## Scenariusze odbioru

1. **Mysz** — Porównać położenie, promień i kolor kropek przy jednakowych wymiarach i znacznikach czasu. Przejść przez spoczynek, serię ruchów w jednej klatce, granicę zasięgu, zatrzymanie i opuszczenie obszaru okna.
2. **Dotyk** — Porównać dotknięcie, przeciągnięcie, zwolnienie, przewijanie i kolejne użycie myszy. Sprawdzić tę samą reakcję na zdarzenia, które faktycznie dostarcza przeglądarka.
3. **Tryby i geometria** — Porównać zmniejszony ruch, ukrycie dokumentu i zmianę wymiarów. Sprawdzić przy przesuniętym hero, czy punkt reakcji nadal pokrywa się ze wskaźnikiem.
4. **Czytelność** — Przed inicjalizacją i po niej sprawdzić tekst i działanie kontrolek w obu motywach na desktopie i mobile. Potwierdzić ograniczenie efektu do hero oraz brak ruchomej warstwy awaryjnej i podwójnej siatki na dole.
