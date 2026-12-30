# Implementation Plan: Przebudowa Hero, The Shift, AI Assistant i VS Code Workflow pod zamknięte SDLC

**Feature Branch**: `754-przebudowa-hero-the-shift-ai-assistant-i`
**Spec**: `specs/754-przebudowa-hero-the-shift-ai-assistant-i/spec.md`

## 1. Podejście architektoniczne i drabinka decyzyjna (Reuse-First)

Analiza Code Graphu wykazała, że wszystkie cztery docelowe sekcje są już rozdzielone na dedykowane, niewielkie komponenty prezentacyjne (95–167 linii) oraz plik stałych `src/constants/vscodeWorkflow.tsx` (370 linii). Wszystkie pliki są znacznie poniżej progu 800–1000 linii, nie ma więc potrzeby wydzielania nowych modułów ani dodawania żadnych zależności.

**Drabinka decyzyjna (Reuse-First)**:
1. Czy potrzebne są nowe komponenty lub warstwy abstrakcji? **Nie** — zakres FR-001..FR-006 dotyczy przebudowy treści, mikrokopii i powiązanych stałych w istniejących modułach.
2. Istniejące moduły do reużycia i bezpośredniej aktualizacji:
   - `src/components/Hero.tsx` (95 linii) — aktualizacja eyebrow, `.hero-lead`, `.hero-cta-note`, `HERO_VALUE_ITEMS`; pełne reużycie `LoginDotField`, `HeroProductWindow`, `useHeroTilt`, `PANEL_REGISTER_FREE_URL`.
   - `src/components/TheShift.tsx` (146 linii) — aktualizacja `SHIFT_COLUMNS`; pełne reużycie `ShiftColumn`, `ShiftMarkerIcon`, `useScrollParallax`, `SHIFT_GLOW_SCROLL_PARALLAX_PX`.
   - `src/components/AiAssistantShowcase.tsx` (167 linii) — aktualizacja eyebrow, `.section-lead`, `AI_ASSISTANT_MODES` i caption; pełne reużycie `useExpandableVideo` i wideo `ai-assistant-demo.webm`.
   - `src/constants/vscodeWorkflow.tsx` (370 linii) — aktualizacja stałych tekstowych `VSCODE_LEAD`, `VSCODE_STEPS`, `VSCODE_CARDS`, `VSCODE_ENV_POINTS`; zero zmian w logice komponentów `src/components/VsCodeWorkflow.tsx`, `src/components/vscode/DualSurfaceWalkthrough.tsx`, `src/components/vscode/EnvironmentsClickToPr.tsx` i `src/components/vscode/VsCodeCinemaShowcase.tsx`.
3. Style CSS (`src/styles/sections.css`, `src/styles/hero-product.css`, `src/styles/vscode-workflow.css`, `src/styles/vscode-environments.css`) — **bez zmian**; istniejące style tokenowe i responsywne (375px–1440px+, light/dark mode) w pełni obsługują nową długość tekstów (zachowujemy porównywalną zwięzłość copy).

## 2. Analiza Blast Radius i konsumentów

Na podstawie Code Graphu:
- `src/components/Hero.tsx` (`importedBy: 1` → `src/App.tsx`; eksportuje `HERO_VALUE_ITEMS` importowane w `tests/landing-page-ui.test.tsx`).
  - Powiązane testy: `tests/landing-page-ui.test.tsx` (asercje na eyebrow, H1, lead, CTA, `HERO_VALUE_ITEMS`, `.hero-lead-highlight` i brak `\u2014`), `tests/hero-parallax-tilt.test.tsx`, `tests/login-dot-field.test.tsx`.
- `src/components/TheShift.tsx` (`importedBy: 1` → `src/App.tsx`).
  - Powiązane testy: `tests/landing-page-ui.test.tsx` (asercje na liczbę kart = 2, tytuły kolumn, 5 `<li>` w prawej kolumnie, dopasowanie `native extension and MCP Server ... Virtual Diffs ... Collision Radar`), `tests/scroll-parallax.test.tsx` (asercje na `section#shift`, `header.shift-header`, `div.shift-grid`, 2 `article.shift-card`).
- `src/components/AiAssistantShowcase.tsx` (`importedBy: 1` → `src/App.tsx`).
  - Powiązane testy: `tests/landing-page-ui.test.tsx`, `tests/page-architecture.test.tsx` (asercje na `MODE 01 · SINGLE FR` i `MODE 02 · BIG DOC / FULL PRD`), `tests/video-lightbox.test.tsx`.
- `src/constants/vscodeWorkflow.tsx` (`importedBy: 3` → `src/components/VsCodeWorkflow.tsx`, `src/components/vscode/DualSurfaceWalkthrough.tsx`, `src/components/vscode/EnvironmentsClickToPr.tsx`).
  - Powiązane testy: `tests/vscode-workflow.test.tsx` (asercje na frazy w `VSCODE_LEAD`, etykiety kroków i kluczowe terminy w panelach, tytuły/eyebrowy/chipy 6 kart `VSCODE_CARDS`, 4 punkty `VSCODE_ENV_POINTS`), `tests/landing-page-ui.test.tsx` (kolejność H2).

**Kluczowe kontrakty do zachowania (ochrona przed regresją)**:
- Dokładne `<h1>` i `<h2>` z `docs/landing-page-brief.md` (§4.1–§4.4) pozostają niezmienione, dzięki czemu nie psują spójności z briefem ani testu kolejności nagłówków w `tests/landing-page-ui.test.tsx`.
- Liczba i kolejność elementów (`HERO_VALUE_ITEMS`: 5, `SHIFT_COLUMNS`: 2 z 5 punktami w kolumnie wyróżnionej, `VSCODE_STEPS`: 4, `VSCODE_CARDS`: 6 z tymi samymi `id`, `VSCODE_ENV_POINTS`: 4 z tymi samymi `id`, `AI_ASSISTANT_MODES`: 2 z tymi samymi `id`, `eyebrow` i `title`) pozostają niezmienione.
- Zachowanie struktury znaczników w `.hero-lead` (`<strong className="hero-lead-highlight">`, `<span className="hero-lead-nowrap">VS Code</span>`, `<code>git worktree</code>`, `<code>git stash</code>`, zwykły myślnik `-` zamiast `\u2014`).
- Zero atrybutów inline `style` i zero naruszeń kontraktów CSS.

## 3. Szczegóły techniczne zmian per moduł

### 3.1 `src/components/Hero.tsx`
- Eyebrow: `CLOSED-LOOP SDLC PLATFORM · ONE ENGINEER, MULTIPLE REMOTE PROJECTS · WEB + VS CODE + MCP`
- Lead (`.hero-lead`): wprowadzenie pozycjonowania zamkniętego SDLC (`closed-loop SDLC platform`), wielu repozytoriów (`GitHub, GitLab, or local repos`), równoległych `git worktree` z routingiem `Claude, OpenAI, and Gemini` oraz utrzymanie wyróżnienia `.hero-lead-highlight`: `Guide agents, review diffs, and merge from VS Code - zero git stash.`
- `HERO_VALUE_ITEMS` (5 zwięzłych pozycji mapujących P1–P5):
  - `'Closed-loop SDLC: Intake → Preview → Merge'`
  - `'PO in Web ↔ Engineer in VS Code + MCP'`
  - `'Multiple GitHub, GitLab & local repos'`
  - `'Parallel git worktrees · Adaptive multi-LLM'`
  - `'Test Gate, Cross-Model Review & *.asyncode.dev'`
- `.hero-cta-note`: `'No credit card required · BYOK (0% markup) or Managed AI'` (spójne z `src/constants/pricing.ts` i guardrails).

### 3.2 `src/components/TheShift.tsx`
- Lewa kolumna (`id: 'synchronous'`):
  - `badge`: `'SINGLE-IDE ASSISTANT'`
  - `title`: `'Single IDE Assistant'`
  - `subtitle`: `'(IDE Copilots & Terminal Agents)'`
  - `points` (4 pozycje, bez słowa `babysit*`):
    - `'One engineer is tied to one local branch and one prompt loop at a time.'`
    - `'Switching projects forces manual branch juggling, git stash, and lost engineering flow.'`
    - `'No shared specification or UI contract before edits touch production files.'`
    - `'Long single-model sessions drift and keep Product or QA outside the delivery loop.'`
- Prawa kolumna (`id: 'asynchronous'`, `emphasized: true`):
  - `badge`: `'CLOSED-LOOP SDLC'`
  - `title`: `'Closed-Loop Multi-Project SDLC'`
  - `subtitle`: `(asyncode.ai)`
  - `points` (5 pozycji):
    - `One engineer orchestrates parallel tickets across multiple remote repos, each in an isolated git worktree.`
    - `Closed-loop artifacts before code: spec.md, ui-spec.md, plan.md, and atomic tasks.md.`
    - `Deterministic test gate followed by independent cross-model review with capped fix loops.`
    - `Live streams, Q&A checkpoints, and per-branch *.asyncode.dev previews keep the engineer in control.`
    - `Stay in VS Code: the native extension and MCP Server bring Virtual Diffs, File-Collision Radar, and Code Wiki right alongside your local work.`

### 3.3 `src/components/AiAssistantShowcase.tsx`
- Eyebrow: `'CLOSED-LOOP SDLC · STAGE 01: INTAKE'`
- Heading: bez zmian (`'Start from a single ticket-or drop in a full PRD.'`).
- Lead: połączenie analizy repozytorium przez repo-aware AI Assistanta z zamkniętym SDLC i przekazaniem pracy do VS Code (`Intake starts with a repo-aware AI Assistant that inspects your repository before writing a line of code. Scope a Single FR in seconds or turn a 100,000-character PRD into a dependency-ordered PR chain - then steer and merge from VS Code.`).
- `AI_ASSISTANT_MODES`:
  - Zachować `id`, `eyebrow` (`MODE 01 · SINGLE FR`, `MODE 02 · BIG DOC / FULL PRD`) i `title` z briefu.
  - Zaktualizować opisy: usunąć `with zero schema conflicts` (Factual Guardrails), podkreślić analizę istniejącego kodu przed kodowaniem oraz płynne przejście do izolowanych worktree i VS Code.

### 3.4 `src/constants/vscodeWorkflow.tsx`
- `VSCODE_LEAD`: zachować kluczowe terminy (`git stash`, `file-collision`, `multiple cloud and local projects`, `remote preview environments`, `Code Wiki`), podkreślając spójność z zamkniętym SDLC.
- `VSCODE_STEPS`:
  - Krok `01` (`Submit the work`): podkreślić opis zmiany w repo-aware AI Intake (z analizą repozytorium) i natychmiastową widoczność zadania w multi-projektowym sidebarze VS Code bez naruszania lokalnego brancha.
  - Kroki `02`–`04`: doprecyzować powiązanie z bramką testów, Cross-Model Review, podglądem `*.asyncode.dev` i przeglądem Virtual Diff nad wieloma zdalnymi projektami bez `git stash` (zachowując nazwy artefaktów i akcji weryfikowane w `tests/vscode-workflow.test.tsx`).
- `VSCODE_CARDS` i `VSCODE_ENV_POINTS`: korekta zbitych myślników (`projects-even` → `projects, even`, `authorization-no` → `authorization, no`, `automatically-followed` → `automatically, followed`) oraz spójność terminologiczna z zamkniętym SDLC.

### 3.5 Testy i weryfikacja CLI
- Aktualizacja asercji copy w `tests/landing-page-ui.test.tsx` i `tests/vscode-workflow.test.tsx`.
- Dodanie asercji wykluczającej `/babysit/i` w `#hero`, `#shift`, `#vscode` i `#ai-assistant` oraz `zero schema conflicts` w `#ai-assistant`.
- Bramki weryfikacyjne: `npm run typecheck`, `npm test`, `npm run build`.

## Role Complexity
- Architect: 3/10 — Przejrzysta architektura komponentowa i gotowy kanoniczny brief z kroku 1; brak zmian w schemacie danych, nawigacji czy strukturze DOM.
- Designer: 3/10 — Brak zmian layoutu i tokenów, ale wymagana weryfikacja wizualna długości tekstów, zawijania chipów `HERO_VALUE_ITEMS` i kontrastu na 375px–1440px+ w light/dark mode.
- Reviewer: 3/10 — Niskie ryzyko regresji; główna uwaga na zgodność z Factual Guardrails z `docs/landing-page-brief.md`, brak `\u2014` oraz spójność z istniejącymi testami DOM/a11y/parallax/lightbox.
- Developer: 3/10 — Czysta edycja 4 plików źródłowych i 2 plików testowych bez zmian w logice biznesowej czy CSS.
