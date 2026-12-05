# Implementation Plan: Quality Gate — przebudowa świetlnych odblasków

**Branch**: `368-quality-gate-przebudowa-swietlnych-odbla` | **Spec**: `specs/368-quality-gate-przebudowa-swietlnych-odbla/spec.md`

## Podsumowanie techniczne

Przenosimy dekorację z `header.section-header` na poziom `section#quality`, według wzorca `.how-backdrop` z `src/components/HowItWorks.tsx`. To absolutna warstwa tła z `z-index: -1` w sekcji z `isolation: isolate` i `overflow: clip`. Krótki pasek 88 px z `overflow: hidden` zastępujemy dużą warstwą wygaszaną maskami. Zwiększamy amplitudę paralaksy z 16 px do nazwanej stałej 96 px. Nie dodajemy nowych zależności, hooków ani komponentów.

## Drabinka Reuse-First

| Potrzeba | Decyzja | Moduł |
|---|---|---|
| Paralaksa scrolla | **Reużycie bez zmian** (hook ma już clamp, rAF, IO, reduced motion i cleanup) | `src/hooks/useScrollParallax.ts` |
| Amplituda | **Rozszerzenie**: nowa stała `QUALITY_GLARE_SCROLL_PARALLAX_PX = 96` obok `SHIFT_GLOW_SCROLL_PARALLAX_PX` i `HOW_GRID_SCROLL_PARALLAX_PX` oraz aktualizacja komentarza kalibracji | `src/lib/parallax.ts` (36 linii) |
| Warstwa tła sekcji | **Wzorzec** z `.section-how` / `.how-backdrop` (`isolation`, `overflow: clip`, `inset: calc(-1 * var(--space-128))`) | `src/styles/sections.css` (tylko jako referencja) |
| Plamy i kropki | Natywne CSS: `radial-gradient`, `mask-image`, tokeny `--color-accent-*-soft` z `src/styles/tokens.css` | `src/styles/sections-flow.css` |
| Komponent | **Modyfikacja JSX**: przeniesienie dekoracji i zmiana amplitudy | `src/components/QualityGate.tsx` |

Nie powstaje nowy plik ani abstrakcja (Rule of Three). `useScrollParallax` zostaje bez zmian.

## Rozmiar plików (filar 8)

- `src/styles/sections.css` ma 3886 linii (God-file). **Nie dopisujemy do niego niczego.**
- `src/styles/sections-flow.css` ma 604 linie. Tam już są reguły `.section-quality`, więc tam podmieniamy blok `.quality-glare*` (linie ok. 92–163) i dopisujemy regułę w istniejącym `@media (forced-colors: active)`. Plik zmieni rozmiar o kilkadziesiąt linii i pozostanie poniżej progu.
- `src/components/QualityGate.tsx` i `src/lib/parallax.ts` są małe.

## Projekt DOM

```tsx
<section id="quality" ref={sectionRef} className="section-quality section-pad section-fade" ...>
  <div className="quality-backdrop" aria-hidden="true">
    <div className="quality-backdrop-motion" ref={backdropRef} />
  </div>
  <div className="container">
    <header className="section-header">…bez dekoracji…</header>
    <div className="quality-layout">…</div>
  </div>
</section>
```

Wywołanie: `useScrollParallax(sectionRef, backdropRef, QUALITY_GLARE_SCROLL_PARALLAX_PX, { onlyWhileVisible: true })`.

## Projekt CSS (`src/styles/sections-flow.css`)

1. Reguła `.section-quality` jest wydzielona z grupy `.section-quality, .section-proof`. `border-top` zostaje w grupie, a osobna reguła dostaje `position: relative; isolation: isolate; overflow: clip;`. Usuwamy `position: relative` z `.section-quality .section-header` (nie jest już potrzebne). `.section-quality .quality-layout { position: relative; }` może zostać.
2. `.section-quality .quality-backdrop` (wrapper statyczny):
   - `position: absolute; inset: 0 0 auto; height: min(100%, 1200px); z-index: -1; pointer-events: none;`
   - pionowa maska wygaszająca, bez `overflow`: `mask-image: linear-gradient(to bottom, transparent 0, #000 12%, #000 55%, transparent 100%)` z prefiksem `-webkit-`,
   - zmienne `--quality-glare-opacity: 0.7` (dark) i `0.5` dla `:root[data-theme='light'] .section-quality .quality-backdrop`.
3. `.section-quality .quality-backdrop-motion` (cel paralaksy):
   - `position: absolute; inset: calc(-1 * var(--space-128)) 0;` daje pionowy zapas 128 px przy amplitudzie 96 px,
   - `opacity: var(--quality-glare-opacity)`,
   - `background-image` z 2–3 warstwami `radial-gradient(ellipse … at X% Y%, var(--color-accent-brand-soft) / --color-accent-info-soft …, transparent 70%)`. Lewa plama jest ok. 22% / 30%, prawa ok. 75% / 42%, opcjonalna środkowa ok. 50% / 20%. Brak `filter: blur`, żeby nie rozmywać kropek. Miękkość dają same gradienty.
4. `.section-quality .quality-backdrop-motion::before, ::after` to siatki kropek:
   - `content: ''; position: absolute; inset: 0;` z `background: radial-gradient(circle, var(--glare-dot) 0.8px, transparent 1.2px) 0 0 / 12px 12px`,
   - `::before` ma `--glare-dot: var(--color-accent-brand)` i maskę radialną wokół lewej plamy,
   - `::after` ma `--glare-dot: var(--color-accent-info)` i maskę radialną wokół prawej plamy,
   - nieprzezroczystość kropek jest umiarkowana (np. `opacity: 0.55`), żeby nie konkurowały z tekstem.
5. Ruch: `@media (prefers-reduced-motion: no-preference) { .section-quality .quality-backdrop-motion { transform: translate3d(0, var(--scroll-parallax-y, 0px), 0); } }`. Reguła bazowa nie ma `transform`, `transition` ani `will-change`.
6. `@media (width < 768px)`: wrapper ma niższą wysokość (`height: min(100%, 900px)`). Plamy są przestawione pionowo (lewa u góry, prawa niżej, na wysokości kart), a `opacity` obniżona przez zmienną. Znika selektor `::after { display: none }` z poprzedniej wersji.
7. `@media (forced-colors: active)`: dopisać `.section-quality .quality-backdrop { display: none; }` w istniejącym bloku na końcu pliku.

Karty (`.review-card`, `.how-window`) są w `.container` nad warstwą `z-index: -1`, więc zachowują tło i kontrast. Dekoracja jest absolutna, więc CLS = 0. `overflow: clip` na sekcji blokuje poziomy scroll i nie psuje `position: sticky` w `.quality-live`. Ten sam wzorzec działa w `.section-how`.

## Blast Radius

- `src/hooks/useScrollParallax.ts` (5 konsumentów) **nie jest modyfikowany**, więc nie ma ryzyka dla `TheShift` i `HowItWorks`.
- `src/lib/parallax.ts` (11 konsumentów): dochodzi tylko nowy eksport, istniejące wartości się nie zmieniają. Regresję obejmuje `tests/parallax.test.ts`.
- `src/components/QualityGate.tsx` (3 konsumentów: `App.tsx` i testy): zmienia się kontrakt DOM dekoracji. Trzeba zaktualizować `tests/scroll-parallax.test.tsx` (helper `renderQualityGate` i blok `describe('Quality Gate scroll parallax')`). Należy sprawdzić, że `tests/sales-sections.test.tsx`, `tests/page-architecture.test.tsx` i `tests/landing-page-ui.test.tsx` nie zależą od `.quality-glare`. Grep pokazuje, że nie zależą, ale trzeba to potwierdzić uruchomieniem.
- `src/styles/sections-flow.css`: zmiana dotyczy tylko selektorów `.section-quality …` i grupy `.section-quality, .section-proof`. `border-top` dla `.section-proof` musi pozostać.

## Testy

`tests/scroll-parallax.test.tsx`:

- helper `renderQualityGate` szuka `section#quality > .quality-backdrop > .quality-backdrop-motion` i asercją sprawdza brak `.quality-glare` w `header.section-header`,
- istniejące testy zachowania (widoczność, reduced motion, cleanup) przechodzą na nowy cel. Asercje wartości przeliczamy dla 96 px: np. `top: 500, height: 400, vh: 800` daje `-48px`, a `top: -100` daje `48px` zamiast `8`,
- test `QUALITY_GLARE_SCROLL_PARALLAX_PX === 96` i clamp ±96 px przy skrajnych pozycjach,
- test kontraktu CSS: `.section-quality` ma `isolation: isolate` i `overflow: clip`. Wrapper ma `position: absolute`, `z-index: -1` i `pointer-events: none`, a nie ma `overflow: hidden` ani `height: 88px`. Motion ma `inset` z `--space-128`, a bazowa reguła nie ma `transform`. Reguła w `SCROLL_PARALLAX_MEDIA_QUERY` używa `translate3d(0, var(--scroll-parallax-y, 0px), 0)`. Są `radial-gradient` w tle i pseudo-elementach, override dla light theme oraz `display: none` w `(forced-colors: active)`,
- test a11y (aria-hidden, brak fokusu, brak dzieci w motion) przechodzi na nowe klasy.

Bramki: `npm run typecheck` (lub `tsc --noEmit`), `npm run lint`, `npx vitest run`.
