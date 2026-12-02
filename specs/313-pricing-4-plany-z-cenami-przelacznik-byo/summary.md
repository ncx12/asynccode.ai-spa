Wdrożyłem rozwiązanie dla zadania „Pricing: 4 plany z cenami, przełącznik BYOK / Managed AI i efekt odblasku na kartach”:

### Co zostało naprawione i dodane

1. **Model danych cennika i logika trybów AI** (`src/components/Pricing.tsx`)

   - Rozszerzono `PricingPlanId` o `'team'` oraz dodano opcjonalne pola `pricePeriod?: string` i `badge?: string` do interfejsu `PricingPlan`.
   - Zaktualizowano `PRICING_PLANS` do 4 planów: Starter (`$49`, `/ month`), Pro (`$149`, `/ month`, `featured: true`, `badge: 'Most popular'`), Team (`$399`, `/ month`, opis, 5 punktów i CTA `Book a live demo` → `#contact` zgodnie z FR-003) oraz Enterprise (`Custom` bez `pricePeriod`).
   - Usunięto przestarzałe `PRICING_MODEL`, `PricingModelItem`, `PricingModelId` oraz listę `ul.pricing-model` z komponentu.
   - Dodano typy `PricingAiModeId`, `PricingAiMode`, stałą `PRICING_AI_MODES` z kanonicznymi treściami `cardLines` i `barLines` dla trybów `BYOK` oraz `Managed AI` (FR-005, FR-007), a także czystą funkcję `resolveNextAiMode(current, key)` obsługującą nawigację klawiszami `ArrowLeft`/`ArrowUp`/`ArrowRight`/`ArrowDown` (z zawijaniem), `Home` i `End`.
