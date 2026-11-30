# Specyfikacja funkcjonalna: HeroDotField — płynna modulacja koloru kropek wg wysokości fałdy + ciemniejsze kropki w jasnym motywie

- **Feature Branch**: `260-herodotfield-plynna-modulacja-koloru-kro`
- **Created**: 2026-11-30
- **Status**: Approved Specification
- **Complexity**: MEDIUM
- **UI Scope**: YES
- **Zakres**: Frontend SPA (`React 18 + TypeScript + Vite`), wyłącznie animacja tła sekcji `#hero` (`src/components/HeroDotField.tsx`, `src/lib/heroDotSimulation.ts`, tokeny hero w `src/styles/tokens.css`).

---

## 1. Cel biznesowy i wizualny

Główna animacja siatki kropek w sekcji Hero (`HeroDotField`) symuluje spójną falę biegnącą po regularnej siatce oraz jej interaktywne ugięcie pod kursorem i dotykiem. Obecnie wszystkie kropki fali są rysowane w pojedynczym przebiegu z identycznym kolorem i przezroczystością, przez co fałda fali jest czytelna wyłącznie poprzez zagęszczenie geometryczne, a w jasnym motywie (`data-theme="light"`) kropki o kryciu `0.14` mają zbyt niski kontrast względem białego tła.

Celem zmiany jest:
1. **Nadanie fali subtelnej głębi 3D poprzez płynną modulację koloru/jasności kropek**: kropki położone wyżej na fałdzie fali są rozjaśniane proporcjonalnie do ich chwilowej wysokości na fali, natomiast kropki w dolinie fali (najniżej) zachowują dotychczasowy odcień bazowy danego motywu.
2. **Zwiększenie czytelności w jasnym motywie (`light`)**: bazowy odcień kropek w jasnym motywie zostaje lekko przyciemniony względem obecnej wersji (`alpha: 0.14` → `0.26`, oraz analogicznie statyczny fallback `prefers-reduced-motion` z `0.12` → `0.20`), dzięki czemu zarówno doliny, jak i rozjaśnione grzbiety fali zachowują wyraźny kontrast na jasnym tle.
3. **Brak ingerencji w bazowy wygląd motywu ciemnego (`dark`) oraz pozostałe elementy UI**: w motywie `dark` odcień bazowy kropek w dolinie pozostaje identyczny z dotychczasowym (`#ffffff` z `alpha: 0.2`), a grzbiety płynnie się rozjaśniają; żadne inne komponenty ani sekcje strony nie ulegają zmianie.

---

## 2. Historyjki użytkownika i kryteria akceptacji

### User Story 1 — Płynne rozjaśnianie grzbietów fali proporcjonalnie do wysokości fałdy (Priorytet: P1)

Jako odwiedzający stronę główną `asyncode.ai` (zarówno w motywie `dark`, jak i `light`, na desktopie i urządzeniach mobilnych), widzę płynną modulację odcienia kropek w animacji `HeroDotField`, w której grzbiety fałdy są proporcjonalnie jaśniejsze od dolin fali, co nadaje powierzchni kropek plastyczny efekt oświetlonej fałdy bez skoków czy migotania.

**Niezależny test**: Uruchomienie `HeroDotField` w obu motywach potwierdza, że w każdej klatce kropki w dolinie fali (`waveElevation = 0`) są rysowane dokładnym odcieniem bazowym motywu, a wraz ze wzrostem znormalizowanej wysokości fałdy `waveElevation ∈ [0, 1]` wypadkowa luminancja kropek na tle sekcji `#hero` rośnie monotonicznie aż do grzbietu (`waveElevation = 1`), zarówno dla swobodnej fali płaskiej, jak i fali zakrzywionej wokół kursora/palca.

**Kryteria akceptacji**:
1. **Given** aktywna animacja `HeroDotField` w trybie `grid` (`prefers-reduced-motion: no-preference`), **When** fala przemieszcza się swobodnie lub reaguje na kursor/dotyk, **Then** każda kropka posiada znormalizowaną wysokość fałdy `waveElevation ∈ [0, 1]` wyznaczoną z jej chwilowej fazy i lokalnej amplitudy fali.
2. **Given** kropka znajdująca się w najniższym punkcie doliny fali (`waveElevation = 0`), **When** klatka zostaje wyrenderowana na `<canvas class="hero-dot-field">`, **Then** kropka zachowuje dokładny bazowy kolor i krycie aktywnego motywu (`--hero-dot-field-color` i `--hero-dot-field-alpha`).
3. **Given** kropki położone wyżej na zboczu i grzbiecie fali (`0 < waveElevation ≤ 1`), **When** klatka zostaje wyrenderowana, **Then** ich odcień i krycie są płynnie interpolowane proporcjonalnie do `waveElevation` w kierunku odcienia grzbietu (`--hero-dot-field-crest-color`, `--hero-dot-field-crest-alpha`), dając wyższą luminancję na ekranie niż kropki położone niżej.
4. **Given** gwałtowny ruch kursora/palca lub zmiana rozmiaru okna / `devicePixelRatio`, **When** stan pola jest aktualizowany lub przenoszony przez `transferDotFieldState`, **Then** modulacja koloru zmienia się w sposób ciągły (ograniczona tym samym limiterem szybkości fazy co geometria fali), bez nagłych mignięć i przeskoków jasności.

---

### User Story 2 — Przyciemnienie kropek w jasnym motywie bez zmiany bazy motywu ciemnego (Priorytet: P1)

Jako użytkownik korzystający z jasnego motywu (`html[data-theme="light"]`), widzę wyraźniejsze, lekko przyciemnione kropki w tle sekcji Hero względem dotychczasowej wersji, podczas gdy przełączenie na motyw ciemny (`html[data-theme="dark"]`) zachowuje dotychczasowy bazowy poziom jasności dolin fali.

**Niezależny test**: Inspekcja tokenów CSS w `src/styles/tokens.css` oraz dynamiczne przełączanie `data-theme` (`dark` ↔ `light`) w teście integracyjnym `HeroDotField` potwierdzają zwiększone krycie bazowe w motywie `light` (`0.26` zamiast `0.14`) przy zachowaniu niezmienionych wartości bazowych w `:root` (`#ffffff`, `0.2`).

**Kryteria akceptacji**:
1. **Given** aktywny motyw jasny (`:root[data-theme='light']`), **When** `HeroDotField` odczytuje tokeny CSS, **Then** bazowy odcień doliny fali używa `--hero-dot-field-color: #000` oraz zwiększonego krycia `--hero-dot-field-alpha: 0.26` (względem poprzedniego `0.14`), a grzbiet fali interpoluje do rozjaśnionego szarego odcienia `--hero-dot-field-crest-color: #71717a` z `--hero-dot-field-crest-alpha: 0.16` (dając średnią ciemność pola wyższą niż dotychczasowe `0.14` przy jednoczesnym wyraźnym rozjaśnieniu grzbietów względem dolin).
2. **Given** aktywny motyw ciemny (`:root` / `html[data-theme='dark']`), **When** `HeroDotField` odczytuje tokeny CSS, **Then** bazowe tokeny `--hero-dot-field-color: #ffffff` oraz `--hero-dot-field-alpha: 0.2` pozostają całkowicie niezmienione, natomiast grzbiety fali rozjaśniają się płynnie do `--hero-dot-field-crest-color: #ffffff` z `--hero-dot-field-crest-alpha: 0.46`.
3. **Given** dynamiczne przełączenie przełącznika `ThemeToggle` (`html[data-theme]`), **When** `MutationObserver` w `HeroDotField` wykrywa zmianę atrybutu `data-theme`, **Then** prekomputowana paleta odcieni zostaje natychmiast przeliczona, a bieżąca klatka przerysowana bez konieczności zmiany rozmiaru okna.

---

### User Story 3 — Izolacja zmian do animacji Hero, dostępność i budżet 60 FPS (Priorytet: P2)

Jako użytkownik dowolnego urządzenia (w tym z włączonym `prefers-reduced-motion: reduce`), doświadczam płynnej pracy strony (60 FPS na desktopie, ≥ 50 FPS na urządzeniach mobilnych) oraz nienaruszonego wyglądu wszystkich pozostałych sekcji i komponentów UI.

**Niezależny test**: Audyt reguł CSS, palety kolorów `tokensHexPalette` oraz testy wydajnościowe pętli `tick`/`draw` wykazują brak alokacji na stercie w gorącej ścieżce klatki, ograniczoną liczbę wywołań `ctx.fill()` na klatkę (`≤ 24`) oraz zero zmian w komponentach poza warstwą kropek Hero.

**Kryteria akceptacji**:
1. **Given** ustawienie systemowe `prefers-reduced-motion: reduce`, **When** strona renderuje się w motywie `light` lub `dark`, **Then** `<canvas class="hero-dot-field">` pozostaje nieaktywny (`display: none`, brak pętli `rAF`), statyczny wzór `--hero-dots` w motywie `light` ma spójnie podniesioną czytelność (`fill-opacity='0.2'`), a w motywie `dark` pozostaje nienaruszony (`fill-opacity='0.2'`).
2. **Given** pętla animacji `tick()` i `draw()` dla maksymalnie `MAX_DOTS = 4000` kropek, **When** renderowane są kolejne klatki 60 FPS, **Then** `draw()` grupuje kropki w stałą liczbę kubełków wysokości (`HERO_DOT_ELEVATION_BUCKETS = 24`) bez alokacji obiektów, tablic ani łańcuchów tekstowych w trakcie klatki.
3. **Given** pozostałe elementy interfejsu (`Header`, `ThemeToggle`, treść i przyciski `Hero`, ramka `board.png`, `TheShift`, `USP`, `HowItWorks`, `MultiLlmCostControl`, `ProductVisuals`, `Comparison`, `UseCases`, `Pricing`, `FinalCta`, `Footer`, `LiveChatFab`), **When** wprowadzone zostają zmiany niniejszej funkcji, **Then** żaden z tych elementów nie zmienia wyglądu, układu ani zachowania.

---

## 3. Wymagania funkcjonalne i techniczne

- **FR-001 (Znormalizowana wysokość fałdy w symulacji)**: Struktura `DotField` w `src/lib/heroDotSimulation.ts` MUSI udostępniać pole `waveElevation: Float32Array` o długości `count`:
  - W trybie `'jitter'` oraz gdy `waveAmplitude <= 0`: wszystkie elementy `waveElevation[i]` wynoszą `0`.
  - W trybie `'grid'` dla fali płaskiej (`applyWave`, `waveAmplitude > 0`): `waveElevation[i] = 0.5 * (1 + Math.sin(spatialPhase[i] + wavePhase)) * Math.min(1, waveAmplitude / DEFAULT_WAVE.amplitudePx)` — wartość `0` w dolinie (`sin = -1`), `0.5` na poziomie zerowym (`sin = 0`) i `1` na grzbiecie (`sin = +1`) dla domyślnej amplitudy `8 px`.
  - W trybie `'grid'` dla fali interaktywnej (`applyInteractiveWave`): wartość bazuje na tym samym `Math.sin(nextPhase)` (ograniczonym przez anti-jerk `maxStep`) oraz lokalnym wzmocnieniu amplitudy soczewki `swellBoost = ampLocal / waveAmplitude`, z obcięciem do `[0, 1]`: `clamp(0.5 * (1 + sinVal) * ampScale * swellBoost, 0, 1)`. Przy `engagement = 0` wynik jest identyczny z `applyWave` (brak skoku przy przejściu `phaseSettled`).
  - W `transferDotFieldState`: wartości `nextField.waveElevation` są aktualizowane spójnie z przeniesioną fazą, zapewniając brak mignięcia jasności w klatce zmiany rozmiaru lub DPR (`dt = 0`).
- **FR-002 (Tokeny CSS motywu ciemnego i jasnego)**: Plik `src/styles/tokens.css` MUSI definiować wyłącznie kolory dozwolone przez kanoniczną paletę projektu:
  - W `:root` (motyw `dark`): zachować bez zmian `--hero-dot-field-color: #ffffff;` i `--hero-dot-field-alpha: 0.2;`, dodając `--hero-dot-field-crest-color: #ffffff;` oraz `--hero-dot-field-crest-alpha: 0.46;`.
  - W `:root[data-theme='light']` (motyw `light`): zaktualizować `--hero-dot-field-alpha` z `0.14` na `0.26` (przy `--hero-dot-field-color: #000`), dodać `--hero-dot-field-crest-color: #71717a;` i `--hero-dot-field-crest-alpha: 0.16;`, oraz zaktualizować statyczny fallback `--hero-dots` w `:root[data-theme='light']` z `fill-opacity='0.12'` na `fill-opacity='0.2'`.
- **FR-003 (Odczyt tokenów i bezpieczne wartości domyślne)**: Funkcja `readCssTokens()` w `src/components/HeroDotField.tsx` MUSI odczytywać `--hero-dot-field-crest-color` oraz `--hero-dot-field-crest-alpha`, a w przypadku ich braku (np. w środowisku testowym JSDOM bez załadowanych arkuszy CSS) wyprowadzać spójne wartości domyślne na podstawie luminancji bazowego koloru `color` i bazowego `alpha` (dla jasnych kropek na ciemnym tle: kolor `#ffffff` i `crestAlpha = min(1, alpha * 2.3)`; dla ciemnych kropek na jasnym tle: rozjaśnienie RGB o `45%` w stronę bieli oraz `crestAlpha = max(0.05, alpha * 0.62)`).
- **FR-004 (Prekomputowana paleta LUT i wsadowe rysowanie kubełkowe)**: Komponent `src/components/HeroDotField.tsx` MUSI:
  - Eksportować stałą `HERO_DOT_ELEVATION_BUCKETS = 24`.
  - W `syncTokens()` prekomputować `24` poziomy `paletteColors[b]` i `paletteAlphas[b]` dla `t = b / (HERO_DOT_ELEVATION_BUCKETS - 1)`, przy czym kubełek `b = 0` (`t = 0`) zachowuje dokładnie `tokens.color` i `tokens.alpha`, a gdy kolor bazowy i kolor grzbietu mają identyczne składowe RGB (jak `#ffffff` w motywie `dark`), wszystkie kubełki zachowują ten sam łańcuch `tokens.color`.
  - W `draw()` grupować niepulsujące kropki do `24` kubełków za pomocą prealokowanych tablic `Int32Array` (`bucketHead` o rozmiarze `24` i `bucketNext` o rozmiarze `MAX_DOTS`), wykonując co najwyżej `24` przebiegi `beginPath() → arc()… → fill()` na klatkę przy zerowych alokacjach pamięci.

---

## 4. Przypadki brzegowe (Edge Cases)

- **Zerowa amplituda fali (`amplitudePx: 0`) lub tryb `'jitter'`**: `waveElevation` ma wartość `0` dla wszystkich kropek, dzięki czemu wszystkie niepulsujące kropki trafiają do kubełka `0` i są rysowane w pojedynczym przebiegu `ctx.fill()` dokładnym kolorem bazowym.
- **Niepoprawne lub puste wartości tokenów CSS**: Nieskończone/ujemne wartości alfa są obcinane do `[0, 1]`, a nierozpoznane formaty kolorów bezpiecznie wracają do `#ffffff` / wyliczonego koloru domyślnego bez rzucania wyjątków.
- **Środowisko bez Canvas 2D / JSDOM bez mocka / `prefers-reduced-motion: reduce`**: Wczesne wyjście `acquireCanvas2dContext` oraz strażnik `HERO_DOT_FIELD_MEDIA_QUERY` działają identycznie jak dotychczas.

---

## 5. Kryteria sukcesu (Mierzalne rezultaty)

- **SC-001**: W obu motywach (`dark` i `light`) wypadkowa luminancja kropek na ekranie jest ściśle rosnącą funkcją znormalizowanej wysokości fałdy `waveElevation`, przy zachowaniu identycznego odcienia doliny w motywie `dark` (`#ffffff`, `alpha = 0.20`).
- **SC-002**: W motywie `light` kontrast bazowych kropek na białym tle wzrasta z `14%` krycia czerni (`#dbdbdb`) do `26%` krycia w dolinach (`#bdbdbd`) i `~16.3%` efektywnego przyciemnienia w punkcie średnim fali (`#d5d5d6`), zapewniając wyraźnie lepszą czytelność siatki przy jednoczesnym rozjaśnieniu grzbietów (`#e8e8ea`).
- **SC-003**: `0` alokacji obiektów/tablic/łańcuchów w funkcjach `tick()`, `draw()` i `stepDots()`, maksymalnie `24` wywołania `ctx.fill()` na klatkę oraz `0` dodatkowych wywołań `Math.sin` i `Math.sqrt` w pętli symulacji.
- **SC-004**: 100% przechodzących testów jednostkowych i regresyjnych (`npm test`), bezbłędna kompilacja TypeScript (`npm run typecheck`) oraz produkcyjny build (`npm run build`).
