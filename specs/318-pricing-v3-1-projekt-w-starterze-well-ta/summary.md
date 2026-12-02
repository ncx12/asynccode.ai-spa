Wdrożyłem rozwiązanie dla zadania „Pricing v3: 1 projekt w Starterze, Well-Tailored Agents & Factory Constitutions, Full Telemetry (Time Points) i pełna tabela funkcji per tier”:

### Co zostało naprawione i dodane

1. **Dane i model cennika v3 (T001)** (`src/components/Pricing.tsx`)

   - Zaktualizowano `PricingAiMode` / `PRICING_AI_MODES` (usunięto `cardLines`, zachowano `barLines`, `label`, `id` i `resolveNextAiMode`).
   - Rozszerzono `PricingPlan` o `priceNote`, `compareName`, `comparePrice` i zaktualizowano 4 plany w `PRICING_PLANS` (w tym `1 project` w Starterze, Well-Tailored Agents & Factory Constitutions, Full Agent Telemetry / Config Checkpoints Time Points i nowe CTA).
   - Zastąpiono płaską tabelę 7-grupową strukturą `PRICING_COMPARISON_GROUPS` (36 wierszy) oraz dodano stałe `PRICING_INCLUDED`, `PRICING_NOT_INCLUDED` i `PRICING_ALL_PLANS_INCLUDE`.

2. **Render kart, pogrupowanej tabeli porównawczej i 2-liniowego paska podsumowania (T002)** (`src/components/Pricing.tsx`)

   - Karty planów renderują `{plan.priceNote}` w `span.pricing-price-note` bez powtarzanego bloku `div.pricing-ai-usage`; zachowano przełącznik `BYOK | Managed AI`, wspólny pasek `pricing-ai-bar` oraz `usePricingGlow(gridRef)`.
   - Przebudowano `div.pricing-compare`: dodano fokusowalny kontener przewijania `div.pricing-compare-wrap[role="region"][aria-labelledby="pricing-compare-heading"][tabIndex=0]`, widoczny nagłówek `th[scope="col"]` `Feature` oraz 4 kolumny planów (`span.pricing-compare-plan` + `span.pricing-compare-price`, z `pricing-compare-featured` dla `Team`).
   - Zaimplementowano 7 semantycznych sekcji `tbody.pricing-compare-group` z wierszami nagłówkowymi `tr.pricing-compare-group-row > th[scope="rowgroup"][colSpan=5]` oraz wierszami funkcji `th[scope="row"]` + 4 × `td` renderowanymi lokalną funkcją `renderCompareCell` (`data-value="yes"` z ikoną `StrokeIcon` check, `data-value="none"` z `—` `aria-hidden="true"` i `.visually-hidden` `Not included`, `data-value="text"` dla pozostałych wartości, bez `data-label`, bez inline `style` i bez nagłówków `h4`–`h6`).
   - Dodano 2-liniowy pasek podsumowania `div.pricing-compare-footnote` z linią gwarancji (`All plans include: Encrypted secrets at rest · Configurable per-FR cost cap · Zero charges for failed infrastructure runs.`) oraz linią orientacyjnych kosztów surowych tokenów API z uwagą użytkownika (`PRICING_TYPICAL_TOKEN_SPEND` i `span.pricing-compare-spend-amount` pod styl `mono`/`tabular-nums`: `~$0.35–$1` dla Fast-Track / Lite fix oraz `~$1.50–$4.50` dla Full feature — kwoty odtworzone z uwzględnieniem interpolacji powłoki `$0`→`bash` / `$N`→`""` w komunikacie).

3. **Style sekcji Pricing v3 — karty bez AI Usage, pogrupowana tabela ze scrollem w kontenerze i 2-liniowy footnote (T003)** (`src/styles/sections.css`)

   - Usunięto reguły `.pricing-ai-usage`, `.pricing-ai-usage .pricing-ai-swap > *` oraz `.pricing-ai-usage .pricing-ai-swap p` (zachowano `.pricing-ai-usage-label` i `.pricing-ai-swap` używane przez wspólny pasek `.pricing-ai-bar`).
   - Zaktualizowano wyrównanie kart: dodano `margin-top: auto` na `.pricing-actions` (fallback bez subgridu), a w bloku `@supports (grid-template-rows: subgrid)` zmieniono `grid-row: span 6` → `span 5` i usunięto `.pricing-ai-usage` z selektora `align-self: end`.
   - Usunięto stary mobilny układ kart tabeli (`@media (max-width: 767px)` z `display: block` i `td::before attr(data-label)`), stary blok `768–1023px` oraz regułę `tbody tr:first-child td`.
   - Dodano style nowej pogrupowanej tabeli porównawczej: `.pricing-compare-wrap` z `overflow-x: auto`, `overscroll-behavior-x: contain` i `:focus-visible` (`outline-offset: -2px`), `.pricing-compare-table` z `min-width: 760px`, `border-collapse: separate`, `table-layout: fixed`, przyklejoną pierwszą kolumną (`position: sticky; inset-inline-start: 0`) z nieprzezroczystym tłem z tokenów i `border-right`, `.pricing-compare-plan` / `.pricing-compare-price`, wiersze grup `.pricing-compare-group-row th` (mono/uppercase, sticky-left, `--color-bg-soft` / `--color-fg`), stany komórek `td[data-value='yes']` / `td[data-value='none']` oraz `.pricing-compare-check`.
   - Ostylowano 2-liniowy pasek pod tabelą (`.pricing-compare-footnote`, `.pricing-compare-footnote-line`, `.pricing-compare-spend-amount` z `--font-mono` i `tabular-nums`), dodano media queries `@media (max-width: 1023px)`, `@media (max-width: 767px)` (pierwsza kolumna `160px` na mobile) oraz usprawnienia `forced-colors` dla `.pricing-compare-wrap:focus-visible` i `thead th.pricing-compare-featured`.
   - Zachowano bez zmian siatkę kart 4/2/1, efekt glow (`usePricingGlow`), przełącznik AI, `prefers-reduced-motion` oraz `.comparison-table*` — użyto wyłącznie istniejących tokenów CSS bez nowych gradientów i surowych hexów.

4. **Weryfikacja cząstkowa (T003)**

   - `npx vitest run tests/pricing-glow.test.tsx` — 10/10 testów przeszło bez regresji.
