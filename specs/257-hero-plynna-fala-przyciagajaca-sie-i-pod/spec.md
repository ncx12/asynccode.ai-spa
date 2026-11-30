# Specyfikacja: Hero — płynna fala przyciągająca się i podążająca za kursorem / palcem

**Branch**: `257-hero-plynna-fala-przyciagajaca-sie-i-pod`
**Zakres**: frontend (React 18 + Vite + TS), sekcja `#hero`, warstwa canvas `HeroDotField`. Kontynuacja FR #250 / #251 / #252 / #255.
**Architektura i design interakcji**: przygotowane przez agenta Architekta działającego na modelu **Claude Opus 5.5 (`claude-opus-5-5`) w Claude Code CLI** — zgodnie z wymaganiem zgłoszenia. Parametry animacji, schemat algorytmu i decyzje UX w tym dokumencie oraz w `plan.md` są wiążące dla Developera.

## 1. Cel

Fala biegnąca po symetrycznej siatce kropek w Hero (FR #255) ma **reagować na kursor (desktop) i palec (dotyk)**: grzbiety fali zakrzywiają się wokół punktu wskazania i zbiegają do niego, siatka w jego otoczeniu subtelnie się do niego „przyciąga”, a kierunek fali skręca w stronę ruchu. Wszystko ma być płynne przy szybkich ruchach (bez szarpania), bez opóźnień przy wolnych, również na telefonach. Bez wskaźnika efekt wraca do dotychczasowej fali (35°, NE→SW) — co do wartości.

## 2. Stan obecny (z kodu)

- `src/lib/heroDotSimulation.ts` (hub, 4 konsumentów): tryb `'grid'` = symetryczna, deterministyczna, wycentrowana siatka (`baseX/baseY` snap do DPR), prekomputowana `spatialPhase[i] = kx·x + ky·y + φ0`, `stepDots()` → `wavePhase = (wavePhase + ω·dt) mod 2π` i prywatny `applyWave()`: `offset = A·sin(spatialPhase + wavePhase)·(waveDirX, waveDirY)` (fala podłużna, `DEFAULT_WAVE`: A = 8 px, λ = 280 px, ω = 1,5 rad/s, θ = 35°). Tryb `'jitter'`, `createPulsePool/stepPulses/pulseEnvelope/globalDrift` — zachowane w bibliotece.
- `src/components/HeroDotField.tsx`: `ENABLE_WAVE = true` → `tick()` woła tylko `stepDots`; **impulsy i `globalDrift` są wyłączone w ścieżce fali od FR #255**. Paralaksa: wygładzanie wykładnicze 180 ms, `±HERO_TILT_MAX_DEG·PARALLAX_PX_PER_DEG = ±4,5 px`, jako globalny offset `draw()`. Wejście: wyłącznie `mousemove`/`mouseleave`. Bounds sekcji cache'owane tylko w `syncSize()` i przy wejściu w viewport (nieaktualne po przewinięciu).
- **Aktywacja canvasu jest uzależniona od `HERO_TILT_MEDIA_QUERY`** (`min-width:1024px`, `hover:hover`, `pointer:fine`, `prefers-reduced-motion:no-preference`) → **na telefonach/tabletach canvas w ogóle nie działa** (widoczny jest animowany fallback CSS `::after`). To blokuje wymaganie „dotyk na mobilu”.
- `src/hooks/useHeroTilt.ts`: tilt mockupu (desktop) — poza zakresem zmian.
- CSS (`src/styles/sections.css`): `.hero-dot-field` `pointer-events:none`, `display:none` przy RMW; `.section-hero[data-dot-field='active']::after` ukrywa fallback (bez media query — działa także na mobile).

## 3. User Stories

- **US1 (P1) — Fala przyciągana przez kursor (desktop)**: Jako odwiedzający na desktopie, gdy przesuwam kursor nad Hero, widzę, że grzbiety fali zaginają się wokół kursora i płynnie zbiegają do niego, a kropki w jego otoczeniu delikatnie się do niego przyciągają; po zjechaniu kursorem fala łagodnie (≈ 0,7 s) wraca do dotychczasowego przepływu NE→SW.
- **US2 (P1) — Ten sam efekt pod palcem (mobile/tablet)**: Jako użytkownik telefonu dotykając lub przesuwając palcem po Hero widzę ten sam efekt podążający za palcem, przy czym przewijanie strony działa normalnie (żadnego blokowania scrolla), a po oderwaniu palca efekt łagodnie wygasa.
- **US3 (P1) — Płynność**: Przy bardzo szybkich ruchach nie ma szarpania/migotania kropek, przy wolnych nie ma odczuwalnego opóźnienia; animacja utrzymuje 60 FPS na desktopie i ≥ 50 FPS na średnim telefonie.
- **US4 (P2) — Kierunek podąża za ruchem**: Gdy prowadzę kursor/palec szybciej w jakimś kierunku, kierunek przepływu fali skręca (maks. ≈ 64°) w stronę ruchu, a po zatrzymaniu wraca do 35°.
- **US5 (P2) — Dostępność i regresja**: Przy `prefers-reduced-motion: reduce` nic się nie animuje (statyczna siatka CSS, brak canvasu, brak listenerów). Symetria siatki, paralaksa, motywy jasny/ciemny, cykl życia (IO/visibility/resize) działają jak dotąd.

## 4. Wymagania funkcjonalne

### FR-1 Model interakcji „Gravity-Lens Steered Wave” (decyzja architekta — typ mieszany)

Fala pozostaje **jedną falą podłużną** po tej samej siatce; wskaźnik nadpisuje wyłącznie **pole fazy** (kształt grzbietów), **kierunek** (wektor propagacji/polaryzacji) i lokalnie amplitudę oraz dodaje słaby statyczny „lens pull”. Stan wejściowy na klatkę (`WaveInteraction`): `focusX, focusY` (wygładzony punkt wskazania w lokalnych px pola), `engagement m ∈ [0, mMax]`, `steerX, steerY` (jednostkowy wektor kierunku fali, domyślnie `(waveDirX, waveDirY)`).

Dla każdej kropki `i` (`dx = baseX − focusX`, `dy = baseY − focusY`, `d² = dx² + dy²`, `ρ = √(d² + ε²)`, `ε = 12 px`, `k = 2π/λ`):

1. **Faza docelowa** (liniowa interpolacja dwóch pól fazy, zakotwiczona w punkcie wskazania):
   `φ*ᵢ = (1 − m)·k·(steer · (bᵢ − F)) + m·k·(ρ − ε) + k·(dir₀ · F) + φ0 + wavePhase`.
   Przy `m = 0` i `steer = dir₀` daje dokładnie `spatialPhase[i] + wavePhase` (zachowanie FR #255). Człon radialny `+k·ρ` → grzbiety (stała faza przy rosnącym `wavePhase`) przesuwają się **do** punktu wskazania (fala zbieżna = „przyciąganie”). Dla `0 < m < 1` poziomice są stożkowymi (elipsy/parabole z ogniskiem w punkcie wskazania) — fala „owija się” wokół kursora.
2. **Ogranicznik szybkości fazy (anti-jerk)**: faza bieżąca `phase[i]` (stan per kropka) dąży do `φ*ᵢ`: `phase[i] += clamp(wrapπ(φ*ᵢ − phase[i]), ±(ω + Ω_slew)·dt)`, `Ω_slew = 6 rad/s`. Gwarantuje ograniczoną prędkość każdej kropki (≤ A_max·(ω + Ω_slew) ≈ 75 px/s od fali) niezależnie od prędkości wskaźnika; przy wolnym ruchu różnica jest poniżej limitu → zero opóźnienia. Faza zawijana do `(−π, π]` (precyzja Float32).
3. **Polaryzacja (kierunek przemieszczenia)**: `pᵢ = (1 − m)·steer + m·(dx, dy)/ρ` (bez normalizacji; `|pᵢ| ≤ 1`, brak osobliwości).
4. **Amplituda z „pęcznieniem” przy wskaźniku**: `Aᵢ = min(WAVE_MAX_AMPLITUDE_PX, A·(1 + swell·m·R²/(d² + R²)))`, `swell = 0,25`, `R = lensRadiusPx = 140 px`.
5. **Lens pull (statyczne przyciąganie)**: `pullᵢ = −pullPx·m·2R·(dx, dy)/(d² + R²)` → moduł `= 2·pullPx·m·d·R/(d² + R²)`: 0 w punkcie wskazania, maksimum `pullPx·m` przy `d = R`, zanik ~`1/d`. `pullPx = 6 px`.
6. **Offset**: `offsetᵢ = Aᵢ·sin(phase[i])·pᵢ + pullᵢ`. Twarde ograniczenie: `|offsetᵢ| ≤ WAVE_MAX_AMPLITUDE_PX + pullPx` (= 16 px < `gap`; kolejność kropek zachowana).
7. **Szybka ścieżka**: gdy `interaction` nie podano lub `m = 0`, `steer = dir₀` i faza „osiadła” (`phaseSettled`), wykonywany jest dotychczasowy `applyWave()` bez zmian (wynik identyczny co do wartości z FR #255; zero kosztu, gdy nikt nie wskazuje). Przy wejściu w ścieżkę interaktywną `phase[i]` inicjalizowane z `spatialPhase[i] + wavePhase` (bez skoku).

### FR-2 Wygładzanie wejścia (czysty moduł, bez DOM)

- **Pozycja**: tłumiona krytycznie sprężyna (analityczne rozwiązanie, stabilne dla dowolnego `dt`, C¹-ciągła — brak skoków prędkości): `smoothTime` mysz **90 ms**, dotyk **120 ms**. Przy pierwszym zaangażowaniu (z `m = 0`) pozycja **teleportuje się** do wskaźnika (brak „przelotu” z poprzedniego miejsca).
- **Zaangażowanie `m`**: wykładniczo do `mMax = 0,85` przy aktywnym wskaźniku (τ = **220 ms**) i do 0 po zwolnieniu (τ = **700 ms**); `m < 0,001` → snap do 0.
- **Sterowanie kierunkiem**: prędkość punktu (ze sprężyny) → `g = min(1, |v|/900 px/s)·0,9`; docelowy wektor ruchu fali `normalize(−dir₀ + g·v̂)` (grzbiety płyną w stronę ruchu, `g ≤ 0,9` ⇒ brak degeneracji, maks. odchylenie ≈ 64°); `steer` dąży do celu wykładniczo (τ = **600 ms**) i jest renormalizowany; bez wskaźnika wraca do `dir₀` (snap przy odchyleniu < 1e-4).
- Wszystkie parametry jako eksportowane, zamrożone stałe (`INTERACTION_DEFAULTS`), testowalne.

### FR-3 Wejście: mysz + dotyk (`HeroDotField`)

- Mysz: istniejące `mousemove` (passive) / `mouseleave` — rozszerzone o zasilanie followera.
- Dotyk: `touchstart`, `touchmove` (oba `{ passive: true }`, **bez `preventDefault`**, bez zmiany `touch-action` — scroll nienaruszony), `touchend`/`touchcancel` → zwolnienie, gdy `touches.length === 0`. Śledzony pierwszy palec (`touches[0]`).
- Ochrona przed emulowanymi zdarzeniami myszy po tapnięciu: `mousemove` ignorowany przez 800 ms od ostatniego zdarzenia dotyku.
- Współrzędne lokalne: `clientX − boundsLeft − smoothParaX` (punkt w przestrzeni pola, uwzględnia aktualną paralaksę). **Bounds odświeżane leniwie**: pasywny `scroll` na `window` ustawia flagę `boundsDirty`; `tick()` odświeża `getBoundingClientRect()` co najwyżej raz na klatkę i tylko gdy wskaźnik aktywny.
- Paralaksa (dotychczasowa formuła i stałe) jest zasilana także dotykiem — cała siatka podąża za palcem o ≤ 4,5 px; po zwolnieniu wraca do 0.

### FR-4 Aktywacja na urządzeniach mobilnych

- Nowa stała `HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)'` steruje aktywacją canvasu zamiast `HERO_TILT_MEDIA_QUERY` (tilt mockupu i jego MQ bez zmian). Telefony/tablety bez RMW dostają canvas + falę + interakcję dotykową.
- Zmiana MQ w trakcie (włączenie RMW) → natychmiastowa dezaktywacja jak dotąd.

### FR-5 Zachowanie dotychczasowych efektów

- Symetryczna, deterministyczna siatka (`baseX/baseY`) — **nienaruszona** (interakcja zmienia wyłącznie offsety).
- Paralaksa (180 ms, 4,5 px) i jej separacja od stanu fali — bez zmian.
- Globalny dryf i mikropulsy: zachowane w bibliotece i w ścieżce `ENABLE_WAVE = false` bez zmian; **w ścieżce fali pozostają wyłączone tak jak obecnie na produkcji** (decyzja FR #255; ponowne włączenie losowych impulsów zniszczyłoby determinizm i czytelność efektu). Nowy efekt nie dodaje szumu — nadpisuje kierunek/fazę fali.
- Ciągłość przy resize/DPR: `wavePhase`, stan followera i `steer` przenoszone; `phase[]` reinicjalizowane z formuły (bez skoku pozycji > 1 klatki ruchu).

### FR-6 Reduced motion

- RMW: brak aktywacji canvasu, brak listenerów wskaźnika/scroll, brak rAF; CSS `display:none` + statyczny `::after` (bez zmian CSS).

## 5. Wymagania niefunkcjonalne

- **NFR-1 Wydajność**: ścieżka interaktywna ≤ 1 `Math.sin` + 1 `Math.sqrt` na kropkę na klatkę, zero alokacji w `tick/draw/stepDots/stepPointerFollower`; szybka ścieżka bez zmian kosztu. `MAX_DOTS = 4000`, DPR ≤ 2, cap 60 FPS — bez zmian. Budżet: `stepDots` < 1 ms dla 4000 kropek na desktopie, < 2 ms dla ~1200 kropek na średnim telefonie.
- **NFR-2 Płynność**: ograniczona prędkość kropek (FR-1.2), C¹-ciągły focus (FR-2), brak skoków przy wejściu/wyjściu wskaźnika, resize i powrocie z tła (`dt ≤ 0,1 s`).
- **NFR-3 Modularność/testowalność**: matematyka interakcji i wygładzanie w czystych funkcjach (bez DOM, deterministyczne), komponent tylko spina wejście → follower → symulacja → `draw()`.
- **NFR-4**: brak nowych zależności npm; brak zmian CSS/tokenów; `aria-hidden="true"`, `pointer-events:none`, brak inline `style` — bez zmian.

## 6. Kryteria akceptacji

1. Bez interakcji (`interaction` nieobecne lub `m = 0` po osiadnięciu) offsety są identyczne z formułą FR #255 (tol. 1e-3) — istniejące testy przechodzą bez zmian asercji.
2. Przy `m = mMax` i nieruchomym focusie: grzbiety w czasie przybliżają się do focusu (na półprostej z focusu prostopadłej do `steer`, gdzie człon płaski nie zmienia fazy, odległość grzbietu maleje o ≈ `ω·Δt/(m·k)`), kropka w odległości `R` jest przesunięta w stronę focusu (składowa radialna średnia po okresie ≈ `−pullPx·m`), kropka w focusie ma `|pull| = 0`.
3. Skok celu wskaźnika o 600 px w jednej klatce (follower zaangażowany, focus wygładzany sprężyną): maksymalna zmiana `offset` dowolnej kropki między kolejnymi klatkami (dt = 16 ms) ≤ `A_max·(ω+Ω_slew)·dt + Δpull` z limitem ≤ 3 px/klatkę; brak NaN/Infinity.
4. Wolny ruch (≤ 100 px/s): fazy kropek równe fazie docelowej (tol. 1e-3) — brak opóźnienia ponad wygładzanie followera.
5. Dotyk: `touchstart/touchmove` w Hero angażuje efekt (zmiana współrzędnych `arc` względem stanu bez dotyku), listenery są `passive`, `preventDefault` nie jest wołany; `touchend` → `m` maleje do 0, a offsety wracają do formuły bazowej.
6. `HERO_DOT_FIELD_MEDIA_QUERY` pasuje na mobile → `data-dot-field="active"`; RMW → brak aktywacji i listenerów.
7. Brak regresji: `npm test`, `npm run typecheck`, `npm run build` zielone; liczba `fill()` na klatkę = 1; `Math.random` nie jest wołany; symetria siatki i determinizm (FR #255) utrzymane.

## 7. Poza zakresem

- Zmiany `src/hooks/useHeroTilt.ts`, mockupu 3D, CSS/tokenów; konfiguracja parametrów przez CSS custom properties.
- Multi-touch (więcej niż jeden punkt przyciągania), efekty kliknięcia/tapnięcia (ripple), haptyka.
- Ponowne włączenie losowych mikropulsów/dryfu w ścieżce fali.
