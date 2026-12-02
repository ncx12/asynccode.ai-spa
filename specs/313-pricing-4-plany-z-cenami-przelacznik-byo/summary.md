Wdrożyłem rozwiązanie dla zadania „Pricing: 4 plany z cenami, przełącznik BYOK / Managed AI i efekt odblasku na kartach”:

### Co zostało naprawione i dodane

1. **Model danych cennika i logika trybów AI** (`src/components/Pricing.tsx`)

   - Rozszerzono `PricingPlanId` o `'team'` oraz dodano opcjonalne pola `pricePeriod?: string` i `badge?: string` do interfejsu `PricingPlan`.
   - Zaktualizowano `PRICING_PLANS` do 4 planów: Starter (`$49`, `/ month`), Pro (`$149`, `/ month`, `featured: true`, `badge: 'Most popular'`), Team (`$399`, `/ month`, opis, 5 punktów i CTA `Book a live demo` → `#contact` zgodnie z FR-003) oraz Enterprise (`Custom` bez `pricePeriod`).
   - Usunięto przestarzałe `PRICING_MODEL`, `PricingModelItem`, `PricingModelId` oraz listę `ul.pricing-model` z komponentu.
   - Dodano typy `PricingAiModeId`, `PricingAiMode`, stałą `PRICING_AI_MODES` z kanonicznymi treściami `cardLines` i `barLines` dla trybów `BYOK` oraz `Managed AI` (FR-005, FR-007), a także czystą funkcję `resolveNextAiMode(current, key)` obsługującą nawigację klawiszami `ArrowLeft`/`ArrowUp`/`ArrowRight`/`ArrowDown` (z zawijaniem), `Home` i `End`.

2. **Render sekcji Pricing, przełącznik BYOK / Managed AI i warianty bez skoku układu** (`src/components/Pricing.tsx`)

   - Dodano stan `aiMode` (`useState<PricingAiModeId>('byok')`), atrybut `data-ai-mode` na `section#pricing` oraz referencje `optionRefs` (przenoszenie fokusu klawiaturą) i `gridRef` na `ul.pricing-grid` (przygotowanie pod `usePricingGlow`).
   - Zaktualizowano lead sekcji zgodnie z US4 („Flat monthly Platform Fee. **Zero hidden credits:** pay your AI provider directly with BYOK, or top up a transparent Managed AI wallet.”), usuwając dopisek „Final pricing will be announced.”.
   - Wdrożono dostępny przełącznik segmentowy `div.pricing-ai-toggle[role="radiogroup"][aria-label="AI billing"][aria-describedby="pricing-ai-hint"]` z opcjami `button.pricing-ai-option[role="radio"]` (`aria-checked`, roving `tabIndex` `0`/`-1`, obsługa kliknięcia oraz strzałek/`Home`/`End` przez `resolveNextAiMode`) wraz z podpowiedzią `p#pricing-ai-hint`.
   - Przebudowano karty planów zgodnie z kontraktem UI: nagłówek `div.pricing-card-head` z `h3` i opcjonalną plakietką `span.pricing-badge` („Most popular” dla Pro), cenę `p.pricing-price` z `span.pricing-price-amount` i opcjonalnym `span.pricing-price-period` bezpośrednio pod nazwą, oraz wiersz `div.pricing-ai-usage` nad CTA z etykietą „AI Usage” i `div.pricing-ai-swap` renderującym oba warianty (`[data-ai-variant]`, `[data-active]`, `aria-hidden="true"` dla nieaktywnego).
   - Dodano pasek informacyjny `div.pricing-ai-bar[aria-live="polite"]` pod siatką kart z etykietą aktywnego trybu oraz `div.pricing-ai-swap` zawierającym listy `barLines` dla obu trybów — bez inline `style` i bez nagłówków `h4`–`h6`.

3. **Hook `usePricingGlow` i testy efektu odblasku** (`src/hooks/usePricingGlow.ts`, `src/components/Pricing.tsx`, `tests/pricing-glow.test.tsx`)

   - Zaimplementowano stałą `PRICING_GLOW_MEDIA_QUERY` (`(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`), czystą funkcję `computePricingGlowPosition(clientX, clientY, rect)` reużywającą `normalizePointerAxis()` z `src/lib/parallax.ts` (zwracającą procenty `"NN.NN%"`) oraz hook `usePricingGlow(gridRef)`.
   - Hook podpina pojedyncze, delegowane nasłuchy `pointermove`/`pointerleave`/`pointerout` na siatce `ul.pricing-grid` wyłącznie przy spełnionym `matchMedia`, reaguje na zdarzenia `change`, filtruje wyłącznie `pointerType === 'mouse'`, wyznacza kartę przez `closest('.pricing-card')`, aktualizuje zmienne `--pricing-glow-x` i `--pricing-glow-y` w `requestAnimationFrame` oraz czyści je (`removeProperty` + usunięcie pustego atrybutu `style`) przy zmianie karty, opuszczeniu siatki, wyłączeniu media query i przy unmount.
   - Podpięto `usePricingGlow(gridRef)` w komponencie `Pricing` (`src/components/Pricing.tsx`).
   - Dodano zestaw 10 testów jednostkowych i integracyjnych w `tests/pricing-glow.test.tsx` (wzorzec `installMatchMediaMock`/`installRafMock`), weryfikujących obliczanie pozycji (środek, krawędzie, clamping poza prostokątem, `size <= 0`), delegację i throttling rAF, ignorowanie zdarzeń dotykowych/rysika, brak listenerów i `[style]` przy `matches: false`, reakcję na `change` oraz pełny cleanup przy unmount.

4. **Style sekcji Pricing, układ responsywny i efekt odblasku na kartach** (`src/styles/sections.css`)

   - Usunięto przestarzałe reguły `.pricing-model*`, wpis `.pricing-model-card` z bloku `@media (prefers-reduced-motion: no-preference)` oraz starą regułę `@media (max-width: 1023px)` dla `.pricing-grid`.
   - Zaktualizowano siatkę `.pricing-grid` do układu 4 kolumn na desktopie (`≥1200px`, padding karty `--space-24`), 2 kolumn w `@media (max-width: 1199px)` (padding karty `--space-32`) i 1 kolumny w `@media (max-width: 639px)` (padding `--space-24`, `gap: var(--space-16)`), wraz z opcjonalnym wyrównaniem wierszy przez `@supports (grid-template-rows: subgrid)`.
   - Ostylowano karty (`.pricing-card`, `.pricing-card--featured`, `.pricing-card-head`, `.pricing-badge`, `.pricing-price-amount`, `.pricing-price-period`) z akcentową ramką karty Pro (`color-mix` z `--color-accent-brand`), typografią `tabular-nums` oraz warstwą poświaty `.section-pricing .pricing-card::before` opartą na `radial-gradient` i tokenach `--color-accent-brand`/`--color-accent-brand-soft` (zmienne `--pricing-glow-x/y`, `--pricing-glow-strength` w dark i light mode, hover ograniczony do `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, statyczny fallback `opacity: 0.35` dla Pro oraz ukrycie w `@media (forced-colors: active)`).
   - Dodano style przełącznika segmentowego (`.pricing-ai-controls`, `.pricing-ai-toggle` z przesuwanym thumbem `::before` sterowanym przez `data-ai-mode`, `.pricing-ai-option` z `[aria-checked='true']` i `:focus-visible`, `.pricing-ai-hint`, 100% szerokości i `min-height: 44px` na `<640px`), wiersza `.pricing-ai-usage` (`margin-top: auto`), mechanizmu `.pricing-ai-swap` (`grid-area: 1 / 1`, `[data-active='false'] { visibility: hidden; opacity: 0 }`, przejścia wyłącznie w `prefers-reduced-motion: no-preference`) oraz paska `.pricing-ai-bar` (układ 2-kolumnowy na `≥1024px`, siatka 2×2 dla Managed AI, zawijanie z `overflow-wrap: anywhere`).
