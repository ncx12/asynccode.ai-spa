# Spec (delta): Delikatniejsza paralaksa kropek w hero i paralaksa kratki w sekcji 3

## Stan zastany (z kodu)
- Kropki hero (`HeroDotField`) przesuwają się maksymalnie o 48 px na oś
  (`PARALLAX_PX_PER_DEG` = `PARALLAX_MAX_OFFSET_PX` / 3°). Ta sama stała 48 px steruje sekcją 2.
- Paralaksa kratki w sekcji 3 (`#capabilities`) **już istnieje** (#270, #271): `USP` używa
  `usePointerParallax` z `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX` = 24 px.

## Problem
- Ruch kropek w hero jest zbyt agresywny.
- Zgłoszenie prosi o paralaksę kratki, która jest w kodzie. Nie weryfikowano jej w przeglądarce;
  sekcja 3 wymaga potwierdzenia działania i udokumentowanej kalibracji, nie nowej implementacji.

## Wymagania
- **FR-001**: Maksymalne przesunięcie wszystkich kropek hero spada z 48 do 24 px na oś
  (mysz, dotyk, tilt).
- **FR-002**: Amplituda kropek ma własną stałą `HERO_DOTS_PARALLAX_MAX_OFFSET_PX`
  w `src/lib/parallax.ts`.
- **FR-003**: Kratka sekcji 3 zachowuje 24 px (poziom ustalony w #271, równy nowemu hero),
  regulowane stałą `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX`.
- **FR-004**: Bez nowej logiki ruchu: istniejące hooki, kontroler i wygładzanie (180 ms).

## Niezmienniki i przypadki brzegowe
- Sekcja 2 zostaje przy 48 px; przechył obrazu w hero (±3°) bez zmian.
- Fala kropek, ich kolor, rozstaw, maska i reakcja na kursor bez zmian.
- Zapas siatki kropek (overscan) wynika z nowej stałej + amplitudy fali, więc krawędzie
  się nie odsłaniają także po kalibracji.
- Amplituda kratki nie może przekroczyć 32 px (`inset: -var(--space-32)`).
- Kierunek ruchu w hero i sekcji 3 jest zgodny (za kursorem).
- `prefers-reduced-motion: reduce`: brak ruchu (celowo, jak dotąd).
- Layout, treść i style bez zmian.
- Tilt tylko tam, gdzie `deviceorientation` działa bez zgody; na iOS/iPadOS działa dotyk.

## Scenariusze QA (automatyczne)
1. Kursor w rogu hero: wszystkie kropki przesuwają się o ten sam wektor, najwyżej 24 px na oś.
2. Tilt w hero: to samo ograniczenie.
3. Siatka kropek pokrywa wszystkie krawędzie przy maksymalnym przesunięciu.
4. Sekcja 3: mysz, dotyk i tilt dają najwyżej ±24 px, tylko na `.audit-grid-backdrop`.
5. Sekcja 2: nadal ±48 px.
6. Reduced motion: brak przesunięć.

## Checklista ręcznego QA (dla człowieka)
- [ ] Desktop (Chrome, Firefox, Safari, Edge): hero wyraźnie spokojniejszy, kratka w sekcji 3
      porusza się, oba motywy.
- [ ] Tablet: reakcja na dotyk w hero i sekcji 3, płynne przewijanie.
- [ ] Kalibracja: stałe w `src/lib/parallax.ts` (kratka maks. 32 px).
- [ ] Jeśli kratka jest niewidoczna: sprawdzić ustawienie redukcji ruchu i wersję wdrożenia.
      Krycie linii (6%) to osobna decyzja o stylu, poza zakresem.
