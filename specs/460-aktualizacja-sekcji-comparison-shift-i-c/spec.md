# Feature Spec: Aktualizacja sekcji #comparison, #shift i #contact (VS Code Agents View, Code Wiki & PLG CTA)

- **Branch**: `460-aktualizacja-sekcji-comparison-shift-i-c`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem
Sekcje `#comparison`, `#shift` i `#contact` (EN-US) nie odzwierciedlają nowego pozycjonowania produktu (współpraca z VS Code i lokalnymi agentami zamiast ich zastępowania, Code Wiki, Virtual Diffs, Collision Radar, MCP) ani nowego lejka PLG Free `$0` (`?plan=free` + `$5` GitHub credits).

## Business Invariants & Requirements
1. **`#comparison` (`src/components/Comparison.tsx`)**:
   - Kolumna 1 konkurencji: `IDE Copilots & VS Code Agents View` z detalem `(Cursor / Copilot / VS Code Agents View)`.
   - Kolumna 2 konkurencji: `Black-Box Cloud Agents` z detalem `(Devin / Factory)`.
   - Dodane 2 nowe wiersze oraz zaktualizowane 2 istniejące wiersze (łącznie 12 wierszy w tabeli):
     - **Nowy**: `Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP` → `Local-only IDE` | `No (separate desktop IDE)` | `Comment inline only` | `Yes (VS Code Extension + MCP Server)`.
     - **Nowy**: `Code Wiki & Interactive Codebase Q&A` → `Chat context only` | `Web DeepWiki (Devin)` | `No` | `Yes (Web + VS Code Sidebar + Insight → FR)`.
     - **Zaktualizowany** (zastępuje `Cost optimization: complexity scale + multi-model`): `Multi-LLM Cost Routing & BYOK` → `Manual / sub-bound` | `Opaque ACUs / no BYOK` | `Fixed` | `10-level routing + Free $0 + BYOK (0% markup)`.
     - **Zaktualizowany**: `Built for POs, CTOs & Agencies (RBAC)` → `Dev-only` | `Dev-focused` | `Dev-only` | `Yes (PO in Web ↔ Dev in VS Code + RBAC)`.
   - Atrybuty `data-label` w komórkach `<td>` muszą automatycznie odzwierciedlać zaktualizowane nagłówki kolumn dla widoku mobilnego (`<= 767px`).
   - Brak inline styles (`style="..."`), pełna czytelność w Light/Dark mode (375px–1440px+).
2. **`#shift` (`src/components/TheShift.tsx`)**:
   - Kolumna `Asynchronous Software Factory (asyncode.ai)` otrzymuje 5. punkt podkreślający brak konieczności porzucania VS Code: natywne rozszerzenie VS Code + MCP Server wpinają asynchroniczną fabrykę, Virtual Diffs i Collision Radar bezpośrednio obok lokalnej pracy programisty.
   - Zachowany dotychczasowy mechanizm `useScrollParallax` i struktura 2 kart.
3. **`#contact` (`src/components/FinalCta.tsx`)**:
   - Oba główne CTA (w bloku `Start in 2 minutes` oraz w `.final-cta-panel`) kierują do `PANEL_REGISTER_FREE_URL` (`https://panel.asyncode.ai/en/register?plan=free`) z etykietą `Start free ($0 · $5 GitHub credits)` (w `Start in 2 minutes` z ozdobną strzałką `<span aria-hidden="true">→</span>`).
   - Przyciski `Book a live demo` (`openContact('live-demo')`) i `Contact us` (`openContact('general')`) pozostają nienaruszone i otwierają `ContactModal`.

## Concrete QA Scenarios
- **QA-1 (Comparison Desktop & Mobile)**: Tabela `#comparison` renderuje 5 kolumn (`Capability` + 4 kolumny narzędzi) i 12 wierszy; `thead th` oraz `td[data-label]` zawierają `IDE Copilots & VS Code Agents View (Cursor / Copilot / VS Code Agents View)`; brak poziomego rozjeżdżania i nakładania etykiet w 375px–1440px+ (Light & Dark).
- **QA-2 (The Shift)**: Karta `Asynchronous Software Factory` w `#shift` zawiera 5 punktów, w tym punkt o VS Code Extension + MCP, Virtual Diffs i Collision Radar.
- **QA-3 (Final CTA & Modal)**: Oba linki primary CTA w `#contact` mają `href="https://panel.asyncode.ai/en/register?plan=free"` i tekst `Start free ($0 · $5 GitHub credits)`; kliknięcie `Book a live demo` otwiera modal kontaktowy z tematem `live-demo`.
- **QA-4 (Build & Automated Regression)**: `npm run typecheck`, `npm test` i `npm run build` kończą się czysto (exit code 0).
