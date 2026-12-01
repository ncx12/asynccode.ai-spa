# Spec (delta): Wyraźniejsza paralaksa tła „kratek” w sekcji 3

## Stan zastany
- Paralaksa kratki w `#capabilities` jest już w kodzie (#270): `USP` wywołuje `usePointerParallax`
  na warstwie `.audit-grid-backdrop` z amplitudą 16 px (mysz, dotyk, tilt).

## Problem
- Zgłoszenie mówi, że kratka „nie reaguje”. Prawdopodobna przyczyna (wniosek z kodu, nie z pomiaru
  w przeglądarce): ruch jest za słaby, by go zauważyć. Linie mają krycie 6%, kafel 32 px,
  a przesunięcie od środka to najwyżej pół kafla (±16 px).
- Druga możliwa przyczyna: oglądane wdrożenie nie zawiera jeszcze #270.

## Wymagania
- **FR-001**: Maksymalne przesunięcie kratki rośnie z 16 do 24 px na oś.
- **FR-002**: Amplituda pozostaje niższa niż w hero (`PARALLAX_MAX_OFFSET_PX` = 48 px)
  i konfigurowalna stałą `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX`.
- **FR-003**: Reużycie `usePointerParallax` i `src/lib/parallax.ts`; bez nowej logiki ruchu.

## Niezmienniki i przypadki brzegowe
- Wzór, kolor, krycie, maska i rozmiar kafla kratki bez zmian.
- Amplituda nie przekracza zapasu warstwy (`--space-32` = 32 px), więc krawędzie się nie odsłaniają.
- Rusza się tylko warstwa dekoracyjna; layout, treść i interakcje sekcji bez zmian.
- `prefers-reduced-motion: reduce`: brak ruchu.
- Hero i sekcja 2 zachowują amplitudę 48 px.
- Urządzenia: desktop (kursor), dotykowe (palec), tilt tam, gdzie przeglądarka udostępnia
  `deviceorientation` bez zgody. Na iOS/iPadOS bez zgody działa tylko dotyk (decyzja z #268:
  bez `requestPermission()` i monitów).

## Scenariusze QA (automatyczne)
1. Kursor w rogu sekcji i poza nią: przesunięcie dokładnie ±24 px, tylko na `.audit-grid-backdrop`.
2. Dotyk i tilt: to samo ograniczenie ±24 px; po `touchend` powrót do zera.
3. Reduced motion: brak zmiennych `--parallax-*`.
4. Hook bez trzeciego parametru nadal daje ±48 px.

## Checklista ręcznego QA (dla człowieka)
- [ ] Sprawdzić, że testowane wdrożenie zawiera #270 i tę zmianę.
- [ ] Desktop, oba motywy: ruch kratki widoczny, ale dyskretny.
- [ ] Android (dotyk i tilt) oraz iOS (dotyk): efekt widoczny, przewijanie płynne.
- [ ] Jeśli efekt nadal jest zbyt słaby: do decyzji w review krycie `--audit-grid-line`
      (zmiana stylu, poza tym zakresem).
