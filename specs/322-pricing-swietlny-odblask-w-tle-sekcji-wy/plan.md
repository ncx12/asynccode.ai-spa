# Plan (lite): ambientowy odblask tła Pricing

## Decyzja (drabinka reuse-first)
Natywny CSS wystarcza (szczebel 3): pseudo-element `::before` sekcji + `:has(.pricing-card:hover)`
+ opóźniony `transition` powrotu. Brak zmian w `usePricingGlow` / `Pricing.tsx` (żadnego nowego stanu,
atrybutu ani hooka). Wzorzec warstwy tła reużyty z `.section-speckit::before` (`position: relative;
isolation: isolate` + `z-index: -1; pointer-events: none`).

## Pliki
1. `src/styles/sections.css` (blok „Section 8: Pricing”, ~l. 3186+):
   - Before: `.section-pricing { background-color; border-top }`.
   - After:
     - `.section-pricing` += `position: relative; isolation: isolate; --pricing-ambient-strength: 0.55;`
     - `:root[data-theme='light'] .section-pricing { --pricing-ambient-strength: 0.4; }` (obok istniejących
       light-override `--pricing-glow-strength`).
     - `.section-pricing::before { content: ''; position: absolute; inset: 0; z-index: -1;
       pointer-events: none; background-image: radial-gradient(ellipse min(720px, 70%) 480px at 50% 600px,
       color-mix(in srgb, var(--color-accent-brand) 18%, transparent) 0%, var(--color-accent-brand-soft) 45%,
       transparent 100%); background-repeat: no-repeat; opacity: var(--pricing-ambient-strength); }`
     - W istniejącym `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`
       (l. ~3354, gdzie jest `.pricing-card:hover::before`):
       `.section-pricing::before { transition: opacity 400ms ease-out 120ms; }`
       `.section-pricing:has(.pricing-card:hover)::before { opacity: 0; transition: opacity 240ms ease-out 0s; }`
     - W istniejącym `@media (forced-colors: active)` (l. ~3876) dodać `.section-pricing::before` do listy
       selektorów z `display: none`.
   - Brak `overflow: hidden` na sekcji.
2. `tests/pricing-glow.test.tsx` — nowy `describe('pricing section ambient glow (CSS contract)')`
   czytający `src/styles/sections.css` (`readFileSync`, wzorzec z `tests/sales-sections.test.tsx`).

## Blast radius
`sections.css` jest współdzielony, ale zmiany są ograniczone selektorem `.section-pricing`.
Regresja: `tests/pricing-glow.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/sales-sections.test.tsx`
+ `typecheck`/`build`.
