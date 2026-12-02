# Implementation Plan: Pricing v2 — Flat Team Fee + tabela porównawcza

## Analiza Code Graph & Reuse-First

- **`src/components/Pricing.tsx`** (konsumenci: `src/App.tsx`, `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx` — import `PRICING_PLANS`, `resolveNextAiMode`) — rozszerzany w miejscu. Dane planów, trybów AI i wierszy tabeli zostają współlokowane (konwencja z #313; jedyny konsument → brak `constants/pricing.ts`, Rule of Three). Przełącznik, `resolveNextAiMode`, `usePricingGlow(gridRef)` i markup `pricing-ai-swap` — **bez zmian logiki**.
- **`src/hooks/usePricingGlow.ts`**, **`src/lib/parallax.ts`** — bez zmian (zero blast radius). `tests/pricing-glow.test.tsx` renderuje `<Pricing />` i wymaga ≥2 `.pricing-card` — nadal spełnione.
- **`.comparison-table*` w `src/styles/sections.css`** (sekcja Comparison, `src/components/Comparison.tsx`) — wzorzec responsywny (`table-layout: fixed`, <768 px bloki z `td::before { content: attr(data-label) }`, `thead` ukryty jak `.visually-hidden`). Kopiujemy **wzorzec** do nowych selektorów `.pricing-compare-*` (inna kolumna wyróżniona, inny breakpoint-scope); nie modyfikujemy reguł Comparison. Klasa `.visually-hidden` już istnieje — reużyta.
- **Tokeny** `--color-*`, `--space-*`, `--text-*`, `--radius-*` (dark + `:root[data-theme='light']`) — wystarczą, bez nowych tokenów i gradientów.
- **Brak nowych zależności** — natywny `<table>`, CSS.

## Decyzje architektoniczne

1. **Semantyczna `<table>`** (nie grid ARIA): 10 wierszy × 4 kolumny ma prawdziwe nagłówki wierszy i kolumn; `caption` zastąpiony `aria-labelledby` → `h3#pricing-compare-heading`. Na mobile ten sam DOM, przekształcany CSS-em w karty (`data-label`), więc brak duplikatu treści i brak poziomego scrolla.
2. **Dane tabeli jako `PRICING_COMPARISON_ROWS`**: `{ id, label, values: Record<PricingPlanId, string> }` — `Record` wymusza w typach kompletność 4 planów w każdym wierszu. Kolumny generowane z `PRICING_PLANS` (nazwa, `featured`).
3. **Cena `from $999`**: `price: 'from $999'`, `pricePeriod: '/ month'` — spójne z kontraktem `.pricing-price-amount` / `.pricing-price-period`; „Custom” w opisie karty i w komórce tabeli.
4. **Oznaczenie flat fee**: stała `PRICING_PRICE_NOTE = 'Flat fee per organization, not per seat'` renderowana jako `span.pricing-price-note` wewnątrz `p.pricing-price` — nie zwiększa liczby wierszy subgridu karty (`grid-row: span 6` pozostaje).
5. **Przełącznik AI**: tylko podmiana literałów w `PRICING_AI_MODES`; usunięcie „+25%”, „$20”, „Typical PR cost”; brak publicznego procentu narzutu.
6. **Kolejność w DOM**: `ul.pricing-grid` → `div.pricing-ai-bar` → `div.pricing-compare` (pasek AI zostaje blisko przełącznika i kart; tabela „pod kartami”).
7. **Selektory z gradientem** — nic nowego (tabela bez gradientów), allowlista w `tests/landing-page-ui.test.tsx` bez zmian.

## Pliki i symbole (Before → After)

1. **`src/components/Pricing.tsx`**
   - `PricingPlanId`: `'starter' | 'pro' | 'team' | 'enterprise'` → `'starter' | 'team' | 'agency' | 'enterprise'`.
   - `PRICING_PLANS`: 4 plany wg `spec.md` FR-001 (Team `featured` + `badge: 'Most popular'`; Enterprise `price: 'from $999'`, `pricePeriod: '/ month'`). CTA bez zmian (Starter: 2, reszta: 1).
   - `PRICING_AI_MODES`: treści wg FR-004.
   - Nowe: `export const PRICING_PRICE_NOTE`, `export interface PricingComparisonRow`, `export const PRICING_COMPARISON_ROWS` (10 wierszy wg FR-003).
   - `Pricing()`: nowy lead (FR-002); `span.pricing-price-note` w `p.pricing-price`; po `div.pricing-ai-bar` nowy blok `div.pricing-compare` (h3 + wrap + table). Reszta (toggle, glow, swap) bez zmian.
2. **`src/styles/sections.css`** (blok „Section 8: Pricing”, przed `@supports (grid-template-rows: subgrid)`)
   - Nowe: `.pricing-price-note` (display:block, `--text-small`, `--color-fg-subtle`), `.pricing-compare` (margin-top `--space-32`), `.pricing-compare-wrap` (border, `--radius-lg`, `overflow: hidden`, `min-width: 0`), `.pricing-compare-table` (`width:100%`, `table-layout: fixed`, `border-collapse: collapse`, `overflow-wrap: anywhere`), komórki (padding, border, `vertical-align: top`), `thead th`, `tbody th` (szer. ~20%), `.pricing-compare-featured` (`background-color: var(--color-bg-card-hover)`, `color: var(--color-fg)`), `@media (max-width: 767px)` stacking jak `.comparison-table`. Opcjonalna zmiana: usunięcie reguły `.pricing-ai-usage .pricing-ai-swap [data-ai-variant='managed-ai'] p:nth-child(2)` (pogrubienie „Provider API rates + 25%”) → zastąpić brakiem pogrubienia lub `p:first-child` zgodnie z nową treścią; usunąć/dostosować `.pricing-ai-bar [data-ai-variant='managed-ai'] li:last-child` (wyróżniało „$20”) — wyróżnić ostatnią linię („Hard pause at $0…”) lub zdjąć wyróżnienie.
   - Bez zmian: siatka 4/2/1, glow, toggle, reduced-motion, forced-colors.
3. **`tests/sales-sections.test.tsx`** (`describe('#pricing')`) i **`tests/landing-page-ui.test.tsx`** (test „renders the Pricing region…”) — aktualizacja kontraktów (patrz tasks.md T004).

## Blast radius

- `Pricing.tsx`: `App.tsx` importuje tylko default export — bez zmian API. Testy importujące `PRICING_PLANS` (`landing-page-ui`, długość 4 — nadal 4) i `resolveNextAiMode` (bez zmian). `pricing-glow.test.tsx` — regresja do potwierdzenia przez pełny `npm test`.
- `sections.css`: dodajemy tylko selektory `.pricing-*`; testy CSS w `landing-page-ui`/`multi-llm-cost-control` parsują reguły całego pliku (allowlista gradientów, brak inline) — nowe reguły bez gradientów i bez nowych `@keyframes`.
- Test globalny „zero `[style]`, brak h4–h6” w `sales-sections` (`<App />`) — tabela jej nie narusza (h3 + brak inline).

## Ryzyka

- Zbyt wąskie kolumny tabeli na 768–1023 px → mniejsza czcionka (`--text-xs`) i mniejszy padding jak w Comparison.
- Wysokość subgridu kart rośnie przy dłuższych punktach — pozostaje spójna (subgrid wyrównuje wiersze).
