# Technical Implementation Plan: Pricing — Live chat support w każdym planie

## Reuse & Architecture Assessment (Code Graph)

- **Moduł docelowy**: `src/components/Pricing.tsx` (używany przez `src/App.tsx` oraz 3 pliki testowe). Zmiana ogranicza się do aktualizacji literałów w 3 istniejących eksportowanych stałych danych — brak nowych plików, komponentów, stylów ani zależności (zasada proporcjonalności dla pliku 956 linii: lokalna edycja danych bez refaktoru).
- **Blast Radius**: `tests/sales-sections.test.tsx` (asercje na wierszu `Support` i stopce `All plans include`) oraz `tests/landing-page-ui.test.tsx` (snapshot dokładnej tablicy `points` w `PRICING_PLANS`). `tests/pricing-glow.test.tsx` nie zależy od copy, ale wchodzi w regresję.

## Exact Edits (Before -> After Contract)

### 1. `src/components/Pricing.tsx`
- **`PRICING_PLANS`** (`points` w 4 planach):
  - `starter`: dopisać `'Live chat support'` na końcu `points`.
  - `team`: dopisać `'Live chat support'` na końcu `points`.
  - `agency`: `'Priority onboarding & support'` -> `'Priority onboarding'`, następnie dopisać `'Live chat support'` na końcu `points`.
  - `enterprise`: dopisać `'Live chat support'` na końcu `points`.
- **`PRICING_COMPARISON_GROUPS`** (grupa `Governance, Security & Support`, wiersz `id: 'support'`):
  - Before: `{ starter: 'Standard', team: 'Standard', agency: 'Priority', enterprise: 'Dedicated + SLA' }`
  - After: `{ starter: 'Live chat', team: 'Live chat', agency: 'Live chat', enterprise: 'Live chat' }`
  - Wiersz `id: 'dedicated-sla'` pozostaje nietknięty (`— / — / — / Yes`).
- **`PRICING_ALL_PLANS_INCLUDE`**:
  - Before: `['Encrypted secrets at rest', 'Configurable per-FR cost cap', 'Zero charges for failed infrastructure runs']`
  - After: dopisać `'Live chat support'` jako 4. element.

### 2. `tests/sales-sections.test.tsx` & `tests/landing-page-ui.test.tsx`
- `tests/sales-sections.test.tsx`: zaktualizować oczekiwanie `rowMap.get('Support')` na `['Live chat', 'Live chat', 'Live chat', 'Live chat']`, dodać jawną asercję `rowMap.get('Dedicated SLA')` = `['—', '—', '—', 'Yes']` oraz zaktualizować oczekiwaną pierwszą linię stopki `.pricing-compare-footnote-line` o ` · Live chat support.`.
- `tests/landing-page-ui.test.tsx`: zaktualizować `expectedPlans` dla wszystkich 4 planów (`'Live chat support'` na końcu każdego, `'Priority onboarding'` w `agency`) oraz zweryfikować brak duplikatów `'Live chat support'` w punktach planów.

## Verification Gates

- `npm run test` (Vitest — w tym `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/pricing-glow.test.tsx`), `npm run typecheck` (lub `npx tsc --noEmit`), `npm run build`.
