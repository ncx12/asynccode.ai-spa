# Plan techniczny: Pricing v3 — pełna tabela funkcji per tier

**Branch**: `318-pricing-v3-1-projekt-w-starterze-well-ta` · **Spec**: `spec.md`

## Kontekst techniczny
- Stack: React 18 + TypeScript 5 + Vite 5, testy Vitest + jsdom (`npm test`), `npm run typecheck`, `npm run build`. Brak nowych zależności.
- Komponent: `src/components/Pricing.tsx` (dane + render w jednym pliku — konwencja z #313/#314; pozostaje tak, żeby nie wprowadzać jednorazowych plików).
- Style: `src/styles/sections.css`, blok `/* ── Section 8: Pricing (#pricing) ── */` (linie ~3186–3875).
- Hook glow: `src/hooks/usePricingGlow.ts` — **bez zmian** (działa na `.pricing-card` przez delegację na `ul.pricing-grid` ref).

## Drabinka decyzyjna (Reuse-First)
1. **Potrzebne?** Tak — FR-001…FR-005.
2. **Istnieje?**
   - `PRICING_PLANS`, `PricingPlan`, `PRICING_AI_MODES`, `resolveNextAiMode`, render kart/toggle/paska — reużywamy, zmieniamy dane.
   - `StrokeIcon` (`src/components/icons/StrokeIcon.tsx`) — ikona check (już użyta dla punktów) reużyta w komórkach `Yes`.
   - `.visually-hidden` (`src/styles/sections.css:115`) — dla „Not included”.
   - Wzorzec intro-punktu (`point.endsWith(':')`) — bez zmian.
   - `Comparison.tsx` / `.comparison-table` — **nie reużywamy** (inna sekcja, inny model danych); nie modyfikujemy.
3. **Natywne API**: semantyczne `<table>`, wiele `<tbody>`, `th[scope=rowgroup]`, `colSpan`, `position: sticky`, `overflow-x: auto` — bez bibliotek.
4. **Zależności**: brak nowych.
5. **Nowy kod**: tylko nowe struktury danych tabeli w `Pricing.tsx` + CSS.

## Model danych (`src/components/Pricing.tsx`)

```ts
export type PricingPlanId = 'starter' | 'team' | 'agency' | 'enterprise'; // bez zmian
export type PricingCtaVariant = 'primary' | 'secondary';                  // bez zmian
export type PricingAiModeId = 'byok' | 'managed-ai';                       // bez zmian

export interface PricingAiMode {          // usunięte: cardLines
  readonly id: PricingAiModeId;
  readonly label: string;
  readonly barLines: readonly string[];   // treść bez zmian
}

export interface PricingPlan {
  readonly id: PricingPlanId;
  readonly name: string;
  readonly description: string;
  readonly points: readonly string[];
  readonly price: string;
  readonly pricePeriod?: string;
  readonly priceNote: string;             // NOWE — zastępuje PRICING_PRICE_NOTE
  readonly compareName: string;           // NOWE — nagłówek kolumny tabeli ('Enterprise' dla enterprise)
  readonly comparePrice: string;          // NOWE — '($49)' | '($149)' | '($399)' | '(Custom)'
  readonly badge?: string;
  readonly ctas: readonly PricingCta[];
  readonly featured?: boolean;
}

export const PRICING_NOT_INCLUDED = '—';
export const PRICING_INCLUDED = 'Yes';

export interface PricingComparisonRow {   // bez zmian kształtu
  readonly id: string;
  readonly label: string;
  readonly values: Record<PricingPlanId, string>;
}

export interface PricingComparisonGroup { // NOWE
  readonly id: string;                    // np. 'scale-limits', 'pipeline', 'agents-constitutions',
                                          //     'verification', 'routing-cost', 'telemetry', 'governance'
  readonly title: string;
  readonly rows: readonly PricingComparisonRow[];
}

export const PRICING_COMPARISON_GROUPS: readonly PricingComparisonGroup[]; // 7 grup / 36 wierszy wg spec FR-003
export const PRICING_ALL_PLANS_INCLUDE: readonly string[] = [
  'Encrypted secrets at rest',
  'Configurable per-FR cost cap',
  'Zero charges for failed infrastructure runs',
];
```

- `PRICING_PRICE_NOTE` i `PRICING_COMPARISON_ROWS` — **usunięte** (jedynymi konsumentami są `Pricing.tsx` i testy, które są aktualizowane w tym FR; zweryfikowane grep-em).
- Helper do wartości: krótki `const yes4 = { starter: 'Yes', team: 'Yes', agency: 'Yes', enterprise: 'Yes' }`-podobne obiekty są dozwolone tylko jeśli skracają dane czytelnie; preferowany jawny zapis 4 wartości (dane kanoniczne, łatwe do diffu). Brak fabryk/klas.
- `id` wierszy: kebab-case unikalne w całej tabeli (np. `flat-fee`, `projects`, `users`, `parallel-agents`, `four-role-pipeline`, …, `encrypted-secrets`, `support`).

## Render (zmiany w JSX)

1. **Karty**: usuń cały `div.pricing-ai-usage`; `span.pricing-price-note` → `{plan.priceNote}`. Reszta (head, badge, punkty z intro, CTA z `aria-describedby`) bez zmian.
2. **Pasek AI**: bez zmian (`activeAiMode`, swap `barLines`).
3. **Tabela**:
   ```tsx
   <div className="pricing-compare">
     <h3 id="pricing-compare-heading" className="pricing-compare-heading">Compare plans</h3>
     <div className="pricing-compare-wrap" role="region" aria-labelledby="pricing-compare-heading" tabIndex={0}>
       <table className="pricing-compare-table" aria-labelledby="pricing-compare-heading">
         <thead><tr>
           <th scope="col">Feature</th>
           {PRICING_PLANS.map(plan => (
             <th key scope="col" className={featured ? 'pricing-compare-featured' : undefined}>
               <span className="pricing-compare-plan">{plan.compareName}</span>{' '}
               <span className="pricing-compare-price">{plan.comparePrice}</span>
             </th>))}
         </tr></thead>
         {PRICING_COMPARISON_GROUPS.map(group => (
           <tbody key={group.id} className="pricing-compare-group">
             <tr className="pricing-compare-group-row">
               <th scope="rowgroup" colSpan={PRICING_PLANS.length + 1}>{group.title}</th>
             </tr>
             {group.rows.map(row => (
               <tr key={row.id}>
                 <th scope="row">{row.label}</th>
                 {PRICING_PLANS.map(plan => renderCompareCell(row.values[plan.id], plan))}
               </tr>))}
           </tbody>))}
       </table>
     </div>
     <p className="pricing-compare-footnote"><strong>All plans include:</strong> {PRICING_ALL_PLANS_INCLUDE.join(' · ')}.</p>
   </div>
   ```
4. `renderCompareCell` — lokalna funkcja w module (nie eksportowana, nie osobny plik): zwraca `td` z `data-value` = `yes` | `none` | `text` oraz klasą `pricing-compare-featured` dla Team:
   - `Yes` → `<span className="pricing-compare-check"><StrokeIcon size={16}><path d="M20 6 9 17l-5-5" /></StrokeIcon></span>Yes`
   - `—` → `<span aria-hidden="true">—</span><span className="visually-hidden">Not included</span>`
   - inne → tekst.
   - `StrokeIcon` sam ustawia `aria-hidden="true"` na `<svg>` (zweryfikowane), więc wrapper `span.pricing-compare-check` nie potrzebuje dodatkowego atrybutu; zero inline `style`.

## CSS (`src/styles/sections.css`, blok Section 8)

**Usunąć**:
- `.pricing-ai-usage`, `.pricing-ai-usage .pricing-ai-swap > *`, `.pricing-ai-usage .pricing-ai-swap p` (zostaje `.pricing-ai-usage-label` — używana w pasku).
- W bloku `@supports (grid-template-rows: subgrid)`: `.pricing-ai-usage` z selektora `align-self: end`; `grid-row: span 6` → `span 5`.
- Cały blok `@media (max-width: 767px)` dotyczący `.pricing-compare-*` (układ kart, `td::before attr(data-label)`); blok `@media (min-width: 768px) and (max-width: 1023px)` dla tabeli — zastąpiony nowymi regułami (patrz niżej).
- `.pricing-compare-table tbody tr:first-child td` (wyróżnianie wiersza „Price” z #314 — już nie istnieje).

**Dodać / zmienić**:
- `.pricing-actions { margin-top: auto; }` (fallback bez subgridu — CTA przyklejone do dołu, wcześniej robił to `.pricing-ai-usage`).
- `.pricing-compare-wrap { overflow-x: auto; overscroll-behavior-x: contain; … }` (zamiast `overflow: hidden`), `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }`.
- `.pricing-compare-table { min-width: 760px; table-layout: fixed; width: 100%; … }` (zostaje `table-layout: fixed`, `tabular-nums`, `overflow-wrap: anywhere`).
- Pierwsza kolumna: `.pricing-compare-table thead th:first-child, .pricing-compare-table tbody th[scope='row'] { width: 32%; position: sticky; inset-inline-start: 0; z-index: 1; background-color: var(--color-bg-card); }` (thead: `--color-bg-soft`).
- `.pricing-compare-price` — `display: block`, `--color-fg-muted`, `font-weight: 500`, `tabular-nums`.
- `.pricing-compare-group-row th` — `--color-bg-soft`, `font-family: var(--font-mono)`, `--text-eyebrow`, uppercase, `letter-spacing: 0.08em`, `--color-fg-subtle` → zweryfikować AA; jeśli `--color-fg-subtle` nie spełnia AA na `--color-bg-soft`, użyć `--color-fg-muted`.
- `td[data-value='none'] { color: var(--color-fg-subtle); }`, `td[data-value='yes'] { color: var(--color-fg); }`, `.pricing-compare-check { display: inline-flex; vertical-align: -0.2em; margin-inline-end: var(--space-4); color: var(--color-accent-brand); }` (akcent jak kropki w pasku AI).
- `.pricing-compare-footnote` — `margin: var(--space-16) 0 0`, `padding: var(--space-16) var(--space-20)`, `border: 1px solid var(--color-border)`, `border-radius: var(--radius-lg)`, `background-color: var(--color-bg-card)`, `--text-small`, `--color-fg-muted`, `overflow-wrap: anywhere`; `strong { color: var(--color-fg); }`.
- `@media (max-width: 1023px)`: mniejszy padding komórek (`var(--space-12)`) i `--text-xs` dla `td`.
- `forced-colors`: `.pricing-compare-wrap:focus-visible { outline-color: Highlight; }` opcjonalnie — bez gradientów.
- Bez zmian: siatka 4/2/1, glow (`.section-pricing .pricing-card::before`, hover-gating media query), toggle, reduced-motion swap, `.comparison-table*`.

## Blast radius
| Moduł | Konsumenci | Wpływ | Działanie |
|---|---|---|---|
| `src/components/Pricing.tsx` (importedBy: 4) | `src/App.tsx`, `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`, `tests/pricing-glow.test.tsx` | Usunięte eksporty `PRICING_PRICE_NOTE`, `PRICING_COMPARISON_ROWS`, pole `cardLines`; nowe pola `PricingPlan` | `App.tsx` używa tylko default export — bez zmian. Testy sales/landing aktualizowane (T003). `pricing-glow` — bez modyfikacji, musi przejść (tylko `.pricing-card`, ≥2 karty). |
| `src/styles/sections.css` | cała strona | Zmiany ograniczone do selektorów `.pricing-*` | Testy CSS w `landing-page-ui` (siatka 4/2/1, glow hover-gating) muszą przejść; asercja `@media (max-width: 767px) … .pricing-compare-table … display: block` zastąpiona asercją `overflow-x: auto` na `.pricing-compare-wrap`. Inne testy z allowlistą gradientów — brak nowych gradientów. |

## Ryzyka
- **Overflow strony na 375px**: tabela `min-width: 760px` musi siedzieć w kontenerze z `overflow-x: auto` i `min-width: 0` — rodzic `.container`/`.pricing-compare` nie może się rozszerzać (grid/flex child → `min-width: 0`).
- **Sticky kolumna + `border-collapse: collapse`**: obramowania mogą „znikać” przy scrollu — akceptowalne; tło komórki sticky musi być nieprzezroczyste (token), w tym dla kolumny featured nie dotyczy (sticky tylko pierwsza kolumna).
- **Test `/\bPro\b/`**: nowa treść zawiera `PO`, `Projects`, `Priority` — nie pasują do `\bPro\b`. OK.
- **`%` w sekcji**: jedyne wystąpienia `0% markup` (BYOK bar + wiersz tabeli). Test negatywny powinien sprawdzać, że wszystkie dopasowania `/\d+(\.\d+)?%/g` to `0%`.

## Strategia testów
- `tests/sales-sections.test.tsx` (`describe('#pricing')`): karty v3 (dosłowne punkty/opisy/CTA/priceNote), brak `.pricing-ai-usage`, 2 × `[data-ai-variant]`, przełącznik + snapshot kart i tabeli stabilny, tabela 7 grup / 36 wierszy z asercjami AC-1…AC-3, footnote, higiena treści, klawiatura (bez zmian).
- `tests/landing-page-ui.test.tsx` („renders the Pricing region…”): `expectedPlans` v3, CTA = 6 (4× `#contact`, 2× panel), CSS: siatka 4/2/1 i glow bez zmian, `.pricing-compare-table` `table-layout: fixed`, `.pricing-compare-wrap` `overflow-x: auto`, brak reguły `.pricing-ai-usage {`.
- `tests/pricing-glow.test.tsx` — bez zmian.
