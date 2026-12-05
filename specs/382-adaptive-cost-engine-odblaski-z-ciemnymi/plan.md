# Plan (Lite): odblaski z ciemnymi kropkami w tle #cost-control

## Reuse (Code Graph)
- `src/hooks/useScrollParallax.ts` — `useScrollParallax(sectionRef, targetRef, px, { onlyWhileVisible: true })`, bez zmian.
- `src/lib/parallax.ts` (HUB, 13 importów, 39 linii) — tylko nowa stała + komentarz kalibracji; brak zmian API.
- Wzorzec CSS `.section-quality .quality-backdrop(-motion)` w `src/styles/sections-flow.css` (616 linii) — kopiujemy
  geometrię (wrapper z maską liniową + motion z `inset: calc(-1 * var(--space-128)) 0` + `::before/::after` kropki).
- Tokeny motywu w `src/styles/tokens.css` (`:root` / `:root[data-theme='light']`).

## Zmiany (Before -> After)
1. `src/lib/parallax.ts`: + `export const COST_GLARE_SCROLL_PARALLAX_PX = 72;` (mniej niż Quality 96 → subtelniej).
2. `src/components/AdaptiveCostEngine.tsx`:
   - Before: `<section id="cost-control" className=...>` bez ref, pierwsze dziecko `.container`.
   - After: `sectionRef = useRef<HTMLElement>(null)`, `backdropRef = useRef<HTMLDivElement>(null)`,
     `useScrollParallax(sectionRef, backdropRef, COST_GLARE_SCROLL_PARALLAX_PX, { onlyWhileVisible: true })`;
     pierwsze dziecko sekcji: `<div className="cost-backdrop" aria-hidden="true"><div className="cost-backdrop-motion" ref={backdropRef} /></div>`.
     `className` sekcji bez zmian.
3. `src/styles/tokens.css`: nowe tokeny `--cost-glare-tint` (jasna plama: dark ≈ `rgba(255,255,255,0.07)`,
   light ≈ `rgba(255,255,255,0.85)`), `--cost-glare-dot` (dark ≈ `rgba(0,0,0,0.7)`, light ≈ `rgba(15,23,42,0.28)`),
   `--cost-glare-opacity` (dark 0.6, light 0.45).
4. `src/styles/sections-flow.css` (nowy blok po Quality Gate, ~60 linii → ~680 < 800):
   - `.section-cost-engine { position: relative; isolation: isolate; overflow: clip; }`
   - `.section-cost-engine .cost-backdrop` — `absolute; inset: 0; z-index: -1; pointer-events: none;` maska liniowa
     (`transparent 0, #000 14%, #000 80%, transparent 100%`).
   - `.cost-backdrop-motion` — pozycje `--cost-glare-a: 18% 26%`, `--cost-glare-b: 80% 64%`; 2× radial-gradient
     z `--cost-glare-tint` + lekki `--color-accent-brand-soft`; `opacity: var(--cost-glare-opacity)`.
   - `::before/::after` — `radial-gradient(circle, var(--cost-glare-dot) 0.8px, transparent 1.2px) 0 0 / 12px 12px`,
     `opacity: 0.45`, maska radialna per odblask (`#000 10%, transparent 68%`).
   - `@media (prefers-reduced-motion: no-preference)` → `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0)`.
   - `@media (width < 768px)` → pozycje 30% 22% / 70% 70%, `opacity: calc(var(--cost-glare-opacity) * 0.75)`.
   - W istniejącym `@media (forced-colors: active)` (L602) → `.section-cost-engine .cost-backdrop { display: none; }`.
5. `src/styles/cost-engine.css` — BEZ ZMIAN (test zakazuje gradientów; `.cost-control-dots` nietknięte).

## Blast radius
- `parallax.ts`: dodanie eksportu — konsumenci bez zmian; asercja wartości w `tests/scroll-parallax.test.tsx`.
- `AdaptiveCostEngine` renderowany w `App.tsx`: testy liczące `IntersectionObserver`/cele parallaxu w
  `tests/scroll-parallax.test.tsx` i `tests/landing-page-ui.test.tsx` mogą wymagać aktualizacji liczników — zweryfikować.
- `tests/multi-llm-cost-control.test.tsx`: `renderSection()` musi nadal zwracać sekcję; nowe asercje DOM.

## Weryfikacja
`npx vitest run tests/multi-llm-cost-control.test.tsx tests/landing-page-ui.test.tsx tests/scroll-parallax.test.tsx tests/parallax.test.ts`, `npm run typecheck` (lub `npx tsc --noEmit`), `npm run build`.
