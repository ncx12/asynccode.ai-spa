# Technical Plan: Aktualizacja sekcji #comparison, #shift i #contact

## Reuse-First & Architecture Decisions
- **Reuse `PANEL_REGISTER_FREE_URL`** z `src/constants/navigation.ts` (już eksportowana stała `https://panel.asyncode.ai/en/register?plan=free`, używana w `Hero.tsx`, `Pricing.tsx`, `VsCodeWorkflow.tsx`). Zero nowych plików, zero nowych zależności.
- **Reuse `useContactModal`** z `src/components/contact/ContactModalProvider.tsx` w `FinalCta.tsx` bez zmian w kontrakcie modala.
- **Pliki małe (< 250 linii)**: `Comparison.tsx` (248 linii), `TheShift.tsx` (142 linie), `FinalCta.tsx` (77 linii) — bezpieczne do bezpośredniej, lokalnej edycji.

## Exact Files & Symbols (Before → After)
1. `src/components/Comparison.tsx` (`COLUMNS`, `COMPARISON_ROWS`, `Comparison()`):
   - `COLUMNS[0]`: `{ key: 'ide', label: 'IDE Copilots', detail: '(Cursor / Copilot)' }` → `{ key: 'ide', label: 'IDE Copilots & VS Code Agents View', detail: '(Cursor / Copilot / VS Code Agents View)' }`.
   - `COMPARISON_ROWS`: 10 wierszy → 12 wierszy (dodanie `Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP` oraz `Code Wiki & Interactive Codebase Q&A` po `Deterministic Code Test Gate + Cross-Model Review`; aktualizacja `Cost optimization: ...` → `Multi-LLM Cost Routing & BYOK` oraz komórki `asyncode` w `Built for POs, CTOs & Agencies (RBAC)`).
   - `caption`: doprecyzowanie o `VS Code Agents View`.
2. `src/components/TheShift.tsx` (`SHIFT_COLUMNS`):
   - Dodanie 5. elementu w `SHIFT_COLUMNS[1].points` (kolumna `asynchronous`): praca obok VS Code dzięki VS Code Extension + MCP Server, Virtual Diffs i Collision Radar.
3. `src/components/FinalCta.tsx` (`FinalCta()`):
   - Import `PANEL_REGISTER_URL` → `PANEL_REGISTER_FREE_URL` z `../constants/navigation`.
   - `.start-steps a.cta-btn`: `href={PANEL_REGISTER_FREE_URL}`, tekst `Start free ($0 · $5 GitHub credits)` + `<span aria-hidden="true">→</span>`.
   - `.final-cta-panel a.cta-btn`: `href={PANEL_REGISTER_FREE_URL}`, tekst `Start free ($0 · $5 GitHub credits)`.
   - Bez zmian dla przycisków `Book a live demo` (`openContact('live-demo')`) i `Contact us` (`openContact('general')`).
4. `src/styles/sections.css` (opcjonalnie, tylko jeśli dłuższy nagłówek/etykieta `data-label` wymaga korekty zawijania na 375px–1440px+): zachować istniejące zmienne `--comparison-*` i testy CSS w `tests/sales-sections.test.tsx`.

## Blast Radius & Regression Tests
- `tests/landing-page-ui.test.tsx`: zaktualizować asercje nagłówków, 12 wierszy i `data-label` tabeli `#comparison`, tekstu 5. punktu w `#shift` oraz URL/etykiet CTA w `#contact` (`.start-steps` i `.final-cta-panel`).
- `tests/page-architecture.test.tsx`: zaktualizować asercję linku rejestracji w `#contact .start-steps` na `?plan=free` i `Start free ($0 · $5 GitHub credits)`.
- `tests/sales-sections.test.tsx`: zweryfikować brak regresji testów `#comparison` oraz dodać/rozszerzyć asercje integracyjne dla `#contact` (otwieranie `ContactModal` po kliknięciu `Book a live demo`).
- Bramki weryfikacji: `npm run typecheck`, `npm test`, `npm run build`.
