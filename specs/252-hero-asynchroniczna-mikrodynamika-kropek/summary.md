# Summary: Hero — asynchroniczna mikrodynamika kropek (canvas)

Branch: `252-hero-asynchroniczna-mikrodynamika-kropek`  
Zadania zrealizowane: **T001**, **T002**

---

## Stan realizacji zadań

| Zadanie | Status | Pliki |
|---|---|---|
| T001 — Czysta logika symulacji | ✅ Zrealizowane | `src/lib/heroDotSimulation.ts`, `tests/hero-dot-simulation.test.ts` |
| T002 — Komponent, CSS, tokeny, integracja | ✅ Zrealizowane | `src/components/HeroDotField.tsx`, `src/styles/sections.css`, `src/styles/tokens.css`, `src/components/Hero.tsx`, `src/lib/heroDotSimulation.ts` |
| T003 — Testy komponentu | ⬜ Do realizacji | `tests/hero-dot-field.test.tsx` |
| T004 — Regresja i walidacja końcowa | ⬜ Do realizacji | — |

---

## T002 — Szczegóły implementacji

### `src/components/HeroDotField.tsx` (nowy plik)

Komponent React montowany jako pierwsze dziecko `<section id="hero">`. Renderuje `<canvas className="hero-dot-field" aria-hidden="true">` bez żadnych atrybutów `style`.

**Kolejność wczesnych wyjść w `useEffect`** (kluczowe dla izolacji od istniejących testów):
1. `canvas === null || area === null` → return
2. `typeof window.matchMedia !== 'function'` → return
3. `typeof window.IntersectionObserver !== 'function'` → return
4. `canvas.getContext('2d')` → opakowane w `try/catch` (jsdom rzuca błąd zamiast zwracać null) → return gdy `ctx === null`
5. Dopiero potem: `window.matchMedia(HERO_TILT_MEDIA_QUERY)` + `addEventListener('change', ...)`

Dzięki tej kolejności istniejące testy (`hero-parallax-tilt.test.tsx`) nie widzą żadnych nowych observerów ani nasłuchów `mousemove` — w jsdom `getContext` rzuca, komponent wychodzi wcześnie.

**`activate()` / `deactivate()`:**
- `activate()`: ustawia `area.dataset['dotField'] = 'active'` (atrybut `data-dot-field="active"`), tworzy `IntersectionObserver` (pauza poza viewportem), opcjonalnie `ResizeObserver` (guard `typeof ResizeObserver === 'function'`), nasłuchy `visibilitychange` na `document`, `mousemove` passive + `mouseleave` na sekcji.
- `deactivate()`: cancel rAF, `disconnect()` IO/RO, usunięcie wszystkich nasłuchów, `clearRect`, usunięcie `data-dot-field`.
- Pełny StrictMode-safe cleanup w funkcji zwrotnej `useEffect`.

**Pętla rAF (`tick`):**
- Cap 60 FPS (`MIN_FRAME_MS = 1000/60`).
- DPR skalowany przez `Math.min(devicePixelRatio, 2)`.
- Symulacja: `stepDots` (OU 2D, clamp ±6 px) + `stepPulses` (Poisson λ=1.2/s).
- Paralaksa kursora: wygładzanie wykładnicze ~180 ms, `n · HERO_TILT_MAX_DEG · PARALLAX_PX_PER_DEG` (max ±4.5 px), `mouseleave` zeruje cele natychmiast.
- Globalny dryf: `globalDrift(tMs/1000, { amplitude: 8, period: 56, phase: 0 })`.

**Batch draw:**
- Jeden `beginPath` / `fill` dla wszystkich kropek bez aktywnego pulsu.
- Do 8 osobnych `beginPath`/`arc`/`fill` dla pulsujących kropek z indywidualną alfą i promieniem.

**Paralaksa i bounds:**
- `getBoundingClientRect()` cache'owany (odświeżany przy `syncSize` — resize/IO), nie per klatka.
- Cel paralaksy obliczany per tick z cache'owanych granic.

### `src/styles/sections.css` (rozszerzony)

Dodane po bloku `HERO_TILT_MEDIA_QUERY` z `::after`:

```css
.section-hero[data-dot-field='active']::after {
  opacity: 0;
  animation: none;
}

.section-hero .hero-dot-field {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);
  mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);
}

@media (prefers-reduced-motion: reduce) {
  .section-hero .hero-dot-field {
    display: none;
  }
}
```

**Kluczowe decyzje CSS:**
- Selektor `.section-hero .hero-dot-field` (nie `.hero-dot-field`) — wymagane przez istniejący test `landing-page-ui.test.tsx`, który sprawdza, że `linear-gradient` pojawia się wyłącznie w selektorach zaczynających się od `.section-hero`.
- Brak `will-change` (wymóg NFR-4 i asercje `hero-parallax-tilt.test.tsx`).
- Brak komentarzy blokowych bezpośrednio przed regułami zawierającymi gradienty — parser CSS w testach (regex `([^{}]+)\{...gradient...\}`) włącza tekst komentarza do grupy selektora z powodu nietrywialnego parsowania.
- `display: none` w `prefers-reduced-motion: reduce` jako mechanizm zabezpieczający (canvas wyłączony, warstwa CSS `::after` pozostaje widoczna).

### `src/styles/tokens.css` (rozszerzony)

Dodane tokeny konfiguracyjne:
```css
--hero-dot-field-color: #ffffff;
--hero-dot-field-alpha: 0.2;
--hero-dot-field-radius: 1.25;
--hero-dot-field-gap: var(--hero-dots-size);
```

### `src/components/Hero.tsx` (zmodyfikowany minimalnie)

Dodany import `HeroDotField` i jeden element `<HeroDotField areaRef={sectionRef} />` jako pierwsze dziecko `<section>`. Cała reszta struktury, copy i logika bez zmian.

### `src/lib/heroDotSimulation.ts` (rozszerzony o eksporty)

Dodane stałe eksportowane wymagane przez `HeroDotField.tsx`:
```ts
export const PARALLAX_PX_PER_DEG = 1.5;
export const PULSE_ALPHA_BOOST = 0.4;
export const PULSE_RADIUS_BOOST_PX = 0.5;
```

---

## Wyniki testów po implementacji T002

```
Test Files  4 passed (4)
     Tests  26 passed (26)
```

Wszystkie pre-existing testy przechodzą bez modyfikacji:
- `tests/hero-dot-simulation.test.ts` (6 testów) — ✅
- `tests/hero-parallax-tilt.test.tsx` (8 testów) — ✅ (komponent wychodzi wcześnie przed IO/rAF w jsdom)
- `tests/landing-page-ui.test.tsx` (7 testów) — ✅
- `tests/project-setup.test.ts` (5 testów) — ✅

TypeScript: brak nowych błędów kompilacji w plikach produkcyjnych (pre-existing: `Hero.tsx:17`, `vite.config.ts:2`, `hero-parallax-tilt.test.tsx:534`).

---

### Co zostało naprawione i dodane

**Nowy komponent `src/components/HeroDotField.tsx`:**
- Canvas overlay z `aria-hidden="true"`, `className="hero-dot-field"`, bez żadnych atrybutów `style`.
- Tryb aktywacji wyłącznie gdy matchuje `HERO_TILT_MEDIA_QUERY` (desktop + hover + fine pointer + prefers-reduced-motion: no-preference) ORAZ dostępne jest `IntersectionObserver` ORAZ `canvas.getContext('2d')` zwraca kontekst.
- Pętla rAF z capem 60 FPS i DPR ≤ 2: `stepDots` (Ornstein–Uhlenbeck 2D, clamp ±6 px), `stepPulses` (Poisson λ=1.2/s, pula 8 impulsów), globalny dryf sinusoidalny (A=8 px, T=56 s), paralaksa kursora z wygładzaniem ~180 ms (max ±4.5 px).
- Batch draw: jeden `beginPath/fill` dla bazy + do 8 osobnych dla impulsów z podbitą alfą (+40%) i promieniem (+0.5 px).
- Automatyczna pauza: `IntersectionObserver` (poza viewportem) + Page Visibility API (`visibilitychange`).
- `ResizeObserver` (z guardem dostępności API) odświeża wymiary canvasu i przebudowuje siatkę.
- Pełny cleanup StrictMode-safe: cancel rAF, `disconnect` IO/RO, usunięcie nasłuchów `mousemove`, `mouseleave`, `visibilitychange`, MQ `change`.
- Wczesne wyjście w jsdom (getContext rzuca błąd): `try/catch` wokół `getContext('2d')` gwarantuje brak wycieków observerów/nasłuchów.

**Rozszerzony `src/styles/sections.css`:**
- `.section-hero[data-dot-field='active']::after { opacity:0; animation:none; }` — ukrywa CSS `::after` gdy canvas jest aktywny (brak podwójnej warstwy kropek).
- `.section-hero .hero-dot-field` — `position:absolute; inset:0; z-index:-1; pointer-events:none; mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);` — ta sama maska 96 px co `::after`, bez `will-change`.
- `@media (prefers-reduced-motion: reduce) { .section-hero .hero-dot-field { display:none; } }` — pas bezpieczeństwa dla RMW.

**Rozszerzony `src/styles/tokens.css`:**
- `--hero-dot-field-color: #ffffff`, `--hero-dot-field-alpha: 0.2`, `--hero-dot-field-radius: 1.25`, `--hero-dot-field-gap: var(--hero-dots-size)` — konfiguracja przez CSS custom properties.

**Rozszerzony `src/lib/heroDotSimulation.ts`:**
- Wyeksportowane stałe: `PARALLAX_PX_PER_DEG = 1.5`, `PULSE_ALPHA_BOOST = 0.4`, `PULSE_RADIUS_BOOST_PX = 0.5` — kanoniczne źródło prawdy dla parametrów impulsu i paralaksy.

**Zmodyfikowany `src/components/Hero.tsx`:**
- Dodany import `HeroDotField` i `<HeroDotField areaRef={sectionRef} />` jako pierwsze dziecko `<section>` — jedyna zmiana w pliku.

**Naprawione subtelności:**
- Selektor CSS `.section-hero .hero-dot-field` (nie `.hero-dot-field`) zapobiega naruszeniu asercji testu sprawdzającego, że `linear-gradient` w CSS pojawia się wyłącznie w kontekście `.section-hero`.
- Brak komentarzy blokowych bezpośrednio poprzedzających reguły z gradientami (parser testów włącza je do tekstu selektora przez regex na surowym CSS).
- `try/catch` wokół `canvas.getContext('2d')` zamiast samego sprawdzenia `!== null` — jsdom rzuca błąd zamiast zwracać null, co uniemożliwiałoby wczesne wyjście.
