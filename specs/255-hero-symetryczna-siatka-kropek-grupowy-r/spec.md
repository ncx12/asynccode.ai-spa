# Specyfikacja: Hero — symetryczna siatka kropek + grupowy ruch falowy (traveling wave)

**Branch**: `255-hero-symetryczna-siatka-kropek-grupowy-r`
**Zakres**: frontend (React + Vite), sekcja `#hero`, warstwa canvas `HeroDotField`. Kontynuacja FR #250 / #251 / #252.

## 1. Cel

Zastąpić chaotyczny ruch kropek (losowy jitter startowy, mikroruch Ornsteina–Uhlenbecka, losowe impulsy Poissona, globalny dryf) **symetryczną, deterministyczną siatką** poruszaną **jedną koherentną falą biegnącą**. Asynchroniczność ma być komunikowana czytelnie i „premium”: widać jeden rozpoznawalny kierunek przepływu (ukośnie NE→SW), a nie szum.

## 2. Stan obecny (z kodu)

- `src/lib/heroDotSimulation.ts` (hub, używany przez `src/components/HeroDotField.tsx` i `tests/hero-dot-simulation.test.ts`):
  - `DotFieldConfig { width; height; gap; jitter? }`, `clampConfig()` (gap ≥ 12, jitter ≤ 0.25, domyślnie 0.25).
  - `createDotField(config, rng = Math.random)` — siatka z marginesem 1 komórki od lewego-górnego rogu (`(column-1)*gap`), **losowy jitter ±0.25·gap** i losowe `tau` per kropka (zużywa `rng` → różny układ przy każdym mountcie), limit `MAX_DOTS = 4000` (zwiększa `gap`).
  - `stepDots(field, dt, rng)` — OU 2D (szum per kropka), clamp `MICRO_MOTION_MAX_PX = 6`, `dt ≤ 0.1 s`.
  - `createPulsePool/stepPulses/pulseEnvelope` — losowe impulsy; `globalDrift()` — globalny sinusoidalny dryf A=8 px.
  - Stałe: `PARALLAX_PX_PER_DEG = 1.5`, `PULSE_ALPHA_BOOST`, `PULSE_RADIUS_BOOST_PX`, `PULSE_POOL_SIZE`.
- `src/components/HeroDotField.tsx`: `readCssTokens()` (color/alpha/radius/gap/driftPeriodS z `--hero-dot-field-*`), `syncSize()` (bounds sekcji, DPR ≤ 2, wymiary bufora, **odtworzenie pola** przy każdym resize), `tick()` (cap 60 FPS, `stepDots` + `stepPulses`, wygładzona paralaksa `n·HERO_TILT_MAX_DEG·PARALLAX_PX_PER_DEG`, `globalDrift`), `draw(offsetX, offsetY)` (jeden batch `beginPath/arc/fill` + ≤ 8 przebiegów impulsów). Aktywacja tylko gdy `HERO_TILT_MEDIA_QUERY` (zawiera `prefers-reduced-motion: no-preference`) pasuje.
- `src/hooks/useHeroTilt.ts`: `HERO_TILT_MEDIA_QUERY`, `HERO_TILT_MAX_DEG = 3` — **bez zmian**.
- `src/styles/sections.css`: `.section-hero .hero-dot-field` → `display:none` przy `prefers-reduced-motion: reduce`; wtedy widoczny jest statyczny fallback CSS `::after` (regularny wzór kropek `--hero-dots`, `animation:none`).
- Testy: `tests/hero-dot-simulation.test.ts` (asertuje m.in. `count === 35` dla 100×60/gap 20 w trybie jitter), `tests/hero-dot-field.test.tsx` (cykl życia, batch draw, RMW), `tests/hero-parallax-tilt.test.tsx` (tilt + reguły CSS), `tests/landing-page-ui.test.tsx` (jeden `canvas.hero-dot-field[aria-hidden="true"]`).

## 3. User Stories

- **US1 (P1) — Symetryczna siatka**: Jako odwiedzający na desktopie widzę kropki tła Hero w idealnie regularnej siatce, wycentrowanej względem sekcji, identycznej przy każdym wejściu na stronę i ostrej przy każdym DPR.
- **US2 (P1) — Fala grupowa + paralaksa**: Jako odwiedzający widzę jedną płynną falę przesuwającą się ukośnie (NE→SW) przez siatkę; po poruszeniu kursorem cała siatka subtelnie przesuwa się (paralaksa) bez zakłócania fali.
- **US3 (P2) — Dostępność i wydajność**: Jako użytkownik z `prefers-reduced-motion: reduce` widzę statyczną siatkę bez fali; na desktopie animacja utrzymuje 60 FPS bez migotania.

## 4. Wymagania funkcjonalne

- **FR-1 Rozszerzenie `DotFieldConfig`** (jedyna zmiana publicznego API, wyłącznie addytywna; wszystkie pola opcjonalne):
  - `mode?: 'jitter' | 'grid'` — domyślnie `'jitter'` (zachowanie dotychczasowe, istniejące testy bez zmian). `'grid'` = symetryczna siatka + ruch falowy.
  - `devicePixelRatio?: number` — używany do przyciągania rozstawu i początku siatki do pikseli urządzenia (domyślnie 1, clamp [1, 2]).
  - `amplitudePx?: number` — domyślnie **8**, clamp [0, `WAVE_MAX_AMPLITUDE_PX` = 10].
  - `wavelengthPx?: number` — domyślnie **280**, clamp [160, 480].
  - `speedRadPerSec?: number` — domyślnie **1.5**, clamp [0, 3].
  - `directionDeg?: number` — domyślnie **35**, normalizacja modulo 360; wartości nieskończone → domyślna.
  - `phaseOffset?: number` (rad) — domyślnie **0**; nieskończone → 0.
  - `clampConfig()` zwraca wartości rozwiązane (z domyślnymi) także dla nowych pól.
- **FR-2 Generator siatki (`mode: 'grid'`)** w `createDotField()`:
  - Rozstaw `gap` z tokenu `--hero-dot-field-gap` (clamp ≥ 12), przyciągnięty do pikseli urządzenia: `gap = round(gap·dpr)/dpr`. Limit `MAX_DOTS` jak dotychczas (ta sama pętla zwiększania `gap`).
  - Liczba kolumn/wierszy: `ceil(size/gap) + 3` (≥ 1,5 komórki zapasu z każdej strony — pokrywa maks. amplitudę 10 px + paralaksę 4,5 px bez pustych krawędzi).
  - **Centrowanie**: `originX = width/2 − (columns−1)·gap/2`, `originY = height/2 − (rows−1)·gap/2`, przyciągnięte do siatki pikseli urządzenia (`round(v·dpr)/dpr`). Środek siatki pokrywa się ze środkiem sekcji (tolerancja ≤ 0,5/dpr px), układ jest lustrzanie symetryczny względem osi pionowej i poziomej przechodzących przez środek.
  - **Determinizm**: tryb `grid` **nie wywołuje `rng`** (brak jittera i losowego `tau`) → identyczne `baseX/baseY` dla tych samych wymiarów/gap/dpr między mountami.
  - Prekomputacja fazy przestrzennej per kropka: `spatialPhase[i] = kx·x_i + ky·y_i + phaseOffset`, gdzie `k = 2π/wavelengthPx`, `kx = k·cos θ`, `ky = −k·sin θ` (θ = `directionDeg`, kąt matematyczny CCW od osi +x, oś y ekranu skierowana w dół). Wektor polaryzacji (kierunek przemieszczenia, fala podłużna): `dirX = cos θ`, `dirY = −sin θ`.
  - Pole startuje z offsetami już policzonymi dla `wavePhase = 0` (brak skoku na pierwszej klatce).
- **FR-3 Ruch falowy (`stepDots` dla pola `grid`)**: sygnatura `stepDots(field, dt, rng?)` bez zmian; dyspozycja po `field.mode`.
  - `field.wavePhase = (wavePhase + ω·dt) mod 2π` (dt clamp [0, 0,1 s] jak dotychczas; zawijanie fazy zapobiega utracie precyzji).
  - Dla każdej kropki: `s = A·sin(spatialPhase[i] + wavePhase)`; `offsetX[i] = s·dirX`, `offsetY[i] = s·dirY`. Brak `rng`, brak OU, brak clampu `MICRO_MOTION_MAX_PX` (amplituda ograniczona clampem configu).
  - Przy `dt = 0` offsety są i tak przeliczane (umożliwia odświeżenie po resize bez skoku).
  - Kierunek: dla θ = 35° grzbiety fali przesuwają się w kierunku `−k`, tj. **z NE na SW** (w dół-lewo ekranu).
  - Zero alokacji w `stepDots` (tylko zapisy do istniejących `Float32Array`).
- **FR-4 Integracja w `HeroDotField.tsx`**:
  - Stała modułowa `const ENABLE_WAVE = true` (bez UI). `true` → ścieżka `grid`+fala; `false` → dotychczasowa ścieżka (jitter + OU + impulsy + `globalDrift`) bez zmian.
  - `syncSize()` tworzy pole przez `createDotField({ width, height, gap, mode: 'grid', devicePixelRatio: currentDpr, ...WAVE_DEFAULTS })`; przy odtworzeniu pola (resize/DPR) przenosi `wavePhase` ze starego pola do nowego i wywołuje `stepDots(field, 0)` (ciągłość fali bez skoku).
  - `tick()` w trybie fali: tylko `stepDots(field, dtSec)`; **nie** wywołuje `stepPulses` ani `globalDrift`; rysuje `draw(smoothParaX, smoothParaY)` (paralaksa jako czysty offset globalny dodany do lokalnych koordynatów fali).
  - `draw()` bez zmian strukturalnych: pula impulsów pusta → pętla impulsów nie wykonuje się, batch jednego `fill()`.
  - `MutationObserver` motywu: redraw tym samym offsetem co w `tick` (w trybie fali bez `driftOut`).
  - `readCssTokens()` / DPR / `ResizeObserver` / IO / visibility / MQ — bez zmian.
- **FR-5 Paralaksa**: formuła, wygładzanie (~180 ms), `PARALLAX_PX_PER_DEG` i `HERO_TILT_MAX_DEG` bez zmian; `src/hooks/useHeroTilt.ts` niemodyfikowany. Paralaksa nie zmienia `field.offsetX/offsetY` ani `wavePhase` (separacja: fala = lokalny offset per kropka, paralaksa = globalny offset rysowania).
- **FR-6 `prefers-reduced-motion: reduce`** (polityka zgodna z FR #252): canvas nie jest aktywowany (`HERO_TILT_MEDIA_QUERY` nie pasuje) i ma `display:none`; widoczny jest statyczny, regularny fallback CSS `::after` (`animation: none`). Brak fali i brak rAF. Zmiana MQ w trakcie → dezaktywacja (istniejące zachowanie). Dodatkowo biblioteka gwarantuje statykę przy `speedRadPerSec = 0` (offsety stałe w czasie) — do wykorzystania w testach.
- **FR-7 Kompatybilność wsteczna**: tryb domyślny `'jitter'` i funkcje `createPulsePool/stepPulses/pulseEnvelope/globalDrift` pozostają eksportowane i działają jak dotąd; istniejące testy `tests/hero-dot-simulation.test.ts` przechodzą bez zmian asercji.

## 5. Wymagania niefunkcjonalne

- **NFR-1 Wydajność**: ≤ 1 `Math.sin` na kropkę na klatkę (faza przestrzenna prekomputowana); brak alokacji w `tick/draw/stepDots`; batch rysowania jak dotąd (1×`beginPath`/`fill` dla wszystkich kropek); liczba kropek nie większa niż w obecnej implementacji ± zapas 1 kolumny/wiersza na stronę (limit `MAX_DOTS` bez zmian). Cel: 60 FPS na desktopie.
- **NFR-2 Brak migotania**: przyciąganie rozstawu/początku siatki do pikseli urządzenia; brak skoku fazy przy resize; brak skoku na pierwszej klatce.
- **NFR-3** Bez inline `style`, bez `will-change`, `aria-hidden="true"`, `pointer-events:none` — bez zmian CSS.
- **NFR-4** Brak nowych zależności npm; zmiany kodu ograniczone do `src/lib/heroDotSimulation.ts` i `src/components/HeroDotField.tsx` (+ testy).

## 6. Kryteria akceptacji

1. `createDotField({ mode: 'grid', ... })` zwraca siatkę o stałym rozstawie, której środek = środek bounds (tolerancja 0,5/dpr px) dla kilku rozdzielczości (np. 1280×720, 1920×1080, 1366×768) i DPR 1/1,5/2; dwa wywołania z tymi samymi parametrami (i różnymi `rng`) dają identyczne `baseX/baseY`; `rng` nie jest wywoływany.
2. Ruch jest koherentny: dla dowolnych dwóch kropek o tej samej fazie przestrzennej offsety są identyczne; |offset| ≤ `amplitudePx`; po czasie Δt grzbiet fali przesuwa się o `ω·Δt/k` wzdłuż `−k` (kierunek NE→SW dla 35°).
3. Paralaksa działa równocześnie z falą: przy ruchu kursora wszystkie kropki dostają ten sam dodatkowy offset (≤ 4,5 px), a `wavePhase`/offsety fali są niezależne od kursora.
4. `prefers-reduced-motion: reduce` → brak aktywacji canvasu/rAF, statyczna siatka CSS; `speedRadPerSec = 0` → offsety niezmienne w czasie; testy przechodzą.
5. Brak regresji: `vitest`, `tsc --noEmit`, `vite build` zielone; istniejące asercje (liczby rAF/IO, listenery, brak `style`, reguły CSS) bez osłabiania.
6. Brak zmian w publicznym API poza addytywnym rozszerzeniem `DotFieldConfig` (oraz addytywnymi polami struktury `DotField` niezbędnymi do stanu fali: `mode`, `spatialPhase`, `wavePhase`, parametry fali).

## 7. Poza zakresem

- Zmiany CSS/tokenów, nowe custom properties dla parametrów fali (parametry fali są stałymi w kodzie; możliwe w przyszłym FR).
- Usunięcie trybu `jitter`/impulsów/`globalDrift` z biblioteki (pozostają jako ścieżka `ENABLE_WAVE = false`).
- Zmiany w `src/hooks/useHeroTilt.ts` i mockupie 3D.
