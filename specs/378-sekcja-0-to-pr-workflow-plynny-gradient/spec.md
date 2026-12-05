# Sekcja 0-TO-PR WORKFLOW — wygaszenie wzoru kropek

## Problem

Na styku sekcji „From plain-language ticket to a previewed, reviewed PR in four steps.” z sąsiednimi sekcjami siatka kropek urywa się ostrą linią.

**US1 (P1)** — Jako odwiedzający stronę chcę widzieć łagodne przejście tła przy wejściu do sekcji i przy jej opuszczaniu, zachowując czytelny opis czterech kroków.

## Wymagania i przypadki brzegowe

- **FR-001** — Wzór kropek stopniowo wyłania się z tła przy górnej krawędzi i zanika do tła przy dolnej krawędzi. W środkowej części sekcji pozostaje widoczny. Boki wymagają osobnego wygaszenia tylko wtedy, gdy wzór kończy się przed krawędzią obszaru widoku lub tworzy widoczną linię odcięcia.
- **FR-002** — Wygaszenie pozostaje przy krawędziach sekcji podczas przewijania. Działa w trybach desktop i mobile, w jasnym i ciemnym motywie oraz przy ograniczonym ruchu. Tryb wymuszonych kolorów nadal ukrywa dekorację.
- **FR-003** — Nagłówek, podtytuł i cztery kroki zachowują kontrast, czytelność i obsługę. Sekcja zachowuje układ i mieści się w szerokości widoku. Sąsiednie sekcje zachowują dotychczasowy wygląd.

## Scenariusze QA wizualnego

- **QA-01 (FR-001, FR-002)** — Przy 1440 × 900 i 390 × 844 w obu motywach przewiń górę i dół sekcji przez widok. Na obu granicach kropki zanikają do tła bez ostrej linii, środek pozostaje widoczny, a przy bokach wzór nie urywa się wewnątrz widoku.
- **QA-02 (FR-002, FR-003)** — Powtórz przewijanie z ograniczonym ruchem i sprawdź, że wygaszenie działa bez ruchu wzoru. W wymuszonych kolorach dekoracja jest ukryta. Na desktopie przejdź przez cztery zakładki, a na mobile sprawdź cztery kroki na liście. Tekst i elementy sterujące pozostają czytelne.
- **QA-03 (FR-003)** — Na obu szerokościach sprawdź granice z sekcjami asystenta AI i Quality Gate. Kropki pozostają w obrębie workflow, sąsiednie tła wyglądają jak przed zmianą i strona nie zyskuje poziomego paska przewijania.
