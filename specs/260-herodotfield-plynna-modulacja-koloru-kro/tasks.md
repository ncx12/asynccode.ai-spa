# Zadania implementacyjne: HeroDotField — płynna modulacja koloru kropek wg wysokości fałdy + ciemniejsze kropki w jasnym motywie

- **Branch**: `260-herodotfield-plynna-modulacja-koloru-kro`
- **Specyfikacja**: `specs/260-herodotfield-plynna-modulacja-koloru-kro/spec.md`
- **Plan**: `specs/260-herodotfield-plynna-modulacja-koloru-kro/plan.md`

---

## Faza 1: Warstwa symulacji i tokenów motywów (równoległa, SRP)

- [X] T001 [P] [US1] [C:5] **Wyliczanie znormalizowanej wysokości fałdy w symulacji pola kropek**: W pliku `src/lib/heroDotSimulation.ts` rozszerz interfejs `DotField` o pole `waveElevation: Float32Array` alokowane o rozmiarze `count` w `createDotField()` zarówno w trybie `'grid'`, jak i `'jitter'` (w `'jitter'` wypełnione zerami, bez dodatkowych wywołań `rng`). W prywatnej funkcji `applyWave(field)` wyliczaj bez dodatkowych wywołań `Math.sin` wartość `waveElevation[index] = clamp(0.5 * (1 + sinVal) * Math.min(1, waveAmplitude / DEFAULT_WAVE.amplitudePx), 0, 1)` (lub `0` gdy `waveAmplitude <= 0`). W `applyInteractiveWave()` wykorzystaj istniejące `sinVal = Math.sin(nextPhase)` oraz `ampLocal` do zapisu `waveElevation[i] = clamp(0.5 * (1 + sinVal) * ampScale * (ampLocal / waveAmplitude), 0, 1)` (z zachowaniem pełnej ciągłości na granicy `m = 0` / `phaseSettled`), a w `transferDotFieldState()` uzupełnij `nextField.waveElevation[i]` dla ścieżki nieosiadłej fazy, zapewniając zero alokacji w gorącej pętli.

- [X] T002 [P] [US2] [C:2] **Tokeny kolorystyczne modulacji fali i przyciemnienie kropek w motywie jasnym**: W pliku `src/styles/tokens.css` w selektorze `:root` (motyw `dark`) pozostaw bez zmian bazowe tokeny `--hero-dot-field-color: #ffffff;` oraz `--hero-dot-field-alpha: 0.2;` i dodaj tokeny grzbietu `--hero-dot-field-crest-color: #ffffff;` oraz `--hero-dot-field-crest-alpha: 0.46;`. W selektorze `:root[data-theme='light']` zwiększ kontrast bazowych kropek aktualizując `--hero-dot-field-alpha` z `0.14` na `0.26` (przy zachowaniu `--hero-dot-field-color: #000`), dodaj `--hero-dot-field-crest-color: #71717a;` i `--hero-dot-field-crest-alpha: 0.16;` oraz zaktualizuj statyczny wzór fallbacku `--hero-dots` w `:root[data-theme='light']` z `fill-opacity='0.12'` na `fill-opacity='0.2'` (używając wyłącznie kolorów obecnych w `tokensHexPalette`, bez ingerencji w inne sekcje i komponenty UI).

---

## Faza 2: Renderowanie Canvas 2D i weryfikacja regresji

- [X] T003 [US1] [C:6] **Kubełkowe renderowanie wsadowe z płynną modulacją koloru w HeroDotField**: W pliku `src/components/HeroDotField.tsx` wyeksportuj stałą `HERO_DOT_ELEVATION_BUCKETS = 24`, zaimportuj `MAX_DOTS` z `src/lib/heroDotSimulation.ts` i dodaj czystą funkcję parsującą kolory CSS (`#rgb`, `#rrggbb`, `rgb()`/`rgba()`) do składowych RGB. Rozszerz `readCssTokens()` o odczyt `--hero-dot-field-crest-color` i `--hero-dot-field-crest-alpha` wraz z bezpiecznym fallbackiem opartym na luminancji bazowego koloru (dla środowisk bez arkusza CSS, np. JSDOM), a w `syncTokens()` prekomputuj `24`-elementowe tablice LUT `paletteColors` i `paletteAlphas` (z zachowaniem dokładnego `tokens.color` i `tokens.alpha` w kubełku `0` oraz zachowaniem łańcucha `tokens.color`, gdy składowe RGB bazy i grzbietu są równe). Przebuduj `draw()` tak, aby przy użyciu prealokowanych tablic `bucketHead = new Int32Array(HERO_DOT_ELEVATION_BUCKETS)` i `bucketNext = new Int32Array(MAX_DOTS)` grupował niepulsujące kropki wg `field.waveElevation[i]` i rysował co najwyżej `24` wsadowe ścieżki `beginPath() → arc()… → fill()` na klatkę przy zerowych alokacjach w `tick()` i `draw()`.

- [ ] T004 [US1] [C:4] **Testy jednostkowe, integracyjne i regresyjne modulacji koloru oraz motywu jasnego**: W pliku `tests/hero-dot-simulation.test.ts` dodaj testy jednostkowe weryfikujące `field.waveElevation` (wartości `0` w dolinie, `0.5` w punkcie zerowym i `1` na grzbiecie fali płaskiej, `0` dla `amplitudePx: 0` i trybu `'jitter'`, płynność anti-jerk i wzmocnienie soczewki w fali interaktywnej oraz ciągłość w `transferDotFieldState`). W pliku `tests/hero-dot-field.test.tsx` zaktualizuj pomocnika ekstrakcji współrzędnych `readArcCoords` (odtwarzając kanoniczny porządek siatki `row * columns + col` z monotoniczności kolumn `x` i wierszy `y`), dostosuj asercje liczby wywołań `ctx.fill` (`1..HERO_DOT_ELEVATION_BUCKETS` na klatkę oraz `ctx.clearRect` w teście limitera 60/120 FPS), zaktualizuj test `MutationObserver` dla `data-theme="light"` (`0.26`) i dodaj testy potwierdzające proporcjonalne rozjaśnianie grzbietów w motywach `dark` i `light` oraz brak zmian bazy motywu `dark`, a następnie zweryfikuj cały projekt przez `npm test`, `npm run typecheck` i `npm run build`.

---

## Zależności i kolejność wykonania

- Zadania `T001` (`src/lib/heroDotSimulation.ts`) oraz `T002` (`src/styles/tokens.css`) operują na rozłącznych warstwach i mogą być realizowane równolegle (`[P]`).
- Zadanie `T003` (`src/components/HeroDotField.tsx`) zależy od `T001` (pole `field.waveElevation`) i konsumuje tokeny z `T002`.
- Zadanie `T004` (`tests/hero-dot-simulation.test.ts`, `tests/hero-dot-field.test.tsx`) weryfikuje całość po ukończeniu `T001`–`T003`.
