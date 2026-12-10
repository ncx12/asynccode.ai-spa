# Plan techniczny: Wyróżnienie i przeniesienie karty `multi-project-cockpit` w `#vscode`

## Reużycie modułów z Code Graph i Blast Radius
- **Reużywane moduły**: `src/constants/vscodeWorkflow.tsx` (dane kart), `src/components/VsCodeWorkflow.tsx` (renderowanie `.vscode-cards`), `src/styles/vscode-workflow.css` (dedykowany arkusz sekcji), `src/styles/tokens.css` (istniejące tokeny `--color-accent-brand`, `--color-accent-brand-soft`, `--shadow-card`, bez edycji `tokens.css`).
- **Wzór estetyczny**: spójny z `.pricing-card--featured` i `.pricing-badge` w `src/styles/sections.css` (obramowanie `color-mix`, subtelna poświata radialna `::before`, pigułka w `--color-accent-brand-soft` / `--color-accent-brand`).
- **Blast Radius**: `src/constants/vscodeWorkflow.tsx` jest importowany przez `src/components/VsCodeWorkflow.tsx` i `src/components/vscode/DualSurfaceWalkthrough.tsx` (który nie korzysta z `VSCODE_CARDS` — brak wpływu) oraz `tests/vscode-workflow.test.tsx` (wymaga aktualizacji asercji kolejności kart i dodania testów wyróżnienia). Brak nowych plików i zależności.

## Kontrakt zmian (Before -> After)

1. **`src/constants/vscodeWorkflow.tsx`** (`VscodeCapabilityCard`, `VSCODE_CARDS`):
   - **Before**: `multi-project-cockpit` na indeksie `3`; brak pól wyróżnienia w `VscodeCapabilityCard`.
   - **After**: dodanie opcjonalnych pól `readonly featured?: boolean` i `readonly featuredBadge?: string` do `VscodeCapabilityCard`; przeniesienie `multi-project-cockpit` na indeks `0` z `featured: true` i `featuredBadge: 'KEY DIFFERENTIATOR'`; pozostałe 5 kart w niezmienionej kolejności i treści.

2. **`src/components/VsCodeWorkflow.tsx`** (`VsCodeWorkflow`):
   - **Before**: `<article className="vscode-cap-card" data-card={card.id}>` z bezpośrednio zagnieżdżonym `<span className="vscode-card-icon">`.
   - **After**: dla karty z `card.featured` dodanie klasy `vscode-cap-card--featured` oraz `data-featured="true"`; opakowanie ikony i opcjonalnej odznaki `<span className="vscode-card-badge">{card.featuredBadge}</span>` w `<div className="vscode-card-head">` (bez inline styles i bez nagłówków `h4–h6`).

3. **`src/styles/vscode-workflow.css`** (sekcja `Capability cards` + `prefers-reduced-motion`):
   - **Before**: jednolity styl `.vscode-cap-card` dla wszystkich 6 kart.
   - **After**: dodanie `.vscode-card-head`, `.vscode-card-badge` oraz `.vscode-cap-card--featured` (pozycjonowanie `relative; isolation: isolate; overflow: hidden;`, obramowanie i cień z `color-mix(in srgb, var(--color-accent-brand) ...)`, subtelna poświata radialna `::before`, górny pasek akcentu lub obrys, zaakcentowana ikona i eyebrow, stan `:hover` w `@media (hover: hover)`). Dodanie `.vscode-cap-card--featured` do `@media (prefers-reduced-motion: reduce)` (`transition: none`). Zero kolorów hex i `rgb/rgba`.

4. **`tests/vscode-workflow.test.tsx`**:
   - **Before**: asercje oczekujące `multi-project-cockpit` na indeksie `3`.
   - **After**: aktualizacja asercji kolejności 6 kart (`multi-project-cockpit` jako `cards[0]` z chipami `['Multi-project select', 'No local clone needed']`), sprawdzenie `data-featured="true"`, `.vscode-cap-card--featured`, `.vscode-card-badge` oraz reguł CSS dla featured card i `prefers-reduced-motion`.
