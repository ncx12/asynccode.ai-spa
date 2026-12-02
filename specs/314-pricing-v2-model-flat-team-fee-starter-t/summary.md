Wdrożyłem rozwiązanie dla zadania „Pricing v2: model Flat Team Fee (Starter / Team / Agency / Enterprise Self-Hosted) + tabela porównawcza”:

### Co zostało naprawione i dodane

1. **Dane cennika v2 i struktura porównania** (`src/components/Pricing.tsx`)

   - Zdefiniowano nowy model 4 planów (`starter`, `team`, `agency`, `enterprise`) z wyróżnieniem planu Team („Most popular”), nową treścią przełącznika AI (`BYOK` / `Managed AI`), stałą `PRICING_PRICE_NOTE` oraz 10-wierszową tablicą `PRICING_COMPARISON_ROWS` (T001).

2. **Render leada, notki ceny, punktów przyrostowych i tabeli porównawczej** (`src/components/Pricing.tsx`)

   - Zaktualizowano lead sekcji `.section-lead` na kanoniczny tekst z wyróżnieniem `<strong>Flat fee per organization, not per seat.</strong>` (FR-002).
   - Dodano `span.pricing-price-note` z wartością `PRICING_PRICE_NOTE` wewnątrz `p.pricing-price` dla każdej z czterech kart (bez dodawania nowego wiersza subgridu).
   - Zaimplementowano wariant `li.pricing-point.pricing-point--intro` (bez ikony check) dla punktów wprowadzających przyrost kończących się dwukropkiem (`Everything in …, plus:`) zgodnie z `ui-spec.md` §4.2.
   - Dodano pod paskiem `div.pricing-ai-bar` semantyczną tabelę porównawczą (`div.pricing-compare` → `h3#pricing-compare-heading` „Compare plans” → `div.pricing-compare-wrap` → `table.pricing-compare-table[aria-labelledby="pricing-compare-heading"]`) z nagłówkiem `thead` (ukryta kolumna `Feature` + 4 kolumny planów), 10 wierszami `tbody` (`th[scope="row"]` + 4 × `td[data-label]`) oraz klasą `pricing-compare-featured` dla kolumny Team, zachowując bez zmian przełącznik AI, efekt odblasku (`usePricingGlow`) oraz brak inline `style` i nagłówków `h4`–`h6` (T002).
