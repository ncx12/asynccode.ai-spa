# Plan implementacji technicznej: Hero → Section 2 — gradientowe przejście w tło i dynamiczny odblask pod boxami

- **Branch**: `264-hero-section-2-gradientowe-przejscie-w-t`
- **Specyfikacja**: `specs/264-hero-section-2-gradientowe-przejscie-w-t/spec.md`
- **Zadania**: `specs/264-hero-section-2-gradientowe-przejscie-w-t/tasks.md`

---

## 1. Kontekst techniczny

- **Stack**: React 18 + TypeScript + Vite, czysty CSS (tokeny w `src/styles/tokens.css`, reguły sekcji w `src/styles/sections.css`), testy Vitest + JSDOM (asercje kontraktów CSS przez `readFileSync` + regex/`parseCssRules`).
- **Stan obecny szwu**: `.section-hero { border-bottom: 1px solid var(--color-border); }` oraz `.section-shift { border-top: 1px solid var(--color-border); }` → podwójna linia 1 px (zlewa się w jedną szarą kreskę).
- **Warstwy tła Hero** (wszystkie `z-index: -1` w kontekście `isolation: isolate`): `canvas.hero-dot-field` (pierwsze dziecko), `::before` (noise + scrim + radial + conic), `::after` (statyczny/animowany wzór kropek, ukrywany przy `data-dot-field='active'`). Wszystkie mają maskę górnej krawędzi; dolna krawędź jest twarda.
- **Sekcja 2**: `TheShift` (`#shift`, `.section-shift`, tło `var(--color-bg-soft)` — `#09090b` w dark, `#f8fafc` w light), siatka `.shift-grid` z dwiema kartami `.shift-card` / `.shift-card--async` o nieprzezroczystych tłach.
- **Decyzja**: implementacja **wyłącznie w CSS** + jeden dekoracyjny `<div>` w Hero. Bez JS, bez nowego komponentu, bez canvasu — KISS, zero wpływu na budżet klatki `HeroDotField`.

## 2. Zgodność z Konstytucją Architekta (Constitution Check)

| Filar | Realizacja |
|---|---|
| 1. Code-Graph-First | Zidentyfikowano `src/App.tsx` (kolejność sekcji), `src/components/Hero.tsx` (hub, 3 konsumentów), `src/components/TheShift.tsx`, `src/styles/*.css` oraz kontrakty w `tests/landing-page-ui.test.tsx` i `tests/hero-parallax-tilt.test.tsx`. |
| 2. Reuse-First / DRY | Reużycie istniejących tokenów `--hero-dots`, `--hero-dots-size`, `--hero-dots-blend`, `--color-bg-soft` oraz brandowej palety `rgba(47, 91, 255, …)` / `rgba(91, 123, 255, …)` znanej z `--hero-bg-start/end`. Brak nowych komponentów — `TheShift.tsx` nie wymaga zmian (blob jako `::before` na `.shift-grid`). |
| 3. SOLID/KISS | Rozdział: tokeny (`tokens.css`) ↔ reguły prezentacji (`sections.css`) ↔ markup dekoracyjny (`Hero.tsx`) ↔ testy. Każde zadanie dotyka jednej warstwy. |
| 4. Blast Radius | `Hero.tsx` ma 3 konsumentów (App + 2 testy) — dodany element nie zmienia `firstElementChild`, nie ma treści, `aria-hidden`. Testy kontraktów CSS aktualizowane jawnie (T005). |
| 5. Specification-Only | Etap `specify` tworzy wyłącznie artefakty w `specs/264-…/`. |
| 6. Clarification Discipline | Jedyna niejednoznaczność („druga sekcja”, „USP / kluczowe feature'y”) rozstrzygnięta na podstawie kolejności DOM w `App.tsx`: sekcja 2 = `#shift`, boxy = `.shift-card`. |

## 3. Mapa modułów z Code Graphu (Reuse / Extend / Untouched)

| Plik | Akcja | Uzasadnienie |
|---|---|---|
| `src/styles/tokens.css` | **Extend** | Nowe tokeny: `--section-blend-height`, `--section-blend-dots-opacity`, `--shift-glow-primary`, `--shift-glow-secondary`, `--shift-glow-blur`, `--shift-glow-speed` (+ nadpisania light). |
| `src/styles/sections.css` | **Extend/Modify** | Usunięcie borderów, reguły `.hero-section-blend`, `.section-shift::before`, `.shift-grid::before`, `@keyframes shiftGlowDrift`, media queries. |
| `src/components/Hero.tsx` | **Extend** | Jeden dekoracyjny `<div className="hero-section-blend" aria-hidden="true" />`. |
| `src/components/TheShift.tsx` | Untouched | Wszystko realizowane przez CSS na istniejących klasach. |
| `src/components/HeroDotField.tsx`, `src/lib/heroDotSimulation.ts`, `src/hooks/useHeroTilt.ts` | Untouched | Brak zmian logiki animacji kropek. |
| `tests/landing-page-ui.test.tsx` | **Modify** | Rozszerzenie dozwolonych prefiksów gradientów o `.section-shift`; nowe asercje kontraktu przejścia i odblasku. |
| `tests/hero-parallax-tilt.test.tsx` | Untouched (weryfikacja) | Kontrakt `will-change`/`perspective`/`background-attachment` musi dalej przechodzić — nowe reguły ich nie używają. |

## 4. Szczegółowy projekt techniczny

### 4.1 Tokeny (`src/styles/tokens.css`)

W `:root` (sekcja hero/kropek lub nowa sekcja komentarza `/* ── Przejście Hero → Shift i odblask ── */`):

```css
--section-blend-height: clamp(96px, 14vw, 192px);
--section-blend-dots-opacity: 0.45;
--shift-glow-primary: rgba(47, 91, 255, 0.28);
--shift-glow-secondary: rgba(91, 123, 255, 0.18);
--shift-glow-blur: 64px;
--shift-glow-speed: 18s;
```

W `:root[data-theme='light']`:

```css
--shift-glow-primary: rgba(47, 91, 255, 0.16);
--shift-glow-secondary: rgba(91, 123, 255, 0.1);
```

Bez nowych literałów hex (kontrakt `tokensHexPalette`).

### 4.2 Przejście Hero → Shift (`src/styles/sections.css` + `src/components/Hero.tsx`)

1. `.section-hero` — usunąć linię `border-bottom: 1px solid var(--color-border);`. Reszta reguły bez zmian.
2. `Hero.tsx` — po `<HeroDotField areaRef={sectionRef} />` dodać `<div className="hero-section-blend" aria-hidden="true" />`. Kolejność DOM zapewnia, że element (z-index -1) maluje się nad canvasem i pseudo-elementami Hero, ale pod treścią (`.hero-grid` nie jest pozycjonowany z ujemnym z-index; `.hero-visual` ma `z-index: 1`).
3. Nowa reguła (po bloku `.section-hero .hero-dot-field` i jego reduced-motion):

```css
.section-hero .hero-section-blend {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: var(--section-blend-height);
  z-index: -1;
  pointer-events: none;
  background-image: linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%);
}
```

4. `.section-shift` — usunąć `border-top`, dodać `position: relative; isolation: isolate; overflow: hidden;` (zachować `background-color: var(--color-bg-soft);` — kontrakt testu motywu).
5. `.section-shift::before` (pas kropek-echo):

```css
.section-shift::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: var(--section-blend-height);
  z-index: -1;
  pointer-events: none;
  background-image: var(--hero-dots);
  background-size: var(--hero-dots-size);
  background-repeat: repeat;
  mix-blend-mode: var(--hero-dots-blend);
  opacity: var(--section-blend-dots-opacity);
  -webkit-mask-image: linear-gradient(180deg, #000000 0%, transparent 100%);
  mask-image: linear-gradient(180deg, #000000 0%, transparent 100%);
}
```

Uwaga: reguła zawiera `linear-gradient(` → selektor musi zaczynać się od `.section-shift` (T005 rozszerza kontrakt).

### 4.3 Dynamiczny odblask pod kartami (`src/styles/sections.css`)

```css
.shift-grid { /* istniejące + */ position: relative; isolation: isolate; }
.shift-card { /* istniejące + */ position: relative; z-index: 1; }

.section-shift .shift-grid::before {
  content: '';
  position: absolute;
  inset: -12% -8% -18% 30%;
  z-index: 0;
  pointer-events: none;
  border-radius: 42% 58% 63% 37% / 45% 40% 60% 55%;
  background-image:
    radial-gradient(ellipse 60% 55% at 62% 50%, var(--shift-glow-primary) 0%, transparent 70%),
    radial-gradient(ellipse 45% 50% at 28% 72%, var(--shift-glow-secondary) 0%, transparent 70%);
  filter: blur(var(--shift-glow-blur));
  opacity: 0.9;
  transform-origin: 60% 55%;
  animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate;
}

@keyframes shiftGlowDrift {
  0%   { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); opacity: 0.85; }
  50%  { transform: translate3d(-4%, 3%, 0) scale(1.08) rotate(8deg); opacity: 1; }
  100% { transform: translate3d(3%, -2%, 0) scale(0.94) rotate(-6deg); opacity: 0.75; }
}
```

- Karty mają nieprzezroczyste tła → blob widoczny jako odblask wokół krawędzi i w `gap` — czytelność bez zmian.
- **Responsywność** — dopisać do istniejących bloków `@media (max-width: 1023px)` i `@media (max-width: 639px)` tuż pod regułami `.shift-grid`/`.shift-card`:
  - `≤1023px`: `.section-shift .shift-grid::before { inset: 35% -10% -12% -10%; }` (karty w jednej kolumnie, async jest dolna).
  - `≤639px`: `.section-shift { --shift-glow-blur: 40px; }` oraz `.section-shift .shift-grid::before { inset: 40% -6% -8% -6%; }`.
- **Reduced motion** — nowy blok `@media (prefers-reduced-motion: reduce) { .section-shift .shift-grid::before { animation: none; } }` umieszczony bezpośrednio po `@keyframes shiftGlowDrift`.
- **Zakazy**: brak `will-change`, `perspective`, `background-attachment` (kontrakt `tests/hero-parallax-tilt.test.tsx`); brak nowych hexów poza `#000000` w masce (dozwolony monochrom).

### 4.4 Testy (`tests/landing-page-ui.test.tsx`)

1. W bloku „Gradients must only appear inside .section-hero rules” zmienić warunek na `selector.startsWith('.section-hero') || selector.startsWith('.section-shift')` i komunikat na „outside .section-hero/.section-shift rules”.
2. Nowy test `it('blends Hero into #shift without a border seam and renders a reduced-motion-safe glow under shift cards', ...)`:
   - DOM: `#hero .hero-section-blend[aria-hidden="true"]` istnieje i jest pusty; `heroSection.firstElementChild` to wciąż canvas.
   - CSS: reguły `.section-hero {…}` i `.section-shift {…}` nie zawierają `border-bottom`/`border-top`; `.section-shift` zawiera `background-color: var(--color-bg-soft);`, `isolation: isolate;`, `overflow: hidden;`.
   - `.section-hero .hero-section-blend` zawiera `height: var(--section-blend-height);`, `pointer-events: none;` i `linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%)`.
   - `.section-shift::before` zawiera `background-image: var(--hero-dots);`, `mix-blend-mode: var(--hero-dots-blend);`, `mask-image: linear-gradient(`.
   - `.section-shift .shift-grid::before` zawiera `pointer-events: none;`, `radial-gradient(`, `var(--shift-glow-primary)`, `filter: blur(var(--shift-glow-blur));`, `animation: shiftGlowDrift`; `.shift-card` zawiera `z-index: 1;`.
   - `@keyframes shiftGlowDrift` istnieje i nie animuje właściwości layoutowych (`width|height|top|left|inset|margin|padding`).
   - Blok `@media (prefers-reduced-motion: reduce)` zawiera `.section-shift .shift-grid::before { animation: none; }`.
   - `tokens.css`: `--section-blend-height: clamp(`, `--shift-glow-primary`/`--shift-glow-secondary` w `:root` i w `:root[data-theme='light']`.

## 5. Analiza Blast Radius i strategia regresji testów

| Obszar | Ryzyko | Mitigacja |
|---|---|---|
| `tests/landing-page-ui.test.tsx` — kontrakt gradientów tylko w `.section-hero` | Złamany przez nowe reguły `.section-shift*` | Świadome rozszerzenie kontraktu (T005). |
| Kontrakt `firstElementChild === canvas` | Złamany, gdyby blend wstawić przed canvasem | Element dodawany **po** `<HeroDotField />`. |
| Regexy `.section-hero.has-gradient{,::before,::after}` | Zmiana bajtów reguł | Reguły nietknięte; nowa reguła ma inny selektor (`.section-hero .hero-section-blend`). |
| Hex palette (`sections.css` monochrom, `tokens.css` paleta) | Nowy kolor hex | Kolory brandowe tylko jako `rgba` w tokenach; w `sections.css` jedynie `#000000`. |
| `tests/hero-parallax-tilt.test.tsx` (`will-change`/`perspective`/`background-attachment`) | Pokusa dodania `will-change` | Zakaz udokumentowany w T003. |
| `.section-fade` na `#shift` (transform) | Pseudo-elementy animują się razem z sekcją | Zachowanie pożądane. |
| `.shift-card { position: relative; z-index: 1 }` | Stacking contextu kart | Brak innych pozycjonowanych dzieci kart; brak wpływu na layout. |
| `.section-shift { overflow: hidden }` | Przycięcie focus ringów kart przy krawędziach | Karty są w `.container` z paddingiem `--container-pad-x` ≥ 16 px; outline 2–3 px mieści się. |

Weryfikacja końcowa: `npm test`, `npm run typecheck`, `npm run build` + ręczny przegląd 375/768/1440 px w obu motywach i z `prefers-reduced-motion`.

## 6. Struktura plików artefaktów i kodu docelowego

```
specs/264-hero-section-2-gradientowe-przejscie-w-t/
├── spec.md
├── plan.md
└── tasks.md
src/
├── components/Hero.tsx          (extend: .hero-section-blend)
└── styles/
    ├── tokens.css               (extend: blend + glow tokens)
    └── sections.css             (modify: borders, blend, shift ::before, glow, keyframes, media)
tests/
└── landing-page-ui.test.tsx     (modify: gradient-prefix contract + new transition/glow test)
```
