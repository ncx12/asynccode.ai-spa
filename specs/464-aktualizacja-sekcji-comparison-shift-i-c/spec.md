# Feature Spec: Aktualizacja sekcji #comparison, #shift i #contact

**Branch**: `464-aktualizacja-sekcji-comparison-shift-i-c`  
**Complexity**: LOW  
**UI Scope**: YES  

## Problem & Goal
Landing page (EN-US) wymaga uspójnienia trzech istniejących sekcji z aktualnym pozycjonowaniem produktu (Asyncode współpracuje z VS Code i lokalnymi agentami poprzez VS Code Extension + MCP Server oraz Code Wiki) i lejkiem PLG Free `$0` (`?plan=free` + `$5` GitHub credits).

## Functional Requirements & Business Invariants
- **FR-001 (`#comparison` — `src/components/Comparison.tsx`)**:
  - Zaktualizować nagłówek kolumny `ide` na `IDE Copilots & VS Code Agents View` z dopiskiem `(Cursor / Copilot / VS Code Agents View)` oraz zachować `Black-Box Cloud Agents` z `(Devin / Factory)`.
  - Dodać 2 nowe wiersze porównawcze i zaktualizować 2 istniejące (łącznie 12 wierszy, zachowując 4 kolumny narzędzi oraz atrybuty `data-label` dla widoku mobilnego):
    1. `Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP`: `Local-only IDE` | `No (separate desktop IDE)` | `Comment inline only` | `Yes (VS Code Extension + MCP Server)`
    2. `Code Wiki & Interactive Codebase Q&A`: `Chat context only` | `Web DeepWiki (Devin)` | `No` | `Yes (Web + VS Code Sidebar + Insight → FR)`
    3. `Multi-LLM Cost Routing & BYOK` (zastępuje dotychczasowy wiersz `Cost optimization: complexity scale + multi-model`): `Manual / sub-bound` | `Opaque ACUs / no BYOK` | `Fixed` | `10-level routing + Free $0 + BYOK (0% markup)`
    4. `Built for POs, CTOs & Agencies (RBAC)` (aktualizacja komórki `asyncode`): `Dev-only` | `Dev-focused` | `Dev-only` | `Yes (PO in Web ↔ Dev in VS Code + RBAC)`
- **FR-002 (`#shift` — `src/components/TheShift.tsx`)**:
  - Dopisać w kolumnie `Asynchronous Software Factory (asyncode.ai)` 5. punkt podkreślający, że Asyncode nie każe porzucać VS Code — rozszerzenie VS Code + MCP wpinają asynchroniczną fabrykę, Virtual Diffs i Collision Radar bezpośrednio obok lokalnej pracy programisty.
- **FR-003 (`#contact` — `src/components/FinalCta.tsx`)**:
  - Przełączyć oba główne CTA w `#contact` (blok `.start-steps` „Start in 2 minutes” oraz `.final-cta-panel`) z `PANEL_REGISTER_URL` na `PANEL_REGISTER_FREE_URL` (`https://panel.asyncode.ai/en/register?plan=free`) z etykietą `Start free ($0 · $5 GitHub credits)` (w `.start-steps` z ozdobną strzałką `→`).
  - Zachować przyciski `Book a live demo` (`openContact('live-demo')`) i `Contact us` (`openContact('general')`) otwierające `ContactModal`.

## Edge Cases & Non-Functional Invariants
- Zero stylów inline (`[style]`), brak nagłówków `h5`/`h6`, pełny EN-US bez polskich znaków diakrytycznych.
- Tabela `#comparison` musi zachować czytelność i brak poziomego przepełnienia w Light i Dark mode na 375px–1440px+ (dłuższy nagłówek kolumny `ide` oraz etykiety `data-label` na mobile muszą łamać się poprawnie).
- Brak linków `mailto:` oraz brak nieoczekiwanych formularzy w DOM poza modalem kontaktowym.

## Concrete QA Scenarios
1. **Tabela `#comparison`**: 5 kolumn (`Capability` + 4 narzędzia), 12 wierszy, poprawne `th[scope="col"]`, `th[scope="row"]` i `td[data-label]`, w tym 4 wymagane wiersze i zaktualizowany nagłówek `IDE Copilots & VS Code Agents View (Cursor / Copilot / VS Code Agents View)`.
2. **Sekcja `#shift`**: 2 karty, kolumna `Asynchronous Software Factory` zawiera 5 punktów, w tym punkt o pracy w VS Code + MCP + Virtual Diffs + Collision Radar.
3. **Sekcja `#contact`**: Linki w `.start-steps` i `.final-cta-panel` wskazują na `https://panel.asyncode.ai/en/register?plan=free` i zawierają tekst `Start free ($0 · $5 GitHub credits)`; kliknięcie `Book a live demo` otwiera `ContactModal` z tematem `live-demo`.
4. **Ręczne QA wizualne (poza zakresem CLI Developera)**: Sprawdzenie tabeli `#comparison` w 375px i 1440px w Light i Dark mode pod kątem zawijania tekstu i kontrastu.
