Wdrożyłem rozwiązanie dla zadania „Pricing v3: 1 projekt w Starterze, Well-Tailored Agents & Factory Constitutions, Full Telemetry (Time Points) i pełna tabela funkcji per tier”:

### Co zostało naprawione i dodane

1. **Dane i komponent sekcji Pricing v3** (`src/components/Pricing.tsx`)

   - Zaktualizowano wszystkie cztery karty planów (`Starter`, wyróżniony `Team`, `Agency / Scale`, `Enterprise / Self-Hosted`) zgodnie ze specyfikacją v3: Starter ma jednoznacznie `1 project`, dodano pozycje **Well-Tailored Agents & Factory Constitutions** oraz **Full Agent Telemetry & Config Checkpoints (Time Points)**, zróżnicowano `priceNote` (`Flat team fee · never per-seat` vs. `Custom contract · flat team fee`) oraz zaktualizowano zestaw 6 linków CTA (`4× #contact`, `2× https://panel.asyncode.ai`).
   - Usunięto powtarzany blok `AI Usage` z kart (pozostał wspólny przełącznik `BYOK | Managed AI` i pasek `pricing-ai-bar` z dwoma wariantami `[data-ai-variant]`, bez publicznego procentu narzutu i bez regresji efektu `usePricingGlow`).
   - Zastąpiono 10-wierszową tabelę pełną, semantyczną, pogrupowaną tabelą porównawczą (7 grup `tbody.pricing-compare-group` z `th[scope="rowgroup"][colSpan="5"]`, 36 wierszy funkcji, 5 kolumn `Feature` + 4 plany, komórki `Yes` z ikoną `StrokeIcon`, `—` z ukrytym tekstem `Not included`, fokusowalny kontener scrolla `role="region"`).
   - Dodano 2-liniowy pasek podsumowania `.pricing-compare-footnote` pod tabelą: gwarancje wspólne (`All plans include: ...`) oraz realne widełki tokenów (`Typical raw API token spend: ~$0.35–$1 ... · ~$1.50–$4.50 ...`) ze stylem mono / `tabular-nums`.

2. **Style CSS i responsywność tabeli bez overflow strony** (`src/styles/sections.css`)

   - Usunięto nieużywane reguły `.pricing-ai-usage`, zaktualizowano wyrównanie subgrid kart (`grid-row: span 5`) oraz dodano `.pricing-actions { margin-top: auto }` dla fallbacku bez subgridu.
   - Zastąpiono mobilny układ „wiersz jako karta” przewijaniem poziomym ograniczonym do `.pricing-compare-wrap` (`overflow-x: auto`) z przyklejoną pierwszą kolumną (`position: sticky; inset-inline-start: 0`), nieprzezroczystym tłem z tokenów i widocznym `:focus-visible`.
   - Ostylowano nagłówki grup, komórki `data-value="yes"|"none"`, 2-liniowy pasek `.pricing-compare-footnote` oraz kwoty `.pricing-compare-spend-amount` (`--font-mono`, `tabular-nums`) wyłącznie przy użyciu istniejących tokenów `--color-*`.

3. **Testy kontraktowe i weryfikacja regresji** (`tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`)

   - Zaktualizowano testy `#pricing` w `tests/sales-sections.test.tsx`: weryfikacja 4 kart v3 (w tym `1 project` w Starterze, brak `.pricing-ai-usage`, 2 × `[data-ai-variant]`), higiena treści w obu trybach AI (brak `1–2`, `+25%`, `$20`, `/\bPro\b/`, wszystkie procenty = `0%`), przełączanie `BYOK ↔ Managed AI` bez modyfikacji kart/tabeli/footnote, pełna struktura 7 grup / 36 wierszy tabeli (AC-1…AC-3) oraz 2-liniowy pasek pod tabelą z kwotami `~$0.35–$1` i `~$1.50–$4.50`.
   - Zaktualizowano test integracyjny sekcji `#pricing` w `tests/landing-page-ui.test.tsx` (nowe `expectedPlans`, 6 CTA, brak reguły `.pricing-ai-usage`, obecność `overflow-x: auto` na `.pricing-compare-wrap` i stylu mono/`tabular-nums` dla `.pricing-compare-spend-amount`).
   - Zweryfikowano wszystkie bramki jakości bez modyfikacji `tests/pricing-glow.test.tsx`: `npm run typecheck`, `npm test` (15/15 plików, 218/218 testów) oraz `npm run build` zakończyły się sukcesem.
