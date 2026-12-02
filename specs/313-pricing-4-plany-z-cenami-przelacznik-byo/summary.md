Wdrożyłem rozwiązanie dla zadania „Pricing: 4 plany z cenami, przełącznik BYOK / Managed AI i efekt odblasku na kartach”:

### Co zostało naprawione i dodane

1. **Model danych i komponent sekcji Pricing** (`src/components/Pricing.tsx`)

   - Zastąpiono model „Price TBA” oraz listę `ul.pricing-model` czterema planami z cenami miesięcznymi: Starter (`$49 / month`), wyróżniony Pro (`$149 / month`, `pricing-card--featured`, plakietka `Most popular`), Team (`$399 / month` z zakresem wg FR-003) oraz Enterprise (`Custom` bez okresu).
   - Dodano zaktualizowany lead sekcji z narracją „Zero hidden credits” oraz przełącznik segmentowy `BYOK` / `Managed AI` z semantyką `role="radiogroup"` / `role="radio"`, roving `tabIndex`, obsługą klawiatury (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Home`, `End` przez `resolveNextAiMode`) oraz atrybutem `section[data-ai-mode]`.
   - Dodano wiersz `.pricing-ai-usage` w każdej karcie i pasek informacyjny `.pricing-ai-bar[aria-live="polite"]` pod siatką, renderujące oba warianty w jednej komórce CSS grid (`.pricing-ai-swap`), dzięki czemu zmiana trybu nie wpływa na ceny planów ani nie powoduje skoku układu.

2. **Efekt odblasku na kartach i style responsywne** (`src/hooks/usePricingGlow.ts`, `src/styles/sections.css`, `tests/pricing-glow.test.tsx`)

   - Zaimplementowano hook `usePricingGlow` z delegacją zdarzeń `pointermove`/`pointerleave`/`pointerout` na siatce, throttlingiem `requestAnimationFrame`, filtrowaniem `pointerType === 'mouse'`, gatingiem `matchMedia` (`(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`), strażnikiem na pusty wynik `window.matchMedia(...)` oraz czyszczeniem zmiennych CSS `--pricing-glow-x`/`--pricing-glow-y` przy opuszczeniu karty, zmianie media query i unmount.
   - Dodano style poświaty `.section-pricing .pricing-card::before` oparte na tokenach `--color-accent-brand`/`--color-accent-brand-soft` (wariant ciemny i jasny, mocniejszy efekt i statyczny fallback na karcie Pro, ukrycie w `forced-colors: active`), animacje cross-fade wyłącznie przy `prefers-reduced-motion: no-preference` oraz siatkę responsywną 4 → 2 → 1 kolumna bez poziomego scrolla.

3. **Testy kontraktowe i weryfikacja bramek** (`tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`)

   - Zaktualizowano testy w `tests/sales-sections.test.tsx` (`describe('#pricing')`) o weryfikację 4 planów i cen, wyróżnienia Pro, nowego leada, braku „Price TBA” / „Final pricing will be announced”, przełączania `BYOK` ↔ `Managed AI` bez zmiany cen/nazw/CTA, dostępności ARIA oraz nawigacji klawiaturą (`ArrowRight`, `ArrowLeft`, `Home`, `End` i testy jednostkowe `resolveNextAiMode`).
   - Zaktualizowano testy w `tests/landing-page-ui.test.tsx` do 4 planów (`PRICING_PLANS`, w tym `pricing-plan-team`), 5 linków CTA (4× `#contact`, 1× `https://panel.asyncode.ai`), reguł CSS siatki 4/2/1, gatingu poświaty `hover`/`pointer: fine`/`prefers-reduced-motion` oraz allowlisty gradientów dla selektorów `.section-pricing`.
   - Zweryfikowano wszystkie bramki projektu: `npm run typecheck`, `npm test` (15 plików, 217 testów — wszystkie zielone) oraz `npm run build`.
