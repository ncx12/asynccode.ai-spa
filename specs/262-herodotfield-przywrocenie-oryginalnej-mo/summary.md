Wdrożyłem rozwiązanie dla zadania „HeroDotField: Przywrócenie oryginalnej modulacji koloru, przyciemnienie nizin i smooth touch”:

### Co zostało naprawione i dodane

1. **Neutralnie-centrowana wysokość fali w symulacji** (`src/lib/heroDotSimulation.ts`)

   - Dodano eksportowaną stałą `WAVE_ELEVATION_NEUTRAL = 0.5` oraz funkcję `clamp01` i przestawiono obliczanie `waveElevation` na semantykę neutralnie-centrowaną (`clamp01(0.5 + 0.5 * sin * ampScale * (ampLocal / A))`).

   - Dla zerowej lub ujemnej amplitudy fali (`A <= 0`) oraz w ścieżce bez fali (`mode: 'jitter'`) tablica `waveElevation` przyjmuje wartość neutralną `0.5` w `applyWave`, `applyInteractiveWave`, `transferDotFieldState` i `createDotField`, dzięki czemu żadna kropka nie jest przyciemniana przy wyłączonej fali.

2. **Przywrócenie oryginalnego koloru i przyciemnienie nizin w palecie LUT** (`src/components/HeroDotField.tsx`, `src/styles/tokens.css`)

   - Usunięto tokeny `--hero-dot-field-crest-color` i `--hero-dot-field-crest-alpha` oraz interpolację RGB/alpha na grzbietach fali, przywracając jednolity kolor bazowy `--hero-dot-field-color` i krycie `--hero-dot-field-alpha` dla wszystkich kropek poza pasmem nizin (`t >= HERO_DOT_TROUGH_BAND_END = 0.3`) i poza aktywnymi pulsami.

   - Dodano token `--hero-dot-field-trough-alpha` (`0.08` w motywie ciemnym `:root`, `0.36` w motywie jasnym `:root[data-theme='light']`) z bezpiecznym fallbackiem opartym na luminancji koloru bazowego (`alpha * 0.4` dla jasnych kropek, `min(1, alpha * 1.4)` dla ciemnych kropek) oraz płynną interpolację `smoothstep` wyłącznie kanału alpha w paśmie nizin (`t < 0.3`).

3. **Testy jednostkowe i snapshoty palety 24 kubełków** (`tests/hero-dot-field.test.tsx`, `tests/hero-dot-simulation.test.ts`)

   - Zaktualizowano testy symulacji `waveElevation` pod kątem semantyki neutralnie-centrowanej, symetrycznego skalowania amplitudy wokół `0.5`, zachowania ciągłości w `transferDotFieldState` oraz neutralności przy `amplitudePx = 0` (QA 4).

   - Usunięto nieaktualne asercje `crest` i dodano inline snapshoty 24 kubełków palety LUT dla motywu ciemnego i jasnego (QA 1–2), weryfikację braku interpolowanego `rgb(...)` i braku `--hero-dot-field-crest-` w `src/styles/tokens.css` (QA 3), testy monotoniczności alpha w paśmie nizin, neutralności przy amplitudzie `0` oraz niezmienionego zachowania pulsów (INV-4).
