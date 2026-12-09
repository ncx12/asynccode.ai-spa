# Implementation Plan: Synchronizacja sekcji `#pricing`

## Code Graph Reuse & File-Size Discipline (Pillar 2 & Pillar 8)
- **Reuse**: `PANEL_REGISTER_URL` i `PANEL_REGISTER_FREE_URL` (`src/constants/navigation.ts`), `usePricingGlow` (`src/hooks/usePricingGlow.ts`), `useContactModal` (`src/components/contact/ContactModalProvider.tsx`), `ContactTopic` (`src/lib/contactForm.ts`), `StrokeIcon` (`src/components/icons/StrokeIcon.tsx`).
- **Stop-Growth Refactor**: `src/components/Pricing.tsx` ma obecnie **1071 linii** (> próg 800–1000 linii). Wydzielamy wszystkie typy i stałe cennika (łącznie z `resolveNextAiMode`) do nowego modułu `src/constants/pricing.ts` (spójnego z `src/constants/howItWorks.tsx`, `costControl.tsx`, `vscodeWorkflow.tsx`), a w `src/components/Pricing.tsx` pozostawiamy cienki komponent prezentacyjny (~320 linii) z re-eksportem publicznych symboli (`PRICING_PLANS`, `PRICING_SELF_SERVE_PLANS`, `PRICING_ENTERPRISE_PLAN`, `resolveNextAiMode`, typy).

## Exact Files & Symbols (Before → After)
1. **`src/constants/pricing.ts` (NEW)**:
   - `PricingPlanId`: `'starter' | 'team' | 'agency' | 'enterprise'` → `'free' | 'starter' | 'team' | 'agency' | 'enterprise'`.
   - `PRICING_SELF_SERVE_PLANS` (4 karty: `free` `$0`, `starter` `$29`, `team` `$149` featured, `agency` `$399`), `PRICING_ENTERPRISE_PLAN` (`enterprise`, `From $999+` / `/ Custom`, `contactTopic: 'enterprise'`), `PRICING_PLANS = [...PRICING_SELF_SERVE_PLANS, PRICING_ENTERPRISE_PLAN]` (5 planów dla tabeli).
   - `PRICING_COMPARISON_GROUPS`: 7 → 8 grup (nowa `ide-ecosystem`: `IDE Integration & Developer Ecosystem`), wartości dla wszystkich 5 `PricingPlanId`, dodane `monthly-fr` i `starter-credits`, zaktualizowane wartości Startera (`Up to 3`, `Tiered SpecKit: Yes`, `10-level router: Yes`).
   - `PRICING_AI_MODES`, `resolveNextAiMode`, `PRICING_ALL_PLANS_INCLUDE`, `PRICING_TYPICAL_TOKEN_SPEND`, `PRICING_TOKEN_SPEND_ROI`, `COMPANY_AUTOMATION_PILLARS`.
2. **`src/components/Pricing.tsx` (EDIT)**:
   - Import + re-export symboli z `src/constants/pricing.ts`.
   - Zaktualizowany `.section-lead`; `.pricing-grid` renderuje `PRICING_SELF_SERVE_PLANS` (4 karty, `usePricingGlow` bez zmian); bezpośrednio pod `.pricing-grid` nowy poziomy pas `<article className="pricing-enterprise-bar" aria-labelledby="pricing-plan-enterprise">` z `PRICING_ENTERPRISE_PLAN` i `openContact('enterprise')`; `.pricing-ai-bar` bez zmian; `.pricing-compare-table` iteruje po 5-elementowym `PRICING_PLANS` (`colSpan={PRICING_PLANS.length + 1}` = 6); `.company-automations-panel` bez zmian.
3. **`src/styles/sections.css` (EDIT)**:
   - Nowe style `.pricing-enterprise-bar` (grid poziomy desktop → kolumnowy mobile, `tabular-nums`, tokeny Light/Dark + `forced-colors`).
   - Korekta `.pricing-compare-table` pod 6 kolumn (`min-width: 900px`, kolumna 1: `28%`, kolumny 2–6: `14.4%`; `@media (max-width: 767px)`: kolumna 1 `150px`, kolumny planów `min-width: 124px` dla płynnego scrolla na 375px).
4. **Tests (EDIT)**: `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx` — aktualizacja oczekiwań pod 4 karty Self-Serve + pas Enterprise + 5-kolumnową / 8-grupową macierz, asercje braku `$49` oraz weryfikacja `?plan=free|starter|team|agency` i `openContact('enterprise')`.

## Blast Radius
- `src/components/Pricing.tsx` używany wyłącznie przez `src/App.tsx` (props brak — zero zmian w `App.tsx`).
- `usePricingGlow` obserwuje `.pricing-card` w `gridRef` — nadal 4 karty w `.pricing-grid`, brak regresji w `tests/pricing-glow.test.tsx`.
- Istniejące reguły `.pricing-grid`, `.pricing-card`, `.pricing-compare-wrap`, `.pricing-compare-table` w `src/styles/sections.css` zachowują kontrakty regex z `tests/landing-page-ui.test.tsx` i `tests/pricing-glow.test.tsx`.
