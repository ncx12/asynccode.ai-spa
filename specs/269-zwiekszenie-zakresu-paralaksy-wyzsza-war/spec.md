# Delta-spec: Zwiększenie zakresu paralaksy (Hero i sekcja 2)

**Branch**: `269-zwiekszenie-zakresu-paralaksy-wyzsza-war`

## Problem
Maksymalne przesunięcie paralaksy to ±4,5 px na oś, więc efekt jest praktycznie niewidoczny.

Ustalenia z kodu:
- `PARALLAX_MAX_OFFSET_PX` steruje dziś **tylko sekcją 2** (`usePointerParallax`). Hero liczy offset z `PARALLAX_PX_PER_DEG`, więc sama zmiana stałej nie ruszyłaby Hero.
- Siatka kropek Hero wystaje poza canvas tylko o 24–36 px. Przy 48 px offsetu i 8 px fali pojawiłyby się puste pasy przy krawędziach.

## Decyzje
- Wartość startowa: **48 px** (dół zakresu 48–64: wyraźnie, bez przesady). Finalny tuning w design review.
- Jedna stała reguluje Hero i sekcję 2.
- Zapas siatki Hero wynika automatycznie ze stałej, więc tuning nie wymaga innych zmian w kodzie produkcyjnym.

## Inwarianty i przypadki brzegowe
- Maks. offset na oś: ±48 px w obu sekcjach (mysz, dotyk, tilt).
- Bez zmian: wygładzanie 180 ms, strażnik dotyku 800 ms, `HERO_TILT_MAX_DEG = 3` (obrót makiety), progi tilt (Hero 30°, sekcja 2 15°).
- Hero: żadnych pustych pasów przy lewej, prawej i dolnej krawędzi przy skrajnym offsecie, także w szczycie fali.
- Sekcja 2: brak poziomego scrolla i zmian układu (320–1920 px). Karty i nagłówek stoją w miejscu.
- `enableParallax={false}` daje zerowy offset i tę samą geometrię siatki co `true`.
- `prefers-reduced-motion: reduce`: zachowanie bez zmian.
- Limit `MAX_DOTS = 4000` obowiązuje. Na części dużych ekranów (ok. 1920×1000) większy zapas może podnieść odstęp kropek o ok. 1 px.

## Scenariusze QA
1. Desktop, kursor w rogach Hero (dark i light): wyraźny ruch kropek, brak pustych pasów.
2. Desktop, kursor w rogach sekcji 2: plama przesuwa się do 48 px, bez twardej krawędzi odcięcia (szczególnie dolnej).
3. Kursor opuszcza sekcję: płynny powrót do zera.
4. Mobile (390×844), dotyk i tilt w obu sekcjach: efekt widoczny, przewijanie niezablokowane, brak poziomego scrolla.
5. Soczewka kursora w Hero nadal trafia pod kursor przy skrajnym offsecie.
6. Szerokości 320, 768, 1024, 1440, 1920 px: układ bez zmian.

## Punkty do design review (nie zmieniamy w tym zadaniu)
- Wartość 48 / 56 / 64 px. Uwaga: 48 px to 2× odstęp kropek (24 px), więc w spoczynku siatka wygląda podobnie; ruch widać głównie w trakcie przejścia.
- Mobile: scroll natychmiast zeruje offset Hero (kontrakt FR #265). Przy 48 px może to być widoczny skok. Dotyczy też wąskich okien desktopowych.
- Mobile: Hero czyta bezwzględne `beta`, więc przy typowym trzymaniu telefonu (≥30°) oś Y jest nasycona i słabo reaguje na tilt.
- iOS bez zgody na sensory: efekt tylko przez dotyk (bez zmian).
