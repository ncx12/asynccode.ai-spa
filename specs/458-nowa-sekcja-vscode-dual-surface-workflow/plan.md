# Technical Implementation Plan: Sekcja `#vscode` — Dual-Surface Workflow, Code Wiki & MCP

**Branch**: `458-nowa-sekcja-vscode-dual-surface-workflow` | **Spec**: `specs/458-nowa-sekcja-vscode-dual-surface-workflow/spec.md`

## 1. Code-Graph-First & Reuse-First Decision Ladder

Na podstawie mapy `Repository Architecture Map (Code Graph)` i analizy bezpośrednich zależności zaprojektowano rozwiązanie minimalne, spójne z konwencjami repozytorium:

| Potrzeba (`FR-xxx`) | Decyzja wg Drabinki Decyzyjnej | Moduł do reużycia / utworzenia |
|---|---|---|
| Link `#vscode` w nawigacji i scroll-spy (`FR-001`) | **Szczebel 2 (Istnieje w Code Graph)** — `NAV_LINKS` w `src/constants/navigation.ts` już zawiera `{ href: '#vscode', label: 'VS Code & MCP', sectionIds: ['vscode'] }`, a `src/App.tsx` przekazuje `NAV_SECTION_IDS` do `useActiveSection`. | **Reużycie bez zmian**: `src/constants/navigation.ts`, `src/hooks/useActiveSection.ts`, `src/hooks/useSectionFade.ts`. |
| Link rejestracji darmowej `Start free ($0)` (`FR-005`) | **Szczebel 2 (Istnieje w Code Graph)** — `PANEL_REGISTER_FREE_URL` (`https://panel.asyncode.ai/en/register?plan=free`) jest już wyeksportowane w `src/constants/navigation.ts`. | **Reużycie**: `PANEL_REGISTER_FREE_URL` z `src/constants/navigation.ts`. |
| Ikony SVG w 6 kartach możliwości (`FR-004`) | **Szczebel 2 (Istnieje w Code Graph)** — Hub `src/components/icons/StrokeIcon.tsx` (`importedByCount: 15`) standaryzuje wszystkie ikony liniowe 24×24 (`strokeWidth={1.5}`, `aria-hidden="true"`). | **Reużycie**: `StrokeIcon` z `src/components/icons/StrokeIcon.tsx`. |
| Nawigacja klawiaturą w 4-krokowym stepperze (`FR-003`) | **Szczebel 2 (Istnieje w Code Graph)** — czysta funkcja `resolveNextStageIndex(key, currentIndex, count)` jest już wyeksportowana w `src/components/how-it-works/HowStepper.tsx` i pokryta testami. | **Reużycie**: `resolveNextStageIndex` z `src/components/how-it-works/HowStepper.tsx`. |
| Wspólna rama sekcji, przyciski CTA i okna (`FR-002`, `FR-003`, `FR-005`) | **Szczebel 2 + 3 (Istniejące klasy CSS + natywny HTML/CSS)** — `.container`, `.section-pad`, `.section-fade`, `.section-header`, `.section-eyebrow`, `.section-heading`, `.section-lead`, `.cta-btn`, `.cta-btn-secondary`, `code` oraz tokeny z `src/styles/tokens.css`. | **Reużycie**: globalne klasy z `src/styles/globals.css`, `src/styles/sections.css` i tokeny z `src/styles/tokens.css`. |
| Dedykowane style nowej sekcji (`FR-002..FR-005`) | **Szczebel 5 + Filar 8 (Stop-Growth dla Hub CSS)** — `src/styles/sections.css` liczy już **4031 linii**; dopisywanie do niego naruszyłoby dyscyplinę rozmiaru pliku. | **Nowy dedykowany arkusz**: `src/styles/vscode-workflow.css` importowany bezpośrednio w `src/components/VsCodeWorkflow.tsx` (wzorzec identyczny z `src/components/AdaptiveCostEngine.tsx` → `src/styles/cost-engine.css`). |
| Dane i komponenty UI sekcji `#vscode` (`FR-002..FR-005`) | **Szczebel 5 (SRP / KISS)** — wyraźny podział na warstwę danych/kontraktów, interaktywny komponent Split-Screen i kontener sekcji. | **Nowe pliki**: `src/constants/vscodeWorkflow.tsx`, `src/components/vscode/DualSurfaceWalkthrough.tsx`, `src/components/VsCodeWorkflow.tsx`. |

Zero nowych zależności w `package.json`.

## 2. Architektura modułów (SOLID / SRP)

1. **`src/constants/vscodeWorkflow.tsx`** (warstwa danych i typów):
   - Eksportuje typy `VsCodeStepId`, `VsCodeSurfaceStatusTone`, `VsCodeSurfaceLine`, `VsCodeSurfacePane`, `VsCodeWorkflowStep`, `VsCodeCapabilityCard`.
   - Eksportuje stałą `VSCODE_WORKFLOW_STEPS` (4 kroki `01`–`04`) z danymi dla równoległych paneli `web` (`Product Owner / Client (Web)`) i `vscode` (`Engineer / Tech Lead (VS Code)`), zawierającą wyłącznie fakty z wymagań (bez zmyślonych metryk).
   - Eksportuje stałą `VSCODE_CAPABILITIES` (6 kart możliwości) z definicją geometrii ikon SVG (`ReactNode` przekazywane do `StrokeIcon`), eyebrow, tytułem, opisem i mono-tagami.
   - Udostępnia opcjonalny drobny helper renderowania tokenów `<code>` lub gotowe fragmenty `ReactNode` (jak w `src/constants/howItWorks.tsx` i `src/components/Comparison.tsx`), aby techniczne identyfikatory (`spec.md`, `ui-spec.md`, `git worktree`, `asyncode-worktree://`, `*.asyncode.dev`, `Cmd+Alt+A`, `Ctrl+Alt+A`, `asyncode-wiki://`, `@sfaas/mcp-server`, `git stash`) zawsze używały semantycznego tagu `<code>`.

2. **`src/components/vscode/DualSurfaceWalkthrough.tsx`** (interaktywny Split-Screen):
   - Odpowiada wyłącznie za interakcję przełączania kroków `01`–`04` i prezentację dwóch równoległych okien powierzchni (Web ↔ VS Code).
   - Stan: `activeIndex` (domyślnie `0` = krok `01`), tablica referencji `tabRefs` do przycisków kroków.
   - Obsługa klawiatury: `handleTabKeyDown` obsługuje `Enter` / `Space` oraz deleguje strzałki / `Home` / `End` do reużytej funkcji `resolveNextStageIndex(event.key, index, VSCODE_WORKFLOW_STEPS.length)`, ustawia nowy krok i przenosi fokus metodą `focus({ preventScroll: true })`.
   - Semantyka WAI-ARIA:
     - Kontener przycisków: `role="tablist"`, `aria-label="Dual-surface workflow steps"`.
     - Każdy krok: `<button type="button" role="tab" id="vscode-tab-01" aria-selected={...} aria-controls="vscode-panel-01" tabIndex={isSelected ? 0 : -1}>`.
     - Panel aktywnego kroku: `<div id="vscode-panel-01" role="tabpanel" aria-labelledby="vscode-tab-01" tabIndex={0}>` z dwoma kartami okien `.vscode-surface-window` (Left: `Product Owner / Client (Web)`, Right: `Engineer / Tech Lead (VS Code)`), połączonymi wizualnym łącznikiem kierunkowym (`↔` / `aria-hidden="true"`).
   - Hierarchia nagłówków: tytuły kroków w przyciskach jako `<span>`, tytuły powierzchni lub podtytuł aktywnego kroku jako `<h3>` (zero `<h4>`–`<h6>`).

3. **`src/components/VsCodeWorkflow.tsx`** (kontener sekcji):
   - Importuje `../styles/vscode-workflow.css`.
   - Renderuje `<section id="vscode" className="section-vscode section-pad section-fade" aria-labelledby="vscode-heading">`.
   - Sekcje wewnętrzne:
     1. `<header className="section-header">` z eyebrow `"VS CODE EXTENSION · MCP · CODE WIKI"`, `<h2 id="vscode-heading" className="section-heading">` oraz `<p className="section-lead">`.
     2. `<DualSurfaceWalkthrough />` — interaktywny 4-krokowy Split-Screen.
     3. `<ul className="vscode-capabilities-grid" aria-label="VS Code Extension, Code Wiki and MCP capabilities">` — 6 kart `<article className="vscode-cap-card">` z ikoną `<StrokeIcon size={20}>`, eyebrow, `<h3>`, opisem i chipami mono.
     4. `<div className="vscode-cta-bar">` — primary `<a href={PANEL_REGISTER_FREE_URL} className="cta-btn">Start free ($0)</a>` oraz secondary `<a href="#contact" className="cta-btn-secondary">Book a live demo</a>`.

4. **`src/styles/vscode-workflow.css`** (dedykowany arkusz stylów):
   - Wyłącznie zmienne CSS z `src/styles/tokens.css` (zero literalnych wartości hex, zero `monospace` — wyłącznie `var(--font-mono)`).
   - Kontrast WCAG AA w Light i Dark mode: statusy pozytywne korzystają z `--color-accent-success-soft` + `--color-accent-success-on-soft`, statusy brand/info/warning korzystają z odpowiednich par tokenów z `tokens.css` lub monochromatycznego `--color-fg` / `--color-bg-soft`.
   - Responsywne breakpointy spójne z resztą aplikacji:
     - Desktop (`>= 1024px`): pasek kroków 4 kolumny (`repeat(4, minmax(0, 1fr))`), Split-Screen 2 kolumny (`minmax(0, 1fr) auto minmax(0, 1fr)` lub `repeat(2, minmax(0, 1fr))`), siatka możliwości `repeat(3, minmax(0, 1fr))` (2 wiersze × 3 kolumny = 2×3).
     - Tablet (`768px–1023px`): pasek kroków `repeat(2, minmax(0, 1fr))`, Split-Screen 1 kolumna (lub 2 kolumny z `minmax(0, 1fr)`), siatka możliwości `repeat(2, minmax(0, 1fr))`.
     - Mobile (`<= 767px` w tym `375px`): pasek kroków `repeat(2, minmax(0, 1fr))` (lub 1 kolumna poniżej `400px` dla komfortu dotyku), Split-Screen 1 kolumna pionowa (Web → VS Code), siatka możliwości `minmax(0, 1fr)` (1 kolumna), pasek CTA zawija się pionowo/elastycznie bez overflow.
   - `@media (prefers-reduced-motion: reduce)` wyłącza przejścia w `.section-vscode`.

5. **`src/App.tsx`** (cienkie podpięcie — 192 linie):
   - Dodanie importu `VsCodeWorkflow` oraz wstawienie `<VsCodeWorkflow />` bezpośrednio między `<AiAssistantShowcase />` i `<HowItWorks />`.

## 3. Blast Radius & Regression Analysis

Analiza powiązań w Code Graphie wykazała bezpośredni wpływ nowej sekcji na następujące istniejące pliki i testy:

1. **`src/App.tsx`** (importuje wszystkie sekcje landing page; testowane przez 5 zestawów testowych):
   - Zmiana ogranicza się do 2 linii (import + render `<VsCodeWorkflow />` po `<AiAssistantShowcase />`).
   - Nie modyfikujemy `src/constants/navigation.ts` (Hub, 6 importerów) — kotwica `#vscode` już tam jest.
2. **`tests/page-architecture.test.tsx`**:
   - Zaktualizować tablicę kanonicznej kolejności `main > section` o `'vscode'` po `'ai-assistant'`.
   - Usunąć obejście `if (href === '#vscode') continue;` — `#vscode` musi teraz przechodzić pełną walidację obecności w DOM.
   - Dodać asercję zawartości `#vscode` do tabeli `it.each(...)` (np. `'VS CODE EXTENSION · MCP · CODE WIKI'`).
3. **`tests/landing-page-ui.test.tsx`**:
   - Usunąć stałą `FORWARD_DECLARED_ANCHORS = new Set(['vscode'])` i warunek pomijania jej w pętli walidacji kotwic.
   - Zaktualizować tablicę `sectionIds` o `'vscode'` po `'ai-assistant'`.
   - Zaktualizować tablicę `h2s` o `'Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.'` po H2 sekcji `#ai-assistant`.
   - Zweryfikować, że `h4` pozostaje dokładnie `8` (nowa sekcja nie używa `h4`, `h5`, `h6`), a `[style]` pozostaje `0`.
4. **`tests/sales-sections.test.tsx`**:
   - Usunąć obejście `if (targetId === 'vscode') continue;` w globalnym strażniku kotwic.
5. **`tests/topbar-navigation.test.tsx`**:
   - Zaktualizować test `"activates the \"VS Code & MCP\" link when a mounted #vscode section intersects"` tak, aby korzystał z faktycznego elementu `container.querySelector('section#vscode')` wyrenderowanego przez `<App />` (zamiast wstrzykiwać ręcznie drugi element `#vscode` do `document.body`).
   - Zaktualizować oczekiwaną liczbę obserwowanych sekcji z `8` na `9` oraz listę ID na `['how', 'vscode', 'quality', 'cost-control', 'telemetry', 'proof', 'comparison', 'pricing', 'contact']`.
6. **Nowy zestaw testów `tests/vscode-workflow.test.tsx`**:
   - Weryfikacja nagłówka (eyebrow, H2, lead), 4 kroków Split-Screen (mysz + klawiatura: `ArrowRight`, `ArrowLeft`, `ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter`, `Space`, atrybuty ARIA i fokus), równoległej treści paneli Web i VS Code we wszystkich 4 krokach (`spec.md`, `ui-spec.md`, `git worktree`, `asyncode-worktree://`, `*.asyncode.dev`, File-Collision Radar, Reply/Swap Agent, Merge PR / Checkout in New Local Worktree), 6 kart możliwości wraz z `StrokeIcon` (`20×20`, `aria-hidden="true"`) i frazami (`ZERO GIT STASH`, `Cmd+Alt+A`, `Ctrl+Alt+A`, `asyncode-wiki://`, `@sfaas/mcp-server`, `7 stdio tools`), obu CTA (`PANEL_REGISTER_FREE_URL`, `#contact`), braku inline `style`, braku `h4`–`h6` oraz kontraktu tokenowego w `src/styles/vscode-workflow.css` (zero literalnych hexów, zero `monospace`, obecność breakpointów RWD i `prefers-reduced-motion`).

## 4. Verification Gates (CLI)
Po zakończeniu implementacji Developer uruchamia kolejno:
1. `npm run typecheck`
2. `npm test`
3. `npm run build`
