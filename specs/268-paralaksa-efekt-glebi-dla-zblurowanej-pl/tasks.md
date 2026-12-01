# Zadania implementacyjne: Paralaksa plamy światła w `#shift`

- **Branch**: `268-paralaksa-efekt-glebi-dla-zblurowanej-pl`
- **Specyfikacja**: `spec.md` · **Plan**: `plan.md`

## Faza 1: Wspólne helpery (fundament)

- [X] T001 [US3] [C:3] **Wydzielenie helperów paralaksy**: Utwórz `src/lib/parallax.ts` ze stałymi i czystymi funkcjami z `plan.md` §2.1; `PARALLAX_PX_PER_DEG` importuj z `src/lib/heroDotSimulation.ts`.
- [X] T002 [P] [US3] [C:3] **Testy jednostkowe helperów**: W `tests/parallax.test.ts` sprawdź stałe (4,5 px, 180, 800), klamrowanie i zerowy rozmiar w `normalizePointerAxis` oraz `parallaxSmoothingAlpha` dla `dt = 0` i `dt > 0`.
- [X] T003 [P] [US3] [C:4] **Refaktor HeroDotField na wspólne helpery**: W `src/components/HeroDotField.tsx` zastąp lokalne stałe, normalizację i wzór wygładzania importami z `src/lib/parallax.ts`, bez zmiany zachowania, kolejności mnożenia i eksportów.
- [X] T004 [P] [US3] [C:3] **Refaktor useHeroTilt na wspólne helpery**: W `src/hooks/useHeroTilt.ts` użyj `normalizePointerAxis` (zachowaj obecny guard na zerowe wymiary) oraz importuj i re-eksportuj `HERO_TILT_MAX_DEG`; API hooka bez zmian.

## Faza 2: Hook i integracja

- [X] T005 [US1] [US2] [C:6] **Hook paralaksy dla myszy i dotyku**: Utwórz `src/hooks/usePointerParallax.ts` z bramkowaniem (reduced motion, IntersectionObserver, visibilitychange), wejściami mysz/dotyk, pętlą rAF na żądanie i pełnym sprzątaniem wg `plan.md` §2.2.
- [ ] T006 [US2] [C:6] **Obsługa nachylenia urządzenia**: W `src/hooks/usePointerParallax.ts` dodaj `deviceorientation` dla `(pointer: coarse)` z kalibracją, mapowaniem kąta ekranu, priorytetem dotyku i odrzucaniem `null`, bez `requestPermission` (`plan.md` §2.2).
- [ ] T007 [US1] [C:2] **Podpięcie hooka w sekcji 2**: W `src/components/TheShift.tsx` dodaj refy na `section#shift` i `div.shift-grid` oraz wywołaj `usePointerParallax`, bez zmian markupu i treści.
- [ ] T008 [P] [US1] [C:2] **Reguła CSS translate dla plamy**: W `src/styles/sections.css` dodaj po istniejącej regule plamy blok z `plan.md` §2.4; nie edytuj istniejących reguł i tokenów.

## Faza 3: Testy i weryfikacja

- [ ] T009 [US1] [US2] [US3] [C:5] **Testy hooka i integracji**: W `tests/shift-parallax.test.tsx` pokryj: limit ±4,5 px, płynne dojście bez skoku, powrót i usunięcie właściwości, zatrzymanie rAF, dotyk i strażnik 800 ms, tilt (kalibracja, kąt 90°, `null`), reduced motion, wyjście z viewportu, ukrytą kartę, sprzątanie przy odmontowaniu oraz regułę CSS `translate`.
- [ ] T010 [US3] [C:2] **Weryfikacja regresji**: Uruchom `npm ci`, `npm test`, `npm run typecheck`, `npm run build`; potwierdź, że istniejące testy przechodzą bez modyfikacji, a ręcznie (desktop i tablet, 320–1920 px) brak poziomego scrolla i drift plamy działa.

## Zależności

- `T001` przed `T002`–`T005`.
- `T005` → `T006` (ten sam plik) → `T007`.
- `T008` jest niezależne `[P]`.
- `T009` po `T005`–`T008`; `T010` na końcu.
- `[P]`: `T002`, `T003`, `T004` mogą iść równolegle po `T001`.
