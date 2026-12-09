# Implementation Plan: Aktualizacja sekcji #comparison, #shift i #contact

## Reuse-First & Code Graph Alignment
- **Reuse**: `PANEL_REGISTER_FREE_URL` z `src/constants/navigation.ts` (już zdefiniowana jako `https://panel.asyncode.ai/en/register?plan=free` i używana w `Hero.tsx`, `Pricing.tsx`, `VsCodeWorkflow.tsx`).
- **Reuse**: `useContactModal` z `src/components/contact/ContactModalProvider.tsx` oraz istniejące style `.comparison-table`, `.shift-list`, `.start-steps`, `.final-cta-actions` w `src/styles/sections.css`.
- **Blast Radius**: Wszystkie 3 komponenty są importowane wyłącznie przez `src/App.tsx` (`importedByCount = 1`). Testy regresyjne sprawdzające dokładne treści znajdują się w `tests/landing-page-ui.test.tsx` i `tests/page-architecture.test.tsx`.

## Exact Files & Symbols to Edit (Before -> After)

1. **`src/components/Comparison.tsx`** (`COLUMNS`, `COMPARISON_ROWS`)
   - **Before**: `COLUMNS[0]` ma `{ key: 'ide', label: 'IDE Copilots', detail: '(Cursor / Copilot)' }`; `COMPARISON_ROWS` ma 10 wierszy (w tym `Cost optimization: complexity scale + multi-model` oraz `Built for POs, CTOs & Agencies (RBAC)` z `Yes (intake chat + RBAC + telemetry)`).
   - **After**: `COLUMNS[0]` ma `{ key: 'ide', label: 'IDE Copilots & VS Code Agents View', detail: '(Cursor / Copilot / VS Code Agents View)' }`; `COMPARISON_ROWS` ma 12 wierszy: dodane `Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP` i `Code Wiki & Interactive Codebase Q&A`, zaktualizowane `Multi-LLM Cost Routing & BYOK` oraz `Built for POs, CTOs & Agencies (RBAC)`.

2. **`src/components/TheShift.tsx`** (`SHIFT_COLUMNS`)
   - **Before**: Kolumna `id: 'asynchronous'` zawiera 4 punkty.
   - **After**: Kolumna `id: 'asynchronous'` zawiera 5 punktów — dopisany punkt EN-US o pozostaniu w VS Code dzięki VS Code Extension + MCP Server (Virtual Diffs + Collision Radar obok lokalnej pracy).

3. **`src/components/FinalCta.tsx`** (`FinalCta`)
   - **Before**: Importuje `PANEL_REGISTER_URL`; primary CTA w `.start-steps` to `Create your workspace →`, a w `.final-cta-panel` to `Start building now`.
   - **After**: Importuje `PANEL_REGISTER_FREE_URL`; oba primary CTA kierują do `PANEL_REGISTER_FREE_URL` z etykietą `Start free ($0 · $5 GitHub credits)` (w `.start-steps` ze strzałką `→`); przyciski `Book a live demo` i `Contact us` bez zmian.

4. **`tests/landing-page-ui.test.tsx` & `tests/page-architecture.test.tsx`**
   - **Before**: Asercje sprawdzają 10 wierszy `#comparison`, stary nagłówek `IDE Copilots (Cursor / Copilot)` oraz stare CTA i `PANEL_REGISTER_URL` w `#contact`.
   - **After**: Zaktualizowane asercje dla 12 wierszy `#comparison`, nowego nagłówka kolumny `ide` i `data-label`, nowego punktu w `#shift` oraz CTA `Start free ($0 · $5 GitHub credits)` z `PANEL_REGISTER_FREE_URL` w `#contact`.

## Verification Gates
- `npm run typecheck`
- `npm test`
- `npm run build`
