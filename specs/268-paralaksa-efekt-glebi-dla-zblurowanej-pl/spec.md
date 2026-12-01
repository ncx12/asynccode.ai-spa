# Specyfikacja funkcjonalna: Paralaksa zblurowanej plamy światła w sekcji 2 (`#shift`)

- **Branch**: `268-paralaksa-efekt-glebi-dla-zblurowanej-pl`
- **Status**: Gotowa do implementacji
- **Zakres**: `src/lib/parallax.ts` (nowy), `src/hooks/usePointerParallax.ts` (nowy), `src/hooks/useHeroTilt.ts`, `src/components/HeroDotField.tsx`, `src/components/TheShift.tsx`, `src/styles/sections.css`, `tests/`

## 1. Cel

Rozmyta plama światła pod kartami sekcji 2 (pseudo-element `.section-shift .shift-grid::before`, wprowadzony w FR #264) ma dawać efekt głębi: płynnie przesuwać się za kursorem (desktop), palcem (touch) lub nachyleniem urządzenia (tilt). Żaden inny element sekcji się nie porusza, a wygląd plamy pozostaje bez zmian.

## 2. Rozstrzygnięcia interpretacyjne

1. **Siła efektu jak w `HeroDotField`**: maksymalne przesunięcie `HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG` = **±4,5 px na oś**, kierunek zgodny z kursorem, wygładzanie wykładnicze 180 ms, strażnik emulowanych zdarzeń myszy po dotyku 800 ms.
2. **Touch i tilt**: `HeroDotField` obsługuje tylko dotyk, nie czyta żyroskopu. Dlatego dotyk działa na wszystkich urządzeniach dotykowych (parytet z Hero), a `deviceorientation` jest progresywnym ulepszeniem tam, gdzie przeglądarka dostarcza zdarzenia bez pytania o zgodę.
3. **Bez monitów o uprawnienia**: aplikacja nie wywołuje `DeviceOrientationEvent.requestPermission()`. Na iOS/iPadOS bez przyznanej zgody efekt działa wyłącznie przez dotyk. Monit systemowy dla dekoracji wymagałby dodatkowego UI i gestu użytkownika, czego zgłoszenie nie obejmuje.
4. **Reużycie `useHeroTilt`**: hooka nie da się użyć bezpośrednio (zapisuje stopnie rotacji, działa tylko na desktopie ≥ 1024 px, bez dotyku, wygładzanie przez CSS `transition`). Wspólna matematyka zostaje wydzielona do `src/lib/parallax.ts`.
5. **Widoczność efektu**: ±4,5 px na plamie z `blur(64px)`, która sama dryfuje (`shiftGlowDrift`), będzie bardzo subtelne. Zgodnie ze zgłoszeniem jest to wartość domyślna; skalę reguluje jedna stała `PARALLAX_MAX_OFFSET_PX`.

## 3. Historyjki użytkownika i kryteria akceptacji

### US1 — Paralaksa za kursorem (P1)

1. **Given** `#shift` w viewportcie i brak preferencji redukcji ruchu, **When** kursor porusza się nad sekcją, **Then** plama płynnie przesuwa się w stronę kursora, maksymalnie o 4,5 px na oś.
2. **Given** przesunięta plama, **When** kursor opuszcza sekcję, **Then** plama płynnie wraca do pozycji bazowej, a właściwości `--parallax-x/y` są usuwane.
3. **Given** ruch kursora, **Then** animacja `shiftGlowDrift` działa nadal, a karty, nagłówek i pas kropek `.section-shift::before` pozostają nieruchome.

### US2 — Paralaksa na dotyku i przy nachyleniu (P1)

1. **Given** urządzenie dotykowe (dowolna szerokość), **When** palec dotyka lub przesuwa się po sekcji, **Then** plama reaguje jak na kursor, bez blokowania przewijania (listenery `passive`).
2. **Given** `(pointer: coarse)` i dostępne zdarzenia `deviceorientation`, **When** użytkownik nachyla urządzenie, **Then** plama przesuwa się względem pozycji z pierwszego odczytu; wychylenie ±15° odpowiada pełnemu przesunięciu.
3. **Given** orientacja pozioma, **Then** osie nachylenia są mapowane zgodnie z kątem ekranu; zmiana kąta kalibruje punkt bazowy od nowa.
4. **Given** aktywny dotyk, **Then** ma on pierwszeństwo przed nachyleniem.
5. **Given** brak żyroskopu, zgody lub wartości `null` w zdarzeniu, **Then** nie ma błędów ani monitów, a dotyk działa.

### US3 — Wydajność, dostępność i brak regresji (P2)

1. **Given** `prefers-reduced-motion: reduce` (także włączone w locie), **Then** brak listenerów ruchu i brak przesunięcia.
2. **Given** `#shift` poza viewportem lub ukryta karta przeglądarki, **Then** brak listenerów ruchu (poza viewportem) i brak zaplanowanych klatek rAF.
3. **Given** plama dogoniła cel, **Then** pętla rAF się zatrzymuje (zero pracy w bezczynności).
4. **Given** szerokości 320–1920 px, **Then** brak poziomego scrolla i zmian układu.
5. **Given** Hero, **Then** zachowanie `HeroDotField` i `useHeroTilt` jest identyczne jak przed refaktorem.

## 4. Wymagania

- **FR-001**: Czyste, bezalokacyjne helpery paralaksy w `src/lib/parallax.ts`, używane przez `HeroDotField`, `useHeroTilt` i nowy hook.
- **FR-002**: Hook `usePointerParallax(areaRef, targetRef)` zapisuje na elemencie docelowym `--parallax-x` i `--parallax-y` (px), bez `setState`.
- **FR-003**: Przesunięcie plamy realizuje wyłącznie właściwość CSS `translate`. Nie wolno użyć `transform`, bo nadpisuje go animacja `shiftGlowDrift`.
- **FR-004**: Istniejąca reguła plamy (gradienty, `blur`, `inset`, `border-radius`, `opacity`, animacja) i tokeny `--shift-glow-*` pozostają bez zmian.
- **FR-005**: Brak nowych zależności, `will-change`, `perspective` i `background-attachment`.
- **FR-006**: Brak `matchMedia` lub `IntersectionObserver` oznacza statyczną plamę bez błędów.

## 5. Przypadki brzegowe

- Zdegenerowane wymiary sekcji (0 px) lub niefinitywne współrzędne: cel = 0 lub zdarzenie pominięte.
- Przewijanie bez ruchu wskaźnika: pozycja przeliczy się przy następnym zdarzeniu (akceptowane przy skali 4,5 px).
- StrictMode / odmontowanie: pełne sprzątanie listenerów, observera, rAF i właściwości CSS.
- Przeglądarka bez obsługi właściwości `translate`: statyczna plama (akceptowalna degradacja).

## 6. Poza zakresem

Zmiany wyglądu plamy, paralaksa innych elementów, UI zgody na czujniki ruchu, biblioteki animacji.

## 7. Kryteria sukcesu

- **SC-001**: Przesunięcie nigdy nie przekracza 4,5 px na oś.
- **SC-002**: 0 klatek rAF hooka po ustabilizowaniu i poza viewportem.
- **SC-003**: `npm test`, `npm run typecheck`, `npm run build` przechodzą; istniejące testy bez osłabiania asercji.
- **SC-004**: Ręczna weryfikacja na desktopie i tablecie: płynność, brak poziomego scrolla, drift plamy działa.
