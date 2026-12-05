# Plan techniczny: Adaptive Cost Engine — interaktywny efekt dots

## Reuse-First & Moduły z Code Graph
- **Reużycie**: `normalizePointerAxis` z `src/lib/parallax.ts` (Hub File, 11 konsumentów — bez modyfikacji) oraz wzorzec `matchMedia` + `requestAnimationFrame` + czyszczenie `style` z `src/hooks/usePricingGlow.ts`.
- **Rozszerzenie**: `src/styles/tokens.css`, `src/styles/cost-engine.css`, `src/components/cost-control/TierControl.tsx`, `tests/multi-llm-cost-control.test.tsx`.
- **Nowy plik**: Brak (Rule of Three — logika pointera w `TierControl.tsx` jest lokalna i zwięzła; nie tworzymy zbędnego jedno-użyciowego hooka ani `<canvas>`).

## Kontrakt zmian (Before -> After)
1. `src/styles/tokens.css` (`:root` + `:root[data-theme='light']`):
   - **Before**: Brak dedykowanych tokenów pola kropek dla `#cost-control`.
   - **After**: Dodane tokeny `--cost-dots-pattern` (`radial-gradient` z `currentColor`), `--cost-dots-fade-mask` (`linear-gradient` z `rgba(0, 0, 0, ...)`), `--cost-dots-spot-mask`, `--cost-dots-ambient-glow` oraz skale przezroczystości `--cost-dots-base-opacity` i `--cost-dots-spot-opacity` dla dark i light (zero nowych literałów `#hex`).
2. `src/components/cost-control/TierControl.tsx`:
   - **Before**: `.cost-control` zawiera wyłącznie `.cost-range-head`, `input.cost-range`, `.cost-tier-scale`, `output.cost-summary`.
   - **After**: Dodany `useRef` na `.cost-control` i lekki `useEffect` (aktywny tylko przy `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, używający `normalizePointerAxis` + `requestAnimationFrame` + czyszczenia `--cost-dots-pointer-x/y` i `removeAttribute('style')` przy `pointerleave`/zmianie media query/unmount). Wewnątrz `.cost-control` dodany pierwszy element `<div className="cost-control-dots" aria-hidden="true" data-tier={tier} data-track={track.id}>` z warstwami `.cost-control-dots-base`, `.cost-control-dots-spot`, `.cost-control-dots-glow`.
3. `src/styles/cost-engine.css`:
   - **Before**: `.cost-control` ma płaskie tło bez `position: relative` / `isolation`.
   - **After**: `.cost-control` z `position: relative; overflow: hidden; isolation: isolate;` i podniesieniem dzieci treściowych (`z-index: 1`). Reguły `.cost-control-dots*` używają wyłącznie tokenów `var(--cost-dots-*)` i `var(--color-accent-*)` (zero `gradient(` / `#hex`), mapują `[data-tier='1'..'10']` na `--cost-dots-x` (5%–95%) i `--cost-dots-intensity`, a `[data-track]` na akcenty `success`/`info`/`brand`. Przejścia `mask-position`/`background-position`/`color`/`opacity` wyłącznie w `@media (prefers-reduced-motion: no-preference)`. W `@media (max-width: 639px)` obniżona intensywność; w `@media (forced-colors: active)` `.cost-control-dots { display: none; }`.
4. `tests/multi-llm-cost-control.test.tsx`:
   - **Before**: Brak testów warstwy `.cost-control-dots`, reakcji na `tier`/`track`, `pointermove` i `forced-colors`/`reduced-motion`.
   - **After**: Rozszerzenie testów komponentowych i kontraktu CSS o weryfikację `aria-hidden`, synchronizacji `data-tier`/`data-track` dla tierów 1–10, braku `[style]` przy starcie, zachowania pointera dla `no-preference` vs `reduce` oraz ukrycia w `forced-colors: active`.

## Blast Radius & Regresja
- `src/styles/tokens.css` jest globalny — weryfikacja przez istniejący test dozwolonych kolorów w `tests/landing-page-ui.test.tsx` (zero nowych `#hex`).
- `src/components/cost-control/TierControl.tsx` ma 1 konsumenta (`AdaptiveCostEngine.tsx`) — brak zmian w `TierControlProps`, pełna kompatybilność wsteczna.
- Bramka regresji: `npm test` (w tym `tests/multi-llm-cost-control.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx`) oraz `npm run build` / `tsc --noEmit`.
