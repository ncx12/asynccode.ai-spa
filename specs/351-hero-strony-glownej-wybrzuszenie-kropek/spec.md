# 351 · Wybrzuszenie kropek w tle hero

## Problem

Po zmianie z FR #50 pole kropek na stronie głównej ma wyłączoną paralaksę. Lokalna reakcja tła ma wyglądać jak wybrzuszenie na aktualnym ekranie logowania SFaaS (Self-Hosted).

## US1 · Reakcja pod kursorem (P1)

Jako odwiedzający chcę widzieć lokalne wybrzuszenie kropek, które płynnie podąża za kursorem w obrębie sekcji hero.

## Wymagania i przypadki brzegowe

- **FR-001** Widoczne wybrzuszenie skupia się w pobliżu kursora i płynnie przemieszcza się wraz z nim. Po zatrzymaniu kursora wybrzuszenie utrzymuje się przez cały czas jego obecności w sekcji.
- **FR-002** Po opuszczeniu sekcji efekt płynnie wygasa do zwykłej animacji tła. Ponowny wjazd podczas wygaszania płynnie kieruje efekt ku nowej pozycji. Ruch kursora nie przesuwa ani nie pochyla całego tła.
- **FR-003** Przy włączonym `prefers-reduced-motion: reduce` tło hero jest statyczne także podczas poruszania kursorem. Włączenie preferencji w trakcie interakcji przełącza tło na statyczne bez przeładowania.
- **FR-004** Zmiana obejmuje pole kropek w hero strony głównej. Treść, układ, działanie przycisków i obsługa dotyku zachowują dotychczasowe zachowanie.
- **FR-005** Zasięg, widoczna siła i tempo wygaszania odpowiadają aktualnemu wybrzuszeniu na ekranie logowania SFaaS (Self-Hosted).

## Scenariusze akceptacji · visual_ui_review

1. Otwórz stronę główną i aktualne logowanie obok siebie przy tej samej skali przeglądarki, rozmiarze okna i porównywalnym motywie. Przesuń kursor z widocznej części pola kropek do drugiego punktu, zatrzymaj go na 2 sekundy i wyjedź z obszaru interakcji. Powtórz tę samą sekwencję na obu ekranach.
2. Porównaj na obu ekranach obszar widocznego odkształcenia, jego największą siłę po zatrzymaniu i czas powrotu do wyglądu tła bez kursora. Zaakceptuj efekt, gdy różnice w tych trzech cechach są wizualnie nieistotne i wybrzuszenie pozostaje widoczne w trakcie postoju. Sprawdź, czy na stronie głównej oddalone kropki kontynuują swoją zwykłą animację, a warstwa tła zachowuje pozycję i kąt.
3. Wyjedź z hero i wróć przed końcem wygaszania. Sprawdź płynne przemieszczenie wybrzuszenia. Włącz ograniczenie ruchu podczas aktywnego efektu i sprawdź, czy tło pozostaje nieruchome po kolejnym przejeździe kursorem.
4. Przesuń kursor nad przyciskiem i aktywuj go myszą oraz klawiaturą. Sprawdź jego dotychczasowe działanie oraz czytelność treści w jasnym i ciemnym motywie.
