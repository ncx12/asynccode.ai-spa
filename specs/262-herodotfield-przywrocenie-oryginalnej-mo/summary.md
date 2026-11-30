Wdrożyłem rozwiązanie dla zadania „HeroDotField: Przywrócenie oryginalnej modulacji koloru, przyciemnienie nizin i smooth touch”:

### Co zostało naprawione i dodane

1. **Neutralnie-centrowana wysokość fali w symulacji** (`src/lib/heroDotSimulation.ts`)

   - Dodano eksportowaną stałą `WAVE_ELEVATION_NEUTRAL = 0.5` oraz funkcję `clamp01` i przestawiono obliczanie `waveElevation` na semantykę neutralnie-centrowaną (`clamp01(0.5 + 0.5 * sin * ampScale * (ampLocal / A))`).

   - Dla zerowej lub ujemnej amplitudy fali (`A <= 0`) oraz w ścieżce bez fali (`mode: 'jitter'`) tablica `waveElevation` przyjmuje wartość neutralną `0.5` w `applyWave`, `applyInteractiveWave`, `transferDotFieldState` i `createDotField`, dzięki czemu żadna kropka nie jest przyciemniana przy wyłączonej fali.

2. **Przywrócenie oryginalnego koloru i przyciemnienie nizin w palecie LUT** (`src/components/HeroDotField.tsx`, `src/styles/tokens.css`)

   - Usunięto tokeny `--hero-dot-field-crest-color` i `--hero-dot-field-crest-alpha` oraz interpolację RGB/alpha na grzbietach fali, przywracając jednolity kolor bazowy `--hero-dot-field-color` i krycie `--hero-dot-field-alpha` dla wszystkich kropek poza pasmem nizin (`t >= HERO_DOT_TROUGH_BAND_END = 0.3`) i poza aktywnymi pulsami.

   - Dodano token `--hero-dot-field-trough-alpha` (`0.08` w motywie ciemnym `:root`, `0.36` w motywie jasnym `:root[data-theme='light']`) z bezpiecznym fallbackiem opartym na luminancji koloru bazowego (`alpha * 0.4` dla jasnych kropek, `min(1, alpha * 1.4)` dla ciemnych kropek) oraz płynną interpolację `smoothstep` wyłącznie kanału alpha w paśmie nizin (`t < 0.3`).

3. **Wygładzenie reakcji na dotyk i kursor — smooth touch/cursor** (`src/lib/heroPointerFollower.ts`, `src/lib/heroDotSimulation.ts`)

   - Zaktualizowano `POINTER_FOLLOWER_DEFAULTS` w `src/lib/heroPointerFollower.ts` na łagodniejsze, krytycznie tłumione parametry (`smoothTimeMouseMs: 170`, `smoothTimeTouchMs: 240`, `engageTauMs: 420`, `releaseTauMs: 1100`, `maxEngagement: 0.7`, `steerGain: 0.55`, `steerRefSpeedPxPerSec: 1200`, `steerTauMs: 950`), zapewniając miękkie wejście, wyczuwalne opóźnienie bez overshootu i spokojne wygaszanie po puszczeniu kursora/palca.

   - Zaktualizowano `WAVE_INTERACTION_DEFAULTS` w `src/lib/heroDotSimulation.ts` na szerszą i subtelniejszą deformację soczewki (`lensRadiusPx: 180`, `pullPx: 3.5`, `amplitudeSwell: 0.12`, `maxPhaseSlewRadPerSec: 3`, `softeningPx: 20`).

4. **Testy jednostkowe, snapshoty LUT i odpowiedzi skokowej followera** (`tests/hero-dot-field.test.tsx`, `tests/hero-dot-simulation.test.ts`, `tests/hero-pointer-follower.test.ts`)

   - Zaktualizowano testy symulacji i komponentu, zastępując zahardkodowane literały odwołaniami do `POINTER_FOLLOWER_DEFAULTS` oraz `WAVE_INTERACTION_DEFAULTS`, a także dodano inline snapshoty 24 kubełków palety LUT dla motywu ciemnego i jasnego (QA 1–4).

   - Dodano test odpowiedzi skokowej `stepPointerFollower` (skok 200 px, krok `1/60 s`) z inline snapshotem pozycji `focus` w punktach `50/100/200/400 ms` dla `mouse` i `touch`, weryfikacją braku overshootu, sprawdzeniem `engagement(220ms) < 0.5 * maxEngagement` oraz wygaszaniem po `releasePointer` (≥ 1 s do spadku poniżej 5% `maxEngagement`, QA 5).
