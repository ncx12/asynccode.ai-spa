# Plan · 351 · Wybrzuszenie kropek w tle hero

## Kontrakt przed → po

- `Hero` w `src/components/Hero.tsx` już przekazuje `enableParallax={false}`. `HeroDotField.tick` nadal zasila `stepDots` wskaźnikiem i uruchamia sterowanie fazą fali. Po zmianie mysz w hero zasila lokalne wybrzuszenie nakładane na zwykłą falę. Wspólny offset renderowania pozostaje zerowy. Dotyk zachowuje dotychczasową ścieżkę interakcji.
- Aktywność zależy od obecności myszy w sekcji. Wygładzona pozycja i siła z `src/lib/heroPointerFollower.ts` utrzymują efekt podczas postoju oraz wygaszają go po wyjściu w miejscu ostatniego śledzenia. Przy wygaszeniu przebieg fali odpowiada polu bez kursora.
- Zachowaj istniejący mechanizm reduced motion w `HeroDotField` i statyczny fallback w `src/styles/sections.css`, a także cykl życia canvas, reakcję na resize i zachowanie przycisków.

## Pliki i decyzje

- `src/components/Hero.tsx` (71 linii) wybiera lokalny wariant dla myszy. `src/components/HeroDotField.tsx` (878 linii) przekazuje wariant do istniejącego `stepDots` w `tick` i zachowuje domyślne zachowanie komponentu bez tego ustawienia. Do wygaszenia zachowuje rodzaj ostatniego wejścia.
- `src/lib/heroDotSimulation.ts` (941 linii) deleguje z `stepDots` po obliczeniu zwykłej fali do `src/lib/heroDotBulge.ts`. Nowy moduł ma wąski kontrakt obejmujący bazowe współrzędne, wynikowe przesunięcia i elewacje oraz wygładzony środek i siłę. Nakłada przestrzennie wygaszaną deformację w obrębie promienia, bez alokacji na klatkę i z wartościami elewacji w zakresie renderera. Każda klatka startuje od wyniku zwykłej fali, więc przesunięcia się nie kumulują.
- Dla FR-001–FR-003 użyj istniejących `createPointerFollower`, `setPointerTarget`, `releasePointer`, `stepPointerFollower`, rAF, renderera canvas i obsługi `matchMedia`. Wydzielenie samej deformacji ogranicza wzrost dwóch dużych plików. Nowa zależność jest zbędna.
- Wartości startowe z repozytorium to `lensRadiusPx=180`, `pullPx=3.5`, `amplitudeSwell=0.12` oraz `releaseTauMs=1100` (stała czasowa). Traktuj je jako punkt startowy, nie jako zmierzone parametry logowania. Korektę parametrów wariantu hero oprzyj na bezpośrednim porównaniu w `visual_ui_review` według FR-005. Bieżący ekran logowania nie jest częścią tego worktree.

## Weryfikacja regresji

- `tests/hero-dot-simulation.test.ts` porównuje identyczne pola z wyrównanym czasem symulacji i tym samym ziarnem. Sprawdza deformację w promieniu i równoważność poza nim, powrót do zwykłej fali oraz zgodność dotychczasowego wywołania `stepDots`.
- `tests/hero-dot-field.test.tsx` używa istniejących atrap czasu i canvas. Sprawdza na ścieżce `Hero` ruch, postój bez kolejnych zdarzeń, wyjazd, reset przy reduced motion i zerowy globalny offset. Zachowuje pokrycie dotyku, resize i domyślnego wariantu.
- Bramki CLI to `npm run typecheck`, `npm test` i `npm run build`. Porównanie z logowaniem stanowi scenariusz odbioru wizualnego opisany w `spec.md`.
