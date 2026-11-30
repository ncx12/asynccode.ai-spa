# Specyfikacja funkcjonalna: Hero → Section 2 — gradientowe przejście w tło i dynamiczny odblask pod boxami

- **Branch**: `264-hero-section-2-gradientowe-przejscie-w-t`
- **Status**: Gotowa do implementacji
- **Zakres**: `src/components/Hero.tsx`, `src/styles/tokens.css`, `src/styles/sections.css`, testy w `tests/`
- **Sekcje docelowe**: `#hero` (`section.section-hero`) oraz druga sekcja w kolejności DOM — `#shift` (`section.section-shift`, komponent `src/components/TheShift.tsx`)

---

## 1. Cel biznesowy i wizualny

Obecnie granicę między sekcją Hero a drugą sekcją („The Paradigm Shift”) wyznacza twarda, szara linia 1 px (`.section-hero { border-bottom }` + `.section-shift { border-top }`, oba `var(--color-border)`). Przerywa to ciągłość wizualną strony i „ucina” animowane pole kropek Hero.

Celem jest:

1. **Usunięcie szarej linii** i zastąpienie jej płynnym przejściem `linear-gradient`, w którym tło Hero (pole kropek, scrim, poświata) stapia się z kolorem tła sekcji `#shift`, a motyw kropkowy subtelnie „przelewa się” przez szew i zanika w pierwszych ~100–200 px sekcji 2.
2. **Dodanie dynamicznego, subtelnego odblasku** (płynny, nieregularny blob świetlny) pod głównymi boxami sekcji 2 (`.shift-card` — „Synchronous AI Tools” vs „Asynchronous Software Factory”), skupionego pod wyróżnioną kartą `shift-card--async`, podkreślającego nowoczesny charakter sekcji bez obniżania czytelności tekstu.

Oba efekty muszą działać w motywie ciemnym i jasnym (`data-theme`), na desktopie i mobile, oraz respektować `prefers-reduced-motion`.

> **Rozstrzygnięcie interpretacyjne**: „druga sekcja” = `#shift` (bezpośrednio po `<Hero />` w `src/App.tsx`), a „główne boxy” = dwie karty `.shift-card`. Sekcja `#usp` (trzecia) pozostaje bez zmian.

---

## 2. Historyjki użytkownika i kryteria akceptacji

### User Story 1 — Płynne, gradientowe zlanie Hero z sekcją 2 (Priorytet: P1)

Jako odwiedzający przewijający stronę chcę, aby Hero płynnie przechodziło w kolejną sekcję bez twardej linii, tak by strona sprawiała wrażenie jednej, spójnej kompozycji.

**Kryteria akceptacji**:

1. **Given** dowolny motyw, **When** renderuje się granica `#hero` / `#shift`, **Then** reguły `.section-hero` i `.section-shift` w `src/styles/sections.css` nie deklarują `border-bottom` / `border-top`, a na styku nie jest widoczna linia 1 px.
2. **Given** Hero z aktywnym `HeroDotField` (lub statycznym fallbackiem kropek `::after`), **When** użytkownik patrzy na dolne ~`--section-blend-height` px Hero, **Then** kropki, scrim i poświata płynnie wygaszają się do koloru `var(--color-bg-soft)` (tło `#shift`) za pomocą `linear-gradient(180deg, transparent → var(--color-bg-soft))`.
3. **Given** górna krawędź `#shift`, **When** sekcja jest widoczna, **Then** pas o wysokości `--section-blend-height` wyświetla statyczny wzór kropek `var(--hero-dots)` (ten sam co w Hero, z `mix-blend-mode: var(--hero-dots-blend)`), wygaszany maską `linear-gradient(180deg, #000000 0%, transparent 100%)` — motyw kropkowy subtelnie „przechodzi” przez szew i zanika.
4. **Given** motyw jasny (`data-theme="light"`), **When** renderuje się przejście, **Then** gradient korzysta wyłącznie z tokenów motywu (`--color-bg-soft`, `--hero-dots`, `--hero-dots-blend`) i daje równie płynne przejście biel → `#f8fafc` z ciemnymi kropkami.
5. **Given** dowolna szerokość viewportu (320 px – 1920 px), **Then** wysokość przejścia skaluje się płynnie (`clamp(...)`) i nie zasłania treści Hero (CTA, `hero-arch-strip`, `hero-board-frame`) ani nagłówka `#shift`.

### User Story 2 — Subtelny, dynamiczny odblask pod kartami sekcji 2 (Priorytet: P1)

Jako odwiedzający chcę widzieć pod kartami porównania delikatny, „żywy” świetlny blob, który przyciąga wzrok do karty „Asynchronous Software Factory”, ale nie przeszkadza w czytaniu.

**Kryteria akceptacji**:

1. **Given** sekcja `#shift`, **When** się renderuje, **Then** za siatką `.shift-grid` (z-index poniżej kart, `pointer-events: none`, element dekoracyjny bez treści) widoczny jest rozmyty blob złożony z `radial-gradient` w kolorach tokenów `--shift-glow-primary` / `--shift-glow-secondary` (odcienie brandowego `#2f5bff` / `#5b7bff` jako `rgba`), wycentrowany pod kartą `.shift-card--async` (prawa kolumna na desktopie ≥ 1024 px; dolna karta na mobile < 1024 px).
2. **Given** `prefers-reduced-motion: no-preference`, **When** sekcja jest widoczna, **Then** blob powoli i płynnie „oddycha” — animacja `@keyframes shiftGlowDrift` (≥ 16 s, `ease-in-out`, `infinite alternate`) zmienia wyłącznie `transform` (translate/scale/rotate) i `opacity`, dając efekt nieregularnego rozbłysku.
3. **Given** `prefers-reduced-motion: reduce`, **Then** animacja jest wyłączona (`animation: none`), a blob pozostaje statyczny.
4. **Given** karty `.shift-card` mają nieprzezroczyste tła (`--color-bg`, `--color-bg-card`), **Then** odblask jest widoczny tylko wokół krawędzi i w szczelinie między kartami; kontrast tekstu w kartach pozostaje identyczny jak przed zmianą (WCAG AA bez regresji).
5. **Given** mobile (< 640 px), **Then** blob jest mniejszy i słabiej rozmyty (mniejszy `inset`/`filter: blur`), nie powoduje poziomego scrolla (`.section-shift { overflow: hidden }`) i nie wpływa na układ (brak zmian wymiarów kart).

### User Story 3 — Zachowanie kontraktów, wydajności i dostępności (Priorytet: P2)

Jako zespół utrzymujący landing chcę, aby nowe efekty były czysto dekoracyjne (CSS), oparte na tokenach i nie łamały istniejących kontraktów testowych.

**Kryteria akceptacji**:

1. Wszystkie nowe elementy dekoracyjne są niewidoczne dla czytników ekranu (`aria-hidden="true"` dla elementu DOM; pseudo-elementy z `content: ''`).
2. `canvas.hero-dot-field` pozostaje `firstElementChild` sekcji `#hero` (kontrakt `tests/landing-page-ui.test.tsx`).
3. Brak nowych reguł `will-change`, `perspective` i `background-attachment` poza `HERO_TILT_MEDIA_QUERY` (kontrakt `tests/hero-parallax-tilt.test.tsx`).
4. `sections.css` i `globals.css` używają wyłącznie hexów z palety monochromatycznej; kolory brandowe odblasku żyją jedynie w `tokens.css` jako `rgba(...)`.
5. Istniejące reguły `.section-hero.has-gradient`, `::before`, `::after` (w tym maski górnej krawędzi i `heroDotsDrift`) pozostają bajt-w-bajt niezmienione.
6. `npm test`, `npm run typecheck` i `npm run build` przechodzą.

---

## 3. Wymagania funkcjonalne i techniczne

- **FR-001**: Usunąć `border-bottom: 1px solid var(--color-border);` z reguły `.section-hero` oraz `border-top: 1px solid var(--color-border);` z reguły `.section-shift` w `src/styles/sections.css`.
- **FR-002**: Dodać w `src/styles/tokens.css` (`:root`) token `--section-blend-height: clamp(96px, 14vw, 192px);` (wspólny dla obu połówek przejścia).
- **FR-003**: Dodać w `src/components/Hero.tsx` dekoracyjny element `<div className="hero-section-blend" aria-hidden="true" />` umieszczony bezpośrednio po `<HeroDotField />` (przed `.hero-grid`), aby rysował się nad canvasem i pseudo-elementami (ten sam `z-index: -1`, późniejsza kolejność DOM) i pod treścią.
- **FR-004**: Reguła `.section-hero .hero-section-blend` — `position: absolute; left: 0; right: 0; bottom: 0; height: var(--section-blend-height); z-index: -1; pointer-events: none; background-image: linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%);`.
- **FR-005**: Reguła `.section-shift` — zachowuje `background-color: var(--color-bg-soft);`, dodaje `position: relative; isolation: isolate; overflow: hidden;`.
- **FR-006**: Reguła `.section-shift::before` — pas kropek przy górnej krawędzi: `content: ''; position: absolute; top: 0; left: 0; right: 0; height: var(--section-blend-height); z-index: -1; pointer-events: none; background-image: var(--hero-dots); background-size: var(--hero-dots-size); background-repeat: repeat; mix-blend-mode: var(--hero-dots-blend); opacity: var(--section-blend-dots-opacity);` + `-webkit-mask-image` / `mask-image: linear-gradient(180deg, #000000 0%, transparent 100%);`. Token `--section-blend-dots-opacity: 0.45` (statyczny, bez animacji).
- **FR-007**: Tokeny odblasku w `src/styles/tokens.css`:
  - `:root`: `--shift-glow-primary: rgba(47, 91, 255, 0.28);`, `--shift-glow-secondary: rgba(91, 123, 255, 0.18);`, `--shift-glow-blur: 64px;`, `--shift-glow-speed: 18s;`
  - `:root[data-theme='light']`: `--shift-glow-primary: rgba(47, 91, 255, 0.16);`, `--shift-glow-secondary: rgba(91, 123, 255, 0.1);`
- **FR-008**: Reguła `.shift-grid` — dodaje `position: relative; isolation: isolate;`. Reguła `.shift-card` — dodaje `position: relative; z-index: 1;` (karty nad blobem).
- **FR-009**: Reguła `.section-shift .shift-grid::before` — `content: ''; position: absolute; inset: -12% -8% -18% 30%; z-index: 0; pointer-events: none; border-radius: 42% 58% 63% 37% / 45% 40% 60% 55%;` tło złożone z dwóch `radial-gradient(...)` (primary w ~60% 55%, secondary w ~30% 70%, oba wygaszane do `transparent 70%`), `filter: blur(var(--shift-glow-blur)); opacity: 0.9; transform-origin: 60% 55%; animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate;`.
- **FR-010**: `@keyframes shiftGlowDrift` — 3 klatki (`0%`, `50%`, `100%`) z różnymi `transform: translate3d(...) scale(...) rotate(...)` (przesunięcia ≤ 6%, skala 0.92–1.08, rotacja ≤ 12°) i `opacity` 0.75–1, dające nieregularny, płynny ruch.
- **FR-011**: `@media (max-width: 1023px)` — `.section-shift .shift-grid::before { inset: 35% -10% -12% -10%; }` (blob pod dolną, wyróżnioną kartą). `@media (max-width: 639px)` — `--shift-glow-blur` zmniejszony (np. reguła `.section-shift { --shift-glow-blur: 40px; }`) i `inset: 40% -6% -8% -6%`.
- **FR-012**: `@media (prefers-reduced-motion: reduce)` — `.section-shift .shift-grid::before { animation: none; }`.
- **FR-013**: Kontrakt testowy „Gradients must only appear inside .section-hero rules” w `tests/landing-page-ui.test.tsx` zostaje rozszerzony o dozwolony prefiks `.section-shift` (gradienty wyłącznie w regułach Hero i przejścia/odblasku sekcji 2).

---

## 4. Przypadki brzegowe (Edge Cases)

- **Brak canvasu / reduced motion**: `HeroDotField` ukryty (`display: none`), działa statyczny `::after` z kropkami — blend overlay i tak wygasza dół Hero do `--color-bg-soft`; pas kropek w `#shift` jest statyczny, więc zachowanie jest spójne.
- **Desktop parallax (`background-attachment: fixed` na `::after` Hero)**: kropki Hero i kropki pasa w `#shift` nie muszą być zsynchronizowane fazowo — pas jest z założenia „echem” wzoru, wygaszanym od ~45% opacity; overlay Hero skutecznie maskuje ewentualne przesunięcie siatek na szwie.
- **`section-fade` na `#shift`**: animacja wejścia (`opacity`/`transform`) obejmuje również pseudo-elementy — przejście i odblask pojawiają się razem z sekcją, bez skoku.
- **Przełączanie motywu w locie**: wszystkie kolory przez `var(...)` → natychmiastowa aktualizacja bez JS.
- **Bardzo wąskie viewporty (320 px)**: `overflow: hidden` na `.section-shift` zapobiega poziomemu scrollowi od rozmytego blobu (ujemny `inset`).
- **Przeglądarki bez `mask-image`**: prefiks `-webkit-mask-image` + standard; w najgorszym przypadku pas kropek jest nie-wygaszony, ale ograniczony do `--section-blend-height` i `opacity` 0.45 — akceptowalna degradacja.
- **Wydajność**: animacja tylko `transform`/`opacity` jednego pseudo-elementu (kompozytor); zakaz `will-change` (kontrakt testowy) — przeglądarka i tak promuje animowany `transform`.

---

## 5. Kryteria sukcesu (Mierzalne rezultaty)

- **SC-001**: 0 deklaracji `border-top`/`border-bottom` w regułach `.section-hero` i `.section-shift`.
- **SC-002**: Wizualnie brak widocznej linii na szwie `#hero`/`#shift` w obu motywach przy 375 px, 768 px, 1440 px.
- **SC-003**: Kontrast tekstu w `.shift-card` bez zmian (tła kart nieprzezroczyste, blob pod kartami — `z-index` 0 vs 1).
- **SC-004**: Przy `prefers-reduced-motion: reduce` brak jakiejkolwiek animacji nowych elementów.
- **SC-005**: Brak poziomego scrolla (`document.documentElement.scrollWidth === clientWidth`) przy 320 px.
- **SC-006**: Pełny zestaw testów (`npm test`), `npm run typecheck`, `npm run build` — zielone.
