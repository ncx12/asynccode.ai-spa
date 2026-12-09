# Implementation Plan: Synchronizacja sekcji #pricing

## Reuse & Architecture Decisions (Code Graph + Pillar 8)
- **Stop-Growth (`src/components/Pricing.tsx`, 1071 linii)**: wydzielenie danych domenowych, typów i `resolveNextAiMode` do nowego modułu `src/constants/pricing.ts` (zgodnie z konwencją `src/constants/navigation.ts`, `src/constants/costControl.tsx`). `Pricing.tsx` spada do ~300 linii i re-eksportuje dotychczasowe symbole publiczne dla pełnej kompatybilności wstecznej testów.
- **Reużycie z Code Graphu**: `PANEL_REGISTER_URL` i `PANEL_REGISTER_FREE_URL` z `src/constants/navigation.ts`, `useContactModal()` z `src/components/contact/ContactModalProvider.tsx`, `usePricingGlow()` z `src/hooks/usePricingGlow.ts`, `StrokeIcon` z `src/components/icons/StrokeIcon.tsx`, `ContactTopic` z `src/lib/contactForm.ts`. Brak nowych zależności npm.

## Files & Symbols Contract (Before → After)
1. **`src/constants/pricing.ts` (NEW)**:
   - `PricingSelfServePlanId = 'free' | 'starter' | 'team' | 'agency'`, `PricingPlanId = PricingSelfServePlanId | 'enterprise'`.
   - `PRICING_SELF_SERVE_PLANS` (4 plany: `free` `$0`, `starter` `$29`, `team` `$149` featured, `agency` `$399`), `PRICING_ENTERPRISE_PLAN` (`enterprise`, `"From $999+"` / `"/ Custom"`), `PRICING_PLANS = [...PRICING_SELF_SERVE_PLANS, PRICING_ENTERPRISE_PLAN]` (5 kolumn tabeli).
   - `PRICING_COMPARISON_GROUPS` (8 grup, 5 wartości w każdym wierszu: `free`, `starter`, `team`, `agency`, `enterprise`), w tym nowe wiersze `monthly-fr`, `starter-credits`, grupa `ide-ecosystem` oraz zaktualizowane wartości Startera (`Up to 3` projekty/użytkownicy, `Yes` dla Tiered SpecKit i 10-level router).
   - Przeniesione `PRICING_AI_MODES`, `resolveNextAiMode`, `PRICING_ALL_PLANS_INCLUDE`, `PRICING_TYPICAL_TOKEN_SPEND`, `PRICING_TOKEN_SPEND_ROI`, `COMPANY_AUTOMATION_PILLARS`.
2. **`src/components/Pricing.tsx` (MODIFY — redukcja z 1071 do ~300 linii)**:
   - Re-eksport wszystkich symboli z `src/constants/pricing.ts`.
   - Nowy lead w `<header className="section-header pricing-header">`.
   - `<ul ref={gridRef} className="pricing-grid">` renderuje 4 karty z `PRICING_SELF_SERVE_PLANS`.
   - Bezpośrednio pod `.pricing-grid`: `<aside className="pricing-enterprise-band" aria-labelledby="pricing-plan-enterprise">` z `h3#pricing-plan-enterprise`, ceną `tabular-nums`, listą wyróżników oraz `.pricing-actions.pricing-enterprise-actions` z przyciskiem `"Contact sales"` (`openContact('enterprise')`).
   - Tabela `Compare plans` renderuje 5 kolumn z `PRICING_PLANS` (`colSpan={PRICING_PLANS.length + 1}` = `6`) oraz 8 grup; zachowane `.pricing-ai-bar` i `.company-automations-panel`.
3. **`src/styles/sections.css` (MODIFY)**:
   - Style `.pricing-enterprise-band` (layout poziomy desktop → pionowy mobile, zmienne `--color-bg-card`, `--color-border`, `--color-fg`, `tabular-nums`, brak inline styles, pełne wsparcie Dark i `:root[data-theme='light']`).
   - Dostosowanie `.pricing-compare-table` do 6 kolumn (`Feature` 25% + 5 × 15%, `min-width: 860px`) oraz `@media (max-width: 767px)` (sticky `Feature` `156px`, kolumny planów `min-width: 124px`) dla czystego scrolla poziomego przy `375px`.
4. **Tests (MODIFY — Blast Radius)**:
   - `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx`: aktualizacja asercji z 4→5 kolumn, `$49`→`$29`, nowej karty Free `$0`, pasa Enterprise (`.pricing-actions button` pozostaje zgodny z `landing-page-ui.test.tsx:57`), nowej grupy IDE i zakazu `$49`.
   - `tests/pricing-glow.test.tsx`: weryfikacja bez zmian (`.pricing-grid > .pricing-card` zachowuje 4 karty i kontrakt hover/glow).

## Verification Gate
- `npm run typecheck` && `npm test` && `npm run build`
- Brak trafień `$49` w `src/` i `tests/`.
