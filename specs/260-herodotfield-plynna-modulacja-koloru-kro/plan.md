# Plan implementacji technicznej: HeroDotField — płynna modulacja koloru kropek wg wysokości fałdy + ciemniejsze kropki w jasnym motywie

- **Branch**: `260-herodotfield-plynna-modulacja-koloru-kro`
- **Specyfikacja**: `specs/260-herodotfield-plynna-modulacja-koloru-kro/spec.md`
- **Data**: 2026-11-30

---

## 1. Kontekst techniczny

- **Stos technologiczny**: TypeScript 5.x (strict), React 18, Vite, czysty CSS oparty na tokenach Custom Properties (`src/styles/tokens.css`, `src/styles/sections.css`), renderowanie 2D na elemencie `<canvas class="hero-dot-field">`.
- **Testy i weryfikacja**: Vitest + JSDOM (`npm test`), `tsc --noEmit` (`npm run typecheck`), `vite build` (`npm run build`).
- **Ograniczenia wydajnościowe**: Do `MAX_DOTS = 4000` kropek przy `CAP_FPS = 60` i `MAX_DPR = 2`; ścisły wymóg **zero alokacji pamięci (0 B)** wewnątrz `tick()`, `draw()`, `stepDots()` oraz `applyInteractiveWave()`, a także `≤ 1 Math.sin` i `≤ 1 Math.sqrt` na kropkę na klatkę.

---

## 2. Zgodność z Konstytucją Architekta (Constitution Check)

1. **Code-Graph-First Discovery**: Zidentyfikowano centralny hub symulacji `src/lib/heroDotSimulation.ts` (`importedByCount: 6`), komponent renderujący `src/components/HeroDotField.tsx` (`importedByCount: 3`), arkusz tokenów `src/styles/tokens.css` oraz powiązane zestawy testów regresyjnych bez przeszukiwania niepowiązanych sekcji UI.
2. **Reuse-First & Zero Duplication (DRY)**:
   - Zamiast tworzyć osobny moduł kalkulacji fali w warstwie UI, rozszerzamy kanoniczny `src/lib/heroDotSimulation.ts`, wykorzystując już wyliczane w tej samej pętli wartości `Math.sin(...)` oraz `ampLocal`.
   - Zamiast duplikować obsługę motywów lub nasłuchiwać `localStorage`, reużywamy istniejący mechanizm `readCssTokens()` + `syncTokens()` + `MutationObserver` na `document.documentElement[data-theme]` w `src/components/HeroDotField.tsx`.
3. **SOLID & SRP**:
   - `src/lib/heroDotSimulation.ts`: czysta matematyka pola kropek i wyznaczanie znormalizowanej wysokości fałdy `waveElevation` (zero zależności od DOM/CSS/kolorów).
   - `src/styles/tokens.css`: deklaratywne tokeny kolorystyczne obu motywów (`dark` i `light`).
   - `src/components/HeroDotField.tsx`: parsowanie tokenów CSS do prekomputowanej tablicy LUT oraz wsadowe rysowanie kubełkowe na Canvas 2D.
4. **Blast Radius & Regression Awareness**: Uwzględniono wszystkich 6 konsumentów `src/lib/heroDotSimulation.ts`, strażnika palety hex w `tests/landing-page-ui.test.tsx`, test paralaksy w `tests/hero-parallax-tilt.test.tsx` oraz założenia jednoprzebiegowego `ctx.fill` i kolejności `ctx.arc` w `tests/hero-dot-field.test.tsx`.

---

## 3. Mapa modułów z Code Graphu (Reuse / Extend / Untouched)

| Moduł z Code Graphu | Powiązania | Decyzja architektoniczna |
|---|---|---|
| `src/lib/heroDotSimulation.ts` | Używany przez: 6 | **ROZSZERZYĆ (addytywnie)**: dodać pole `waveElevation: Float32Array` do `DotField`; wyliczać w `applyWave()`, `applyInteractiveWave()` i `transferDotFieldState()` z użyciem już istniejących wywołań `Math.sin`; eksportować istniejące `MAX_DOTS` do prealokacji kubełków w komponencie. |
| `src/styles/tokens.css` | Importowany w `src/main.tsx` | **ROZSZERZYĆ**: dodać `--hero-dot-field-crest-color` i `--hero-dot-field-crest-alpha` w `:root` (bez zmiany bazowych `#ffffff` / `0.2`); w `:root[data-theme='light']` przyciemnić bazę (`--hero-dot-field-alpha: 0.26`), dodać tokeny grzbietu (`#71717a`, `0.16`) oraz zaktualizować `fill-opacity` w `--hero-dots` (`0.2`). |
| `src/components/HeroDotField.tsx` | Używany przez: 3 (`Hero.tsx`, 2 pliki testów) | **ROZSZERZYĆ**: dodać `export const HERO_DOT_ELEVATION_BUCKETS = 24`, parser kolorów `#rgb`/`#rrggbb`/`rgb()`, odczyt tokenów grzbietu z fallbackiem w `readCssTokens()`, budowę tablicy LUT w `syncTokens()` oraz bezalokacyjne rysowanie kubełkowe w `draw()`. |
| `src/lib/heroPointerFollower.ts` | Używany przez: 3 | **BEZ ZMIAN** (reużyty w całości). |
| `src/hooks/useHeroTilt.ts` | Używany przez: 4 | **BEZ ZMIAN** (reużyty `HERO_TILT_MAX_DEG`). |
| `src/components/Hero.tsx`, `src/components/ThemeToggle.tsx`, `src/styles/sections.css` | Warstwa UI sekcji i motywu | **BEZ ZMIAN** (izolacja zmian wyłącznie do kropek Hero). |
| `tests/hero-dot-simulation.test.ts` | Testy symulacji | **ROZSZERZYĆ**: nowe testy jednostkowe dla `field.waveElevation` (fala płaska, interaktywna, `amplitudePx: 0`, `jitter`, `transferDotFieldState`). |
| `tests/hero-dot-field.test.tsx` | Testy integracyjne Canvas + CSS | **ZAKTUALIZOWAĆ I ROZSZERZYĆ**: adaptacja helpera `readArcCoords` i liczników wieloprzebiegowego `ctx.fill`, aktualizacja mocka motywu `light` (`0.26`) oraz nowe testy modulacji jasności grzbietów w `dark`/`light`. |
| `tests/hero-parallax-tilt.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/hero-pointer-follower.test.ts`, `tests/project-setup.test.ts` | Pozostałe testy regresyjne | **BEZ ZMIAN** (zweryfikowana pełna kompatybilność wsteczna). |

---

## 4. Szczegółowy projekt techniczny

### 4.1 Warstwa symulacji (`src/lib/heroDotSimulation.ts`)

1. **Rozszerzenie interfejsu `DotField`**:
   ```ts
   export interface DotField {
     // ...istniejące pola bez zmian...
     waveElevation: Float32Array; // długość = count (zarówno w 'grid', jak i 'jitter')
   }
   ```
   Alokacja `new Float32Array(count)` zarówno w gałęzi `'grid'`, jak i `'jitter'` (w `'jitter'` domyślnie wypełnione zerami, bez dodatkowych wywołań `rng()`).

2. **Obliczanie wysokości w `applyWave(field)` (ścieżka fali płaskiej)**:
   - Jeżeli `waveAmplitude <= 0`: `offsetX.fill(0)`, `offsetY.fill(0)`, `waveElevation.fill(0)` i powrót.
   - Dla `waveAmplitude > 0`:
     `ampScale = Math.min(1, waveAmplitude / DEFAULT_WAVE.amplitudePx)` (dla domyślnego `8 px` równe `1`).
     W istniejącej pętli po kropkach wykorzystujemy obliczany już `sinVal = Math.sin(spatialPhase[index] + wavePhase)`:
     ```ts
     const sinVal = Math.sin(spatialPhase[index] + wavePhase);
     const elev = 0.5 * (1 + sinVal) * ampScale;
     waveElevation[index] = elev <= 0 ? 0 : elev >= 1 ? 1 : elev;
     ```
     Brak dodatkowych wywołań `Math.sin`.

3. **Obliczanie wysokości w `applyInteractiveWave(...)` (ścieżka interaktywna)**:
   - Przed pętlą: `const ampScale = A > 0 ? Math.min(1, A / DEFAULT_WAVE.amplitudePx) : 0;` oraz `const invBaseAmp = A > 0 ? 1 / A : 0;`.
   - W pętli po kropkach wykorzystujemy wyliczane już `nextPhase` (ograniczone przez `maxStep = (omega + slew) * dt`) oraz `ampLocal`:
     ```ts
     const sinVal = Math.sin(nextPhase);
     const s = ampLocal * sinVal;
     if (A > 0) {
       const rawElev = 0.5 * (1 + sinVal) * ampScale * (ampLocal * invBaseAmp);
       waveElevation[i] = rawElev <= 0 ? 0 : rawElev >= 1 ? 1 : rawElev;
     } else {
       waveElevation[i] = 0;
     }
     ```
   - **Ciągłość na granicy spoczynku (`m = 0`)**: gdy wskaźnik wygaśnie (`m = 0`), `ampLocal === A`, więc `ampLocal * invBaseAmp === 1`, a wzór redukuje się dokładnie do `0.5 * (1 + sinVal) * ampScale` — identycznie z `applyWave()`. Przełączenie `phaseSettled: false → true` nie powoduje żadnego przeskoku koloru.

4. **Przenoszenie stanu przy resize / zmianie DPR w `transferDotFieldState(...)`**:
   - Gdy `prevField.phaseSettled === true`, wywoływane jest już `applyWave(nextField)`, co automatycznie wypełnia `nextField.waveElevation`.
   - Gdy `prevField.phaseSettled === false`, dla każdej kropki `i` po wyznaczeniu `nextField.phase[i]` obliczana jest spójna wartość `nextField.waveElevation[i]` z `Math.sin(nextField.phase[i])` i lokalnego wzmocnienia soczewki `ampLocal` dla `SANITIZED_INTERACTION_SCRATCH`, co gwarantuje poprawne wycieniowanie natychmiast po `syncSize()` (nawet przy `dt = 0`).

---

### 4.2 Warstwa tokenów kolorystycznych (`src/styles/tokens.css`)

1. **Motyw ciemny (`:root`) — baza nienaruszona, płynne rozjaśnienie grzbietów**:
   ```css
   --hero-dot-field-color: #ffffff;
   --hero-dot-field-alpha: 0.2;
   --hero-dot-field-crest-color: #ffffff;
   --hero-dot-field-crest-alpha: 0.46;
   --hero-dot-field-radius: 1.25;
   --hero-dot-field-gap: var(--hero-dots-size);
   ```
   - Dolina (`t = 0`): `#ffffff` @ `0.20` → na `#09090b` daje `rgb(58, 58, 60)` (dokładnie dotychczasowy odcień kropek w motywie ciemnym).
   - Grzbiet (`t = 1`): `#ffffff` @ `0.46` → na `#09090b` daje `rgb(122, 122, 123)` (płynne, czytelne rozjaśnienie szczytów fałdy).

2. **Motyw jasny (`:root[data-theme='light']`) — przyciemniona baza + płynne rozjaśnienie grzbietów**:
   ```css
   --hero-dots: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='1.25' fill='black' fill-opacity='0.2'/%3E%3C/svg%3E");
   --hero-dots-blend: multiply;

   /* ── HeroDotField canvas tokens ── */
   --hero-dot-field-color: #000;
   --hero-dot-field-alpha: 0.26;
   --hero-dot-field-crest-color: #71717a;
   --hero-dot-field-crest-alpha: 0.16;
   ```
   - **Dowód monotoniczności luminancji i poprawy kontrastu na tle `#ffffff`**:
     Efektywna ciemność na bieli `D(t) = alpha(t) * (1 - L_dot(t)) = (0.26 - 0.10·t) * (1 - 0.445·t)`:
     - Dolina (`t = 0`): `D(0) = 0.260` → `rgb(189, 189, 189)` (`#bdbdbd`) wobec dawnego `D_old = 0.140` (`rgb(219, 219, 219)` `#dbdbdb`).
     - Środek zbocza (`t = 0.5`): `D(0.5) = 0.163 > 0.140` → `rgb(213, 213, 214)` (`#d5d5d6`) — średni odcień całej siatki jest ciemniejszy i wyraźniejszy niż w obecnej wersji.
     - Grzbiet (`t = 1.0`): `D(1.0) = 0.089` → `rgb(232, 232, 234)` (`#e8e8ea`) — wyraźnie rozjaśniony szczyt fałdy z zachowaniem czytelności na bieli.
     - Pochodna `dL_comp / dt = -dD / dt = 0.2157 - 0.089·t >= +0.1267 > 0` dla każdego `t ∈ [0, 1]` (ściśle rosnąca jasność wraz z wysokością).
   - **Zgodność z testem palety marki (`tests/landing-page-ui.test.tsx`)**: oba użyte heksy (`#000` oraz `#71717a`) należą już do kanonicznego zbioru `tokensHexPalette` w `tests/landing-page-ui.test.tsx`.

---

### 4.3 Warstwa renderowania Canvas 2D (`src/components/HeroDotField.tsx`)

1. **Stała i parser kolorów**:
   - `export const HERO_DOT_ELEVATION_BUCKETS = 24;`
   - Czysta funkcja pomocnicza `parseCssColorToRgb(value: string): { r: number; g: number; b: number } | null` obsługująca formaty `#rgb`, `#rrggbb` oraz `rgb(r, g, b)` / `rgba(r, g, b, a)`.

2. **Rozszerzenie `readCssTokens(canvas)` i fallbacków JSDOM**:
   - Zwraca `{ color, alpha, crestColorRgb, crestAlpha, baseColorRgb, radius, gap, driftPeriodS }`.
   - Gdy `--hero-dot-field-crest-color` lub `--hero-dot-field-crest-alpha` są puste (np. w środowisku JSDOM bez arkusza CSS), wylicza spójny cel z luminancji względnej `L = (0.2126·r + 0.7152·g + 0.0722·b) / 255`:
     - dla `L >= 0.5` (jasne kropki na ciemnym tle): `crestColorRgb = { r: 255, g: 255, b: 255 }`, `crestAlpha = Math.min(1, alpha * 2.3)`;
     - dla `L < 0.5` (ciemne kropki na jasnym tle): `crestColorRgb = { r: Math.round(r + (255 - r) * 0.45), g: Math.round(g + (255 - g) * 0.45), b: Math.round(b + (255 - b) * 0.48) }`, `crestAlpha = Math.max(0.05, alpha * 0.62)`.

3. **Prekomputacja tablicy LUT w `syncTokens()` (poza pętlą rAF)**:
   - Prealokowane raz na aktywację efektu:
     - `const paletteColors = new Array<string>(HERO_DOT_ELEVATION_BUCKETS).fill(DEFAULT_COLOR);`
     - `const paletteAlphas = new Float32Array(HERO_DOT_ELEVATION_BUCKETS);`
     - `const bucketHead = new Int32Array(HERO_DOT_ELEVATION_BUCKETS);`
     - `const bucketNext = new Int32Array(MAX_DOTS);`
   - W `syncTokens()`:
     - Dla `b = 0`: `paletteColors[0] = tokens.color; paletteAlphas[0] = tokens.alpha;`.
     - Dla `b = 1 .. HERO_DOT_ELEVATION_BUCKETS - 1`: `t = b / (HERO_DOT_ELEVATION_BUCKETS - 1)`, liniowa interpolacja `r, g, bl` oraz `alpha + t * (crestAlpha - alpha)`. Jeżeli `r === baseR && g === baseG && bl === baseB`, przypisywany jest dokładnie `tokens.color` (dzięki czemu w motywie `dark` `ctx.fillStyle` zachowuje kanoniczną wartość `'#ffffff'`), w przeciwnym razie łańcuch `` `rgb(${r}, ${g}, ${bl})` `` jest tworzony wyłącznie raz w `syncTokens()`.

4. **Bezalokacyjne rysowanie kubełkowe w `draw(driftX, driftY)`**:
   ```ts
   bucketHead.fill(-1);
   const maxBucket = HERO_DOT_ELEVATION_BUCKETS - 1;
   const elevations = field.waveElevation;

   // Przebieg od końca (count - 1 -> 0), aby wewnątrz każdego kubełka indeksy rosły 0..count-1
   for (let i = count - 1; i >= 0; i -= 1) {
     if (activePulses > 0) {
       // pominięcie aktywnie pulsujących kropek (ścieżka ENABLE_WAVE === false)
     }
     const rawB = Math.round(elevations[i]! * maxBucket);
     const b = rawB <= 0 ? 0 : rawB >= maxBucket ? maxBucket : rawB;
     bucketNext[i] = bucketHead[b]!;
     bucketHead[b] = i;
   }

   for (let b = 0; b <= maxBucket; b += 1) {
     let idx = bucketHead[b]!;
     if (idx < 0) continue;
     safeCtx.beginPath();
     safeCtx.fillStyle = paletteColors[b]!;
     safeCtx.globalAlpha = paletteAlphas[b]!;
     while (idx >= 0) {
       const cx = baseX[idx]! + offsetX[idx]! + driftX;
       const cy = baseY[idx]! + offsetY[idx]! + driftY;
       safeCtx.moveTo(cx + r, cy);
       safeCtx.arc(cx, cy, r, 0, TWO_PI);
       idx = bucketNext[idx]!;
     }
     safeCtx.fill();
   }
   ```

---

## 5. Analiza Blast Radius i strategia regresji testów

1. **`tests/landing-page-ui.test.tsx`**:
   - Test weryfikuje, że wszystkie kolory `#hex` w `src/styles/tokens.css` należą do `tokensHexPalette` oraz że `:root` i `:root[data-theme='light']` zachowują swoje kontrakty CSS. Użycie `#ffffff`, `#000` oraz `#71717a` jest w 100% zgodne z istniejącym `tokensHexPalette` — **zero modyfikacji pliku testowego**.
2. **`tests/hero-parallax-tilt.test.tsx`**:
   - Test paralaksy porównuje wywołania `arcSpy` przed i po `mousemove` przy zamrożonym znaczniku czasu `t = 16 ms` (`dt = 0`). Ponieważ dla `dt = 0` `waveElevation` nie ulega zmianie, podział na kubełki i kolejność wywołań `arc` wewnątrz kubełków są identyczne w obu klatkach, a każda kropka przesuwa się o ten sam wektor paralaksy — **zero modyfikacji pliku testowego**.
3. **`tests/hero-dot-field.test.tsx`**:
   - Dotychczasowe testy zakładały pojedynczy przebieg `expect(ctx.fill).toHaveBeenCalledTimes(1)` oraz że kolejność wywołań `ctx.arc` odpowiada bezpośrednio indeksom wierszowym `0 .. count - 1`.
   - Ponieważ w siatce `grid` odstęp kolumn wynosi `gap >= 24 px`, a maksymalne wychylenie poziome (nawet przy pełnej soczewce `m = 0.85`) spełnia `cx(r1, col) < cx(r2, col + 1)` z marginesem `>= 2.85 px` oraz wewnątrz kolumny `cy(row, col) < cy(row + 1, col)` z marginesem `>= 16.5 px`, w helperze testowym `readArcCoords` odtwarzamy kanoniczną kolejność indeksów `row * columns + col` poprzez posortowanie punktów po `x` na `columns` kolumn po `rows` punktów i posortowanie każdej kolumny po `y`. Dzięki temu wszystkie 8 testów trajektorii wskaźnika, dotyku, scrolla i resize zachowuje dokładność `1e-5 px` per kropka!
   - Asercje `ctx.fill` zostają dostosowane do wieloprzebiegowego rysowania kubełkowego (`1 <= fills <= HERO_DOT_ELEVATION_BUCKETS`), a w teście limitera 60/120 Hz liczba wyrenderowanych klatek jest weryfikowana przez `ctx.clearRect` (`600` / `120` / `120`) wraz z przedziałem `ctx.fill`.
   - Test przełączania `html[data-theme]` zostaje zaktualizowany do nowego tokenu `0.26` w motywie `light` i rozszerzony o weryfikację monotonicznego rozjaśniania grzbietów w obu motywach.

---

## 6. Struktura plików artefaktów i kodu docelowego

```text
specs/260-herodotfield-plynna-modulacja-koloru-kro/
├── spec.md    # Specyfikacja funkcjonalna i kryteria akceptacji
├── plan.md    # Niniejszy plan architektoniczny
└── tasks.md   # Atomowa lista zadań implementacyjnych (T001..T004)

Docelowe pliki w etapie implement (niemodyfikowane w etapie specify):
├── src/lib/heroDotSimulation.ts
├── src/styles/tokens.css
├── src/components/HeroDotField.tsx
├── tests/hero-dot-simulation.test.ts
└── tests/hero-dot-field.test.tsx
```
