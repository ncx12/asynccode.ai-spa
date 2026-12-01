# Plan (delta)

## Zmiana produkcyjna
- `src/lib/parallax.ts`: `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX` przed `16`, po `24`.

## Bez zmian (reużycie)
- `src/components/USP.tsx`: już przekazuje stałą do `usePointerParallax`.
- `src/hooks/usePointerParallax.ts`: obsługuje parametr `maxOffsetPx` dla kursora, dotyku i tiltu.
- `src/styles/sections.css`: `.audit-grid-backdrop` ma `translate3d(...)` i zapas 32 px ≥ 24 px.

## Testy (aktualizacja asercji 16 → 24 tylko dla amplitudy kratki)
- `tests/audit-pipeline.test.tsx`: blok „Section 3 (#capabilities) grid backdrop parallax”
  (wartość stałej, pierwsza klatka z wygładzaniem, mysz, dotyk, tilt, nazwy i komentarze z „16”).
- `tests/shift-parallax.test.tsx`: test domyślnej i własnej amplitudy (wartość stałej,
  oczekiwane `{ x: 24, y: -24 }` dla `CustomOffsetHarness`).
- Liczby `16` oznaczające czas klatki w ms (`flushUntilSettled(..., 16, ...)`, `1000 / 60`) zostają.

## Ryzyka
- Jedyny konsument stałej w `src/` to `USP`; sekcja 2 i hero nie są dotknięte.
- Weryfikacja: `npm test`, `npm run typecheck`, `npm run build`.
