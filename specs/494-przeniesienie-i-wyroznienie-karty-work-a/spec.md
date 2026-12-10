# Spec: Przeniesienie i wyróżnienie karty „Work Across Multiple Projects in One Window” w sekcji #vscode

- **Branch**: `494-przeniesienie-i-wyroznienie-karty-work-a`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem i cel
W sekcji `#vscode` karta `multi-project-cockpit` („Work Across Multiple Projects in One Window”) znajduje się obecnie na 4. pozycji listy `.vscode-cards` i ma identyczną oprawę wizualną jak pozostałe 5 kart. Celem jest wypromowanie pracy wieloprojektowej w jednym oknie jako głównego wyróżnika rozszerzenia VS Code poprzez przeniesienie karty na 1. pozycję oraz nadanie jej wyraźnego, spójnego z design systemem wyróżnienia (`featured card`).

## Wymagania i inwarianty biznesowe
- **FR-001 (Kolejność kart)**: Karta `multi-project-cockpit` przeniesiona z 4. na 1. pozycję w `VSCODE_CARDS` (`src/constants/vscodeWorkflow.tsx`). Pozostałe 5 kart zachowuje niezmienioną kolejność: `zero-git-stash`, `five-second-delegation`, `collision-protection`, `code-wiki`, `ai-stack`.
- **FR-002 (Niezmienność treści)**: Tytuł (`Work Across Multiple Projects in One Window`), eyebrow (`MULTI-PROJECT COCKPIT`), opis, ikona SVG oraz chipy (`Multi-project select`, `No local clone needed`) pozostają niezmienione merytorycznie.
- **FR-003 (Wyróżnienie wizualne)**: Pierwsza karta jest oznaczona jako wyróżniona (`featured: true`, odznaka `KEY DIFFERENTIATOR`, klasa `.vscode-cap-card--featured`, atrybut `data-featured="true"`). Wyróżnienie wykorzystuje akcent obramowania, subtelny górny pasek/poświatę radialną, zaakcentowaną ikonę oraz pigułkę odznaki — w 100% na tokenach z `src/styles/tokens.css` (`--color-accent-brand`, `--color-accent-brand-soft`, `--color-border`, `--shadow-card`), bez hardkodowanych kolorów hex/rgb/rgba ani inline styles.
- **FR-004 (Rytm siatki i RWD)**: Lista `.vscode-cards` zachowuje symetryczną siatkę bez osieroconych slotów na wszystkich breakpointach (3×2 desktop ≥1024px, 2×3 tablet 640–1023px, 1×6 mobile ≤639px).
- **FR-005 (Motywy i dostępność)**: Kontrast tekstu i odznaki spełnia WCAG AA w trybie ciemnym i jasnym (`html[data-theme='light']`), brak nagłówków `h4–h6`, a przejścia na wyróżnionej karcie są wyłączane w `@media (prefers-reduced-motion: reduce)`.

## Edge Cases
- Zawijanie nagłówka karty na wąskich ekranach (≤480px): układ `.vscode-card-head` (ikona + odznaka) używa `flex-wrap: wrap` z `gap`, aby odznaka nie wypychała kontenera w poziomie (`overflow-x` zabronione).
- Tryb `prefers-reduced-motion: reduce`: brak animacji i `transition: none` dla `.vscode-cap-card--featured`.

## Scenariusze QA (automatyczne i wizualne)
1. **Kolejność i treść (Vitest)**: `cards[0]` w `.vscode-cards` ma `data-card="multi-project-cockpit"`, `data-featured="true"`, odznakę `KEY DIFFERENTIATOR` oraz chipy `['Multi-project select', 'No local clone needed']`; pozostałe 5 kart zachowuje pierwotną kolejność i nie ma `data-featured`.
2. **Kontrakt CSS i dostępności (Vitest)**: `src/styles/vscode-workflow.css` nie zawiera kolorów hex ani `rgb/rgba`, definiuje reguły `.vscode-cap-card--featured` oparte na `var(--color-accent-brand)` oraz wyłącza przejścia w `@media (prefers-reduced-motion: reduce)`; brak atrybutów `[style]` i nagłówków `h4–h6`.
3. **Weryfikacja wizualna (UI/UX Review — poza zadaniami CLI)**: Sprawdzenie wyróżnienia 1. karty, czytelności odznaki i symetrii siatki w trybie ciemnym i jasnym na desktop (≥1024px), tablet (768px) oraz mobile (375px).
