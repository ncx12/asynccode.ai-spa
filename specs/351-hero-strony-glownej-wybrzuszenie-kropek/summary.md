Wdrożyłem rozwiązanie dla zadania „Hero strony głównej: wybrzuszenie kropek pod kursorem jak na loginie SFaaS”:

### Co zostało naprawione i dodane

1. **Lokalna deformacja wybrzuszenia pola kropek** (`src/lib/heroDotBulge.ts`, `src/lib/heroDotSimulation.ts`)

   - Zaimplementowałem moduł `src/lib/heroDotBulge.ts` z funkcją `applyLocalDotBulge` i parametrami startowymi `LOCAL_DOT_BULGE_DEFAULTS` (`lensRadiusPx: 180`, `pullPx: 3.5`, `amplitudeSwell: 0.12`), nakładającą przestrzennie wygaszane wybrzuszenie (radialne wypchnięcie + lokalne podbicie elewacji w zakresie `[0, 1]`) wyłącznie w obrębie promienia, bez alokacji na klatkę.
   - Rozszerzyłem `stepDots` w `src/lib/heroDotSimulation.ts` o opcjonalny tryb `interactionMode: DotInteractionMode = 'wave'`, zachowując w 100% dotychczasowy domyślny wariant fali; w trybie `'bulge'` każda klatka startuje od bazowej fali płaskiej (`applyWave`) i deleguje deformację do `applyLocalDotBulge`, dzięki czemu przesunięcia nie kumulują się, a kropki poza promieniem pozostają nietknięte.

2. **Integracja z tłem hero i zachowanie preferencji ruchu** (`src/components/HeroDotField.tsx`, `src/components/Hero.tsx`)

   - Dodałem opcjonalny props `mouseInteractionMode` w `src/components/HeroDotField.tsx` (domyślnie `'wave'`) i włączyłem `mouseInteractionMode="bulge"` w `src/components/Hero.tsx` przy zachowaniu `enableParallax={false}` (zerowy globalny offset i brak pochylania tła).
   - Wykorzystałem wygładzony środek i siłę z `src/lib/heroPointerFollower.ts` (utrzymanie wybrzuszenia podczas postoju kursora oraz wygaszanie po opuszczeniu sekcji w tym samym trybie wejścia), zachowując dotychczasową ścieżkę dotyku oraz natychmiastowe przełączanie tła na statyczne przy `prefers-reduced-motion: reduce`.

3. **Pokrycie testami regresyjnymi i weryfikacja** (`tests/hero-dot-simulation.test.ts`, `tests/hero-dot-field.test.tsx`)

   - Dodałem testy jednostkowe w `tests/hero-dot-simulation.test.ts` weryfikujące ścisłą lokalność wybrzuszenia względem pola kontrolnego, brak kumulacji przesunięć, powrót do zwykłej fali po wygaszeniu oraz zachowanie domyślnego trybu `stepDots`.
   - Dodałem testy integracyjne ścieżki `Hero` w `tests/hero-dot-field.test.tsx` (z atrapami canvas i rAF) potwierdzające podążanie wybrzuszenia za kursorem, utrzymanie efektu podczas 2-sekundowego postoju bez nowych zdarzeń, płynne wygaszenie po `mouseleave`, zerowy globalny offset tła oraz wyłączenie animacji po dynamicznym włączeniu `prefers-reduced-motion`.
   - Zweryfikowałem całość bramkami `npm run typecheck`, `npm test` (18 plików / 286 testów przeszło) oraz `npm run build`.
