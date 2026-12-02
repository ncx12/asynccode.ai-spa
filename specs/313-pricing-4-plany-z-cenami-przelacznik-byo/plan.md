# Implementation Plan: Pricing — 4 plany, przełącznik BYOK / Managed AI, odblask na kartach

## Analiza Code Graph & Reuse-First

- **`src/components/Pricing.tsx`** (konsumenci: `src/App.tsx`, `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`) — rozszerzany w miejscu; dane planów zostają współlokowane w komponencie (istniejąca konwencja `PRICING_PLANS`). Nie tworzymy osobnego pliku `constants/pricing.ts` (jedyny konsument).
- **`src/lib/parallax.ts`** — reużycie `normalizePointerAxis()` (clamp −1..1) do wyliczenia pozycji poświaty; bez zmian w pliku (hub, 12 konsumentów — zero blast radius).
- **Wzorzec hooków `src/hooks/useScrollParallax.ts` / `useHeroTilt.ts`** — ten sam kontrakt: `matchMedia` gating, `requestAnimationFrame`, `style.setProperty`/`removeProperty`, cleanup przy unmount. Nowy hook kopiuje wzorzec, nie modyfikuje istniejących.
- **Wzorzec klawiatury `src/components/how-it-works/HowStepper.tsx`** (roving tabindex na `tablist`) — referencja dla obsługi strzałek; semantyka tu `radiogroup` (wybór wartości, nie panele).
- **Tokeny** `--color-accent-brand`, `--color-accent-brand-soft`, `--color-border*`, `--shadow-card`, `--transition-fast` w `src/styles/tokens.css` — mają warianty dark i `:root[data-theme='light']`, więc poświata działa w obu motywach bez nowych tokenów.
- **Efekty #302/#303** (`.speckit-card::before/::after`: `radial-gradient` + `pointer-events: none`, `opacity` ~0.4–0.5, wyłączenie w `forced-colors`) — ten sam język wizualny dla `.pricing-card::before`.
- **Brak nowych zależności** — React 18 state + natywne Pointer Events / `matchMedia` / CSS grid.

## Decyzje architektoniczne

1. **Przełącznik jako `radiogroup`** (dwie opcje wzajemnie wykluczające, wartość wpływa na treść w wielu miejscach — nie jest to para tab/panel). Stan `aiMode` w `Pricing()` przez `useState<PricingAiModeId>('byok')`. Logika wyboru klawiszem jako czysta, eksportowana funkcja `resolveNextAiMode(current, key)` → testowalna bez DOM. Komponent przełącznika renderowany inline w `Pricing.tsx` (jedno użycie — Rule of Three).
2. **Bez skoku układu**: oba warianty treści w DOM, nałożone w jednej komórce gridu (`.pricing-ai-swap { display: grid } .pricing-ai-swap > * { grid-area: 1 / 1 }`); wysokość = max wariantów. Nieaktywny: `aria-hidden="true"`, `data-active="false"` → `visibility: hidden; opacity: 0`. Animacja `opacity` 200ms + `translateY(4px)` tylko w `prefers-reduced-motion: no-preference`. Bez inline `style` (test globalny „zero `[style]`”).
3. **Poświata**: CSS pseudo-element sterowany zmiennymi; JS tylko ustawia `--pricing-glow-x/y` na karcie pod kursorem (delegacja z `ul.pricing-grid`, `closest('.pricing-card')`). Gating media query w JS **i** w CSS (podwójne zabezpieczenie). Statyczny fallback dla karty featured poza media query.
4. **Selektory z gradientem** muszą zaczynać się od `.section-pricing` — rozszerzamy allowlistę w `tests/landing-page-ui.test.tsx` o prefiks `.section-pricing`.
5. **Siatka**: `repeat(4, minmax(0, 1fr))` domyślnie, `@media (max-width: 1199px)` → `repeat(2, …)`, `@media (max-width: 639px)` → `minmax(0, 1fr)`. Usunięcie starej reguły `@media (max-width: 1023px) .pricing-grid`.

## Pliki i symbole (Before → After)

1. **`src/components/Pricing.tsx`**
   - Before: `PricingPlanId = 'starter' | 'pro' | 'enterprise'`, `PRICING_MODEL`, `PricingModelItem`, `PricingModelId`, 3 plany z `price: 'Price TBA'`, lead z „Final pricing will be announced”, `ul.pricing-model`.
   - After:
     - `PricingPlanId = 'starter' | 'pro' | 'team' | 'enterprise'`; `PricingPlan` + `pricePeriod?: string`, `badge?: string`.
     - `PRICING_PLANS`: Starter `$49` `/ month`, Pro `$149` `/ month` `featured` `badge: 'Most popular'`, Team `$399` `/ month` (treść wg FR-003), Enterprise `Custom`.
     - `export type PricingAiModeId = 'byok' | 'managed-ai'`; `export interface PricingAiMode { id; label; cardLines: readonly string[]; barLines: readonly string[] }`; `export const PRICING_AI_MODES` (treści wg FR-005/FR-007; BYOK `cardLines` = 1 linia, Managed `cardLines` = wallet + rate).
     - `export function resolveNextAiMode(current, key): PricingAiModeId | null` (ArrowLeft/Up → poprzedni z zawijaniem, ArrowRight/Down → następny, Home → pierwszy, End → ostatni, inne → `null`).
     - `Pricing()`: `useState` `aiMode`, `useRef` na opcje (fokus po strzałce) i na `ul.pricing-grid`, wywołanie `usePricingGlow(gridRef)`; `section[data-ai-mode]`; nowy lead (FR/US4); `div.pricing-ai-toggle[role=radiogroup][aria-label="AI billing"]` z `button.pricing-ai-option[role=radio]`; karta: `.pricing-badge` (featured), `p.pricing-price > span.pricing-price-amount + span.pricing-price-period` bezpośrednio pod opisem, `div.pricing-ai-usage` (etykieta `span.pricing-ai-usage-label` „AI Usage” + `div.pricing-ai-swap` z 2 wariantami `[data-ai-variant][data-active][aria-hidden]`) nad CTA; pod siatką `div.pricing-ai-bar[aria-live=polite]` z `div.pricing-ai-swap` i listami `barLines`.
2. **`src/hooks/usePricingGlow.ts`** (nowy)
   - `export const PRICING_GLOW_MEDIA_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'`.
   - `export function computePricingGlowPosition(clientX, clientY, rect): { x: string; y: string }` → procenty `((normalizePointerAxis(...) + 1) / 2) * 100`, sformatowane `toFixed(2)%`.
   - `export function usePricingGlow(gridRef: RefObject<HTMLElement>): void` — guard na brak `matchMedia`/`requestAnimationFrame`; attach/detach listenerów `pointermove` (passive) i `pointerleave`/`pointerout` na zmianę media query (`addEventListener('change')`); `pointerType !== 'mouse'` → ignoruj; rAF-throttle; czyszczenie zmiennych poprzedniej karty przy zmianie karty, `pointerleave` i unmount.
3. **`src/styles/sections.css`** (blok „Section 8: Pricing” + blok „pricing model” ~linia 4678)
   - Usunąć `.pricing-model*` (reguły i wpis w `@media (prefers-reduced-motion: no-preference)` z listą `.stream-point, .stream-log-line, .pricing-model-card` → zostawić dwa pierwsze).
   - `.pricing-grid`: 4/2/1 kolumny (pkt 5 decyzji).
   - `.pricing-card`: `position: relative; isolation: isolate; overflow: hidden;` + `--pricing-glow-strength: 0.55`; `.pricing-card--featured { --pricing-glow-strength: 1 }`; `.pricing-card > * { position: relative; z-index: 1 }`.
   - `.section-pricing .pricing-card::before`: `content:''; position:absolute; inset:0; z-index:0; pointer-events:none; background-image: radial-gradient(320px circle at var(--pricing-glow-x, 50%) var(--pricing-glow-y, 0%), color-mix(in srgb, var(--color-accent-brand) 28%, transparent), var(--color-accent-brand-soft) 40%, transparent 70%); opacity: 0; transition: opacity var(--transition-fast);`
   - `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) { .section-pricing .pricing-card:hover::before { opacity: calc(var(--pricing-glow-strength) * 0.9) } }`.
   - Statyczny fallback featured: `.section-pricing .pricing-card--featured::before { opacity: 0.35 }` (top-center glow, domyślne zmienne).
   - `@media (forced-colors: active) { .section-pricing .pricing-card::before { display: none } }`.
   - Nowe: `.pricing-badge`, `.pricing-price-amount` (duża, `--text-h2`, bez uppercase), `.pricing-price-period`, `.pricing-ai-toggle` (inline-flex, `max-width: 100%`, border, radius pill, `margin-bottom: var(--space-24)`), `.pricing-ai-option` (+ `[aria-checked='true']` tło `--color-bg-card`/`--color-accent-brand-soft`, `:focus-visible` outline), `.pricing-ai-usage`, `.pricing-ai-usage-label`, `.pricing-ai-swap { display:grid }`, `.pricing-ai-swap > * { grid-area: 1 / 1; min-width:0 }`, `[data-active='false'] { visibility:hidden; opacity:0 }`, transition w `prefers-reduced-motion: no-preference`, `.pricing-ai-bar` (border, radius, padding, `margin-top: var(--space-24)`, `overflow-wrap:anywhere`).
   - `.pricing-price` przestaje mieć `margin-top: auto`/`text-transform: uppercase` (cena pod opisem); `margin-top: auto` przechodzi na `.pricing-ai-usage`.
4. **`tests/sales-sections.test.tsx`** — `describe('#pricing')`: zastąpić test „no currency amounts” testami nowego modelu (patrz tasks).
5. **`tests/landing-page-ui.test.tsx`** — test „renders the Pricing region, 3 plans…” → 4 plany i nowe ceny/CTA/CSS; allowlista gradientów + `.section-pricing`.
6. **`tests/pricing-glow.test.tsx`** (nowy) — testy hooka i czystej funkcji.

## Blast Radius & Regresja

- `Pricing.tsx` ma 3 konsumentów: `App.tsx` (bez zmian — default export i props bez zmian), 2 testy (aktualizowane).
- Usunięcie eksportu `PRICING_MODEL` — brak innych konsumentów (zweryfikowane grep).
- Globalne strażniki w testach: zero `[style]` przy initial render (hook nie ustawia nic bez ruchu myszy), brak h4–h6 (używamy `span`/`p`), rozwiązywalne anchory `#contact`, allowlista gradientów (aktualizacja), tokeny akcentu w obu motywach (bez zmian).
- `parallax.ts` używany tylko do odczytu — brak zmian.
- Bramki: `npm run typecheck`, `npm test`, `npm run build`.
