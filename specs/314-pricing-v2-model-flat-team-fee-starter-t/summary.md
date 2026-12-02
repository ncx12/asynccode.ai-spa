Wdrożyłem rozwiązanie dla zadania „Pricing v2: model Flat Team Fee (Starter / Team / Agency / Enterprise Self-Hosted) + tabela porównawcza”:

### Co zostało naprawione i dodane

1. **Dane cennika v2 i struktura porównania** (`src/components/Pricing.tsx`)

   - Zdefiniowano nowy model 4 planów (`starter`, `team`, `agency`, `enterprise`) z wyróżnieniem planu Team („Most popular”), nową treścią przełącznika AI (`BYOK` / `Managed AI`), stałą `PRICING_PRICE_NOTE` oraz 10-wierszową tablicą `PRICING_COMPARISON_ROWS` (T001).

2. **Render leada, notki ceny, punktów przyrostowych i tabeli porównawczej** (`src/components/Pricing.tsx`)

   - Zaktualizowano lead sekcji `.section-lead` na kanoniczny tekst z wyróżnieniem `<strong>Flat fee per organization, not per seat.</strong>` (FR-002).
   - Dodano `span.pricing-price-note` z wartością `PRICING_PRICE_NOTE` wewnątrz `p.pricing-price` dla każdej z czterech kart (bez dodawania nowego wiersza subgridu).
   - Zaimplementowano wariant `li.pricing-point.pricing-point--intro` (bez ikony check) dla punktów wprowadzających przyrost kończących się dwukropkiem (`Everything in …, plus:`) zgodnie z `ui-spec.md` §4.2.
   - Dodano pod paskiem `div.pricing-ai-bar` semantyczną tabelę porównawczą (`div.pricing-compare` → `h3#pricing-compare-heading` „Compare plans” → `div.pricing-compare-wrap` → `table.pricing-compare-table[aria-labelledby="pricing-compare-heading"]`) z nagłówkiem `thead` (ukryta kolumna `Feature` + 4 kolumny planów), 10 wierszami `tbody` (`th[scope="row"]` + 4 × `td[data-label]`) oraz klasą `pricing-compare-featured` dla kolumny Team, zachowując bez zmian przełącznik AI, efekt odblasku (`usePricingGlow`) oraz brak inline `style` i nagłówków `h4`–`h6` (T002).

3. **Style notki ceny, punktów przyrostowych, paska AI i tabeli porównawczej** (`src/styles/sections.css`)

   - Dodano `.pricing-price-note` (`flex: 0 0 100%`, typografia `--text-small`, `--color-fg-subtle`) oraz `.pricing-point--intro` (`font-weight: 600`, `--color-fg`) zgodnie z `ui-spec.md` §4.1–§4.2.
   - Zaktualizowano reguły paska AI i sekcji AI Usage w kartach: usunięto reguły zależne od starej treści (`.pricing-ai-usage .pricing-ai-swap [data-ai-variant='managed-ai'] p:nth-child(2)`, `.pricing-ai-bar [data-ai-variant='managed-ai'] li:last-child`, `.pricing-ai-bar .pricing-ai-swap > [data-ai-variant='byok']`), ustawiono `align-items: start` oraz dwukolumnową siatkę listy dla obu wariantów (`BYOK` i `Managed AI`) w `@media (min-width: 1024px)`.
   - Dodano style tabeli porównawczej (`.pricing-compare`, `.pricing-compare-heading`, `.pricing-compare-wrap`, `.pricing-compare-table` wraz z `th`/`td`/`thead th`/`tbody th`, wyróżnieniem wiersza ceny i kolumny Team `.pricing-compare-featured` z akcentowym górnym paskiem `inset box-shadow` w nagłówku) w oparciu wyłącznie o istniejące tokeny `--color-*` bez gradientów.
   - Dodano warianty responsywne: `@media (min-width: 768px) and (max-width: 1023px)` (mniejsza czcionka `--text-xs`, padding `12px 8px`, szerokość pierwszej kolumny `18%`), `@media (max-width: 767px)` (układ kart wierszowych z `display: block; width: 100%`, wizualnie ukrytym `thead` bez `display: none` oraz komórkami `td` jako dwukolumnowy grid `2fr / 3fr` z `td::before { content: attr(data-label) }`) oraz mniejszy odstęp `.pricing-compare` dla `@media (max-width: 639px)`, bez modyfikacji siatki 4/2/1, glow, przełącznika, `reduced-motion`, `forced-colors` i `.comparison-table*` (T003).
