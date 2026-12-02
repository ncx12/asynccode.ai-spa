Wdrożyłem rozwiązanie dla zadania „Pricing v2: model Flat Team Fee (Starter / Team / Agency / Enterprise Self-Hosted) + tabela porównawcza”:

### Co zostało naprawione i dodane

1. **Dane i komponent sekcji `#pricing`** (`src/components/Pricing.tsx`)
   - Przebudowano model planów (`PricingPlanId`, `PRICING_PLANS`) na 4 plany w modelu Flat Team Fee: `Starter` ($49 / month), wyróżniony `Team` ($149 / month, `featured: true`, badge „Most popular”), `Agency / Scale` ($399 / month) oraz `Enterprise / Self-Hosted` (from $999 / month) z przyrostowymi listami cech (`Everything in …, plus:`) renderowanymi bez ikony check dla wiersza wprowadzającego.
   - Zaktualizowano lead sekcji i dodano stałą `PRICING_PRICE_NOTE` („Flat fee per organization, not per seat”) renderowaną jako `span.pricing-price-note` wewnątrz `p.pricing-price` na każdej karcie.
   - Zaktualizowano treści przełącznika AI (`PRICING_AI_MODES`) dla BYOK (Anthropic / OpenAI / Google Gemini / OpenRouter, szyfrowanie at-rest, 0% narzutu, Compliance/ZDR, limity Tier 4/5) oraz Managed AI (Prepaid Credits przez Stripe, gotowe w 60 s, jedna faktura, Auto-Topup, pakiety $50 / $100 / $250, twarda pauza przy $0) bez publicznego procentu narzutu i bez starych haseł („Pro”, „+25%”, „$20”, „Typical PR cost”, „Platform Fee”).
   - Dodano semantyczną tabelę porównawczą `PRICING_COMPARISON_ROWS` (10 wierszy × 4 plany) z `h3#pricing-compare-heading` („Compare plans”), `table.pricing-compare-table[aria-labelledby]`, ukrytym nagłówkiem „Feature”, atrybutami `data-label` oraz wyróżnieniem kolumny Team (`.pricing-compare-featured`).

2. **Style tabeli porównawczej, notki ceny i paska AI** (`src/styles/sections.css`)
   - Dodano style `.pricing-price-note` (`flex: 0 0 100%`), `.pricing-point--intro` oraz kompletny zestaw reguł dla `.pricing-compare*` oparty wyłącznie o istniejące tokeny `--color-*` (obsługa obu motywów dark/light bez nowych gradientów).
   - Zapewniono responsywność tabeli bez poziomego scrolla strony: układ 5 kolumn z `table-layout: fixed` na desktopie i tablecie (`768–1023px` z mniejszym fontem/paddingiem) oraz układ kart-wierszy na mobile (`≤767px`) z etykietami planów z `data-label` (`td::before`) i wizualnie ukrytym `thead`.
   - Usunięto stare reguły wyróżnień w pasku AI i kartach, wyrównując 2-kolumnową siatkę paska dla obu trybów (`BYOK` i `Managed AI`) z zachowaniem cross-fade i efektu odblasku (`usePricingGlow`).

3. **Testy kontraktowe i weryfikacja bramek** (`tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`)
   - Zaktualizowano testy w `describe('#pricing')` (`tests/sales-sections.test.tsx`): weryfikację 4 planów z wyróżnionym `Team`, nowego leada i notek `Flat fee per organization, not per seat`, nowych treści BYOK i Managed AI, higieny kopii (brak `Pro`, `+25%`, `$20`, `Typical PR cost`, `Platform Fee`, `Provider API rates`), niezmienności kart oraz tabeli po przełączeniu trybu AI oraz nowy test kontraktowy dla 10-wierszowej tabeli porównawczej.
   - Zaktualizowano test sekcji Pricing w `tests/landing-page-ui.test.tsx` (nowy zestaw `expectedPlans`, notki cen, 5 linków CTA oraz asercje CSS dla `.pricing-compare-table` z `table-layout: fixed` i mobilnego `@media (max-width: 767px)` z `display: block`).
   - Zweryfikowano bramki: `npm run typecheck`, `npm test` (15 plików, 218 testów — w tym niezmodyfikowany `tests/pricing-glow.test.tsx`) oraz `npm run build` — wszystkie zakończone sukcesem.
