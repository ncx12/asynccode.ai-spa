# How It Works — etykieta „You” i panel bez wewnętrznego przewijania

## Problem

Etykieta „You” słabo odróżnia się od pozostałych pozycji kontraktu etapu. Na desktopie przewijanie wewnątrz prawego panelu utrudnia jednoczesne odczytanie opisu, całego zrzutu i podpisu.

## Wymagania i przypadki brzegowe

- **FR-001 / US1** — W każdym etapie, w zakładkach i na liście, „You” ma postać zaokrąglonej etykiety z subtelnym tłem, obramowaniem, dekoracyjną ikoną i paddingiem. Pierwsza linia opisu jest wyrównana z etykietą, a odstęp i zawijanie zapewniają czytelność w obu motywach. Tekst etykiety osiąga co najmniej 4,5:1 względem jej tła. Zachowaj semantykę listy definicji i dotychczasowe kolory „APPROVED”.
- **FR-002 / US2** — Przy szerokości co najmniej 1280 px i wysokości co najmniej 800 px, w pozycji sticky, prawa kolumna z rolami, aktywnym kontraktem, paskiem okna, całym obrazem i podpisem mieści się między nagłówkiem z górnym odstępem a dołem viewportu z odstępem sekcji. Media zachowują proporcje. Żaden element panelu nie wymaga wewnętrznego przewijania ani przycięcia treści.
- **FR-003 / US2** — Poniżej 768 px oraz w trybie statycznej listy etapy mają naturalną wysokość. Przy mniejszym dostępnym obszarze w trybie zakładek dopuszczalna jest naturalna wysokość prawej kolumny i przewijanie strony. Zachowaj próg przełączania trybów, obsługę klawiatury i synchronizację aktywnego etapu z przewijaniem strony.
- **FR-004 / US3** — Zaktualizuj regresje sekcji i zapisz snapshoty reprezentatywnego kontraktu w obu trybach.

## Scenariusze QA

1. W jasnym i ciemnym motywie obejrzyj etap z wielowierszowym opisem „You”. Etykieta i opis mają czytelny odstęp, tekst pozostaje w granicach karty, a „APPROVED” zachowuje dotychczasowy kolor.
2. Przy 1280×800 oraz 1440×900 przejdź przez wszystkie cztery etapy zakładkami i przewijaniem strony. W pozycji sticky sprawdź role, cały obraz i podpis oraz brak wewnętrznych pasków. Sprawdź też ostatni etap przy końcu sekcji.
3. Przy 320×640 i 767×800 przewiń stronę przez wszystkie etapy. Zawartość i podpisy pozostają dostępne bez poziomego przepełnienia i bez zagnieżdżonego przewijania. Przy 1024×768 sprawdź dostępność pełnej treści zakładek. Przy braku API obserwacji także na desktopie wyrenderuj listę.
4. Snapshoty obu trybów, regresje zakładek, kontrola typów i build przechodzą w CLI.
