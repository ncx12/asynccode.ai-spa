# UI/UX Design Contract: Przebudowa Hero, The Shift, AI Assistant i VS Code Workflow pod zamknięte SDLC

**Feature Branch**: `754-przebudowa-hero-the-shift-ai-assistant-i`
**Typ zmiany**: content-only (mikrokopia + stałe) przy zamrożonym layoucie, DOM i klasach CSS.
**Źródło prawdy treści**: `docs/landing-page-brief.md` (filary P1–P5, §5 Factual Guardrails).

> Zasada nadrzędna: **zero nowych klas CSS, zero stylów inline, zero nowych komponentów i bibliotek.** Zmieniamy wyłącznie teksty w `src/components/Hero.tsx`, `src/components/TheShift.tsx`, `src/components/AiAssistantShowcase.tsx` i `src/constants/vscodeWorkflow.tsx`.

## 1. Wykorzystane Wzorce i Tokeny Design Systemu

| Sekcja | Klasy/komponenty do zachowania (bez zmian) |
|---|---|
| `#hero` | `section-hero has-gradient section-fade`, `hero-section-blend`, `hero-grid`, `hero-copy`, `hero-eyebrow`, `hero-title` + `hero-title-line`, `hero-lead`, `hero-lead-highlight`, `hero-lead-nowrap`, `hero-actions`, `cta-btn`, `cta-btn-secondary`, `hero-demo-link`, `hero-cta-note`, `hero-arch-strip` / `hero-arch-item`, `LoginDotField`, `HeroProductWindow`, `useHeroTilt` |
| `#shift` | `section-header`, `section-heading`, `shift-grid`, `shift-card` / `shift-card--async`, `shift-col-badge(--async)`, `shift-col-title`, `shift-col-subtitle`, `shift-list`, `shift-marker(--async)`, `ShiftMarkerIcon`, `shift-point-text`, `useScrollParallax` |
| `#vscode` | `VsCodeWorkflow`, `DualSurfaceWalkthrough`, `EnvironmentsClickToPr`, `VsCodeCinemaShowcase` — sterowane stałymi z `vscodeWorkflow.tsx` |
| `#ai-assistant` | `section-eyebrow`, `section-lead`, `assistant-showcase-grid`, `assistant-mode-card`, `assistant-mode-eyebrow/title/desc`, `assistant-mode-chips` / `assistant-mode-chip`, `how-window*`, `video-expand-trigger`, `hero-product-playback-btn`, `stream-caption`, `useExpandableVideo` |

- **Kolory / motywy**: wyłącznie istniejące zmienne motywu (light/dark) używane przez powyższe klasy. Wyróżnienia w treści realizujemy przez `<strong>`, `<code>` i istniejące `hero-lead-highlight` — nigdy przez nowe kolory.
- **Typografia**: semantyka `<code>` dla terminów technicznych (`git worktree`, `git stash`, `spec.md`, `ui-spec.md`, `plan.md`, `tasks.md`, `*.asyncode.dev`, `depends_on`); `<strong>` dla nazw modeli i marki.
- **Spacing/radius/cienie**: bez zmian (dziedziczone z CSS projektu).

## 2. Układ, Hierarchia Wizualna i Akcje CTA

Drzewo komponentów pozostaje identyczne. Kolejność sekcji (z kroku 753): `hero → shift → vscode → ai-assistant`.

```
#hero
 ├─ eyebrow (1 linia, uppercase, separator " · ")
 ├─ h1 (kanoniczny, bez zmian)
 ├─ p.hero-lead  → [strong marka] … [code git worktree] … [strong modele] … [strong.hero-lead-highlight … span.hero-lead-nowrap "VS Code" … code git stash]
 ├─ .hero-actions: PRIMARY cta-btn | SECONDARY cta-btn-secondary | TERTIARY hero-demo-link
 ├─ p.hero-cta-note
 └─ ul.hero-arch-strip (5 × li)
#shift
 ├─ h2 (kanoniczny)
 └─ .shift-grid: [card synchronous: badge, h3+subtitle, 4 punkty] [card asynchronous emphasized: badge--async, h3+subtitle, 5 punktów]
#vscode   (stałe; 4 kroki, 6 kart, 4 env points — liczności zamrożone)
#ai-assistant
 ├─ eyebrow / h2 (kanoniczny) / lead
 └─ grid: [2 × mode card] [video window + figcaption]
```

- **CTA**: jeden Primary na ekranie Hero (`Start free and get $5 AI credits`). Secondary = `Explore VS Code Extension`, tertiary link = `Book a live demo`. Brak akcji destrukcyjnych w zakresie. Nie dodajemy nowych przycisków w żadnej sekcji.
- **Hierarchia w The Shift**: kolumna prawa (`emphasized: true`) pozostaje jedynym akcentem; lewa ma neutralny badge.
- Grafika/SVG: brak nowych zasobów; `ShiftMarkerIcon` i ikony wideo bez zmian.

## 3. Macierz 4 Stanów Interakcji (4-State Completeness)

Sekcje są statyczne (brak fetchy), więc stany dotyczą mediów i długości treści:

1. **Loading/Pending**: wideo (`HeroProductWindow`, AI Assistant) pokazuje `poster` przy `preload="metadata"`; `prefers-reduced-motion` → brak autoplay (istniejące zachowanie, nie zmieniać).
2. **Empty**: nie dotyczy danych; tablice (`HERO_VALUE_ITEMS`, `SHIFT_COLUMNS`, `AI_ASSISTANT_MODES`, `VSCODE_*`) mają stałe, niepuste liczności (5 / 2×(4+5) / 2 / 4-6-4) — wymuszone testami.
3. **Error**: błąd ładowania wideo → pozostaje poster + działające przyciski Expand/Play (istniejące). Kopiowanie komendy instalacji w `VsCodeWorkflow` — istniejąca obsługa, bez zmian.
4. **Populated/Overflow**: nowe teksty nie mogą przekroczyć budżetów długości (§4) — eyebrow ≤ 95 znaków, `HERO_VALUE_ITEMS` ≤ 48 znaków/element, punkt Shift ≤ 140 znaków, opis karty trybu ≤ 330 znaków. Długie tokeny (`*.asyncode.dev`, `ui-spec.md`) w `<code>` muszą móc się łamać w istniejących kontenerach (bez `white-space: nowrap` poza `hero-lead-nowrap`).

## 4. Responsywność (Desktop 1440x900 & Mobile 390x844)

- Brak zmian CSS; responsywność 375–1440px+ gwarantowana przez utrzymanie budżetów długości z §3.
- `hero-lead-nowrap` obejmuje **tylko** `VS Code` (2 słowa) — nie rozszerzać na dłuższe frazy (ryzyko overflow 375px).
- Eyebrow Hero zawija się naturalnie na separatorach ` · ` (spacje po obu stronach — obowiązkowe).
- `hero-arch-strip` zawija chipy (flex-wrap istniejący); krótkie elementy chronią przed jednoelementowymi wierszami na mobile.
- Na 390px karty Shift układają się w kolumnę — kolumna `asynchronous` może mieć 5 punktów, każdy ≤ 140 znaków.

## 5. Dostępność (A11y) i Nawigacja Klawiaturą

- Zachować: 1 × `<h1>` (`#hero-heading`), `aria-labelledby` sekcji, `<h2>`/`<h3>` bez zmian poziomów, brak `<h4>–<h6>` w `#vscode`.
- `ul.hero-arch-strip` — `aria-label="Why teams start today"` → zmienić na **`aria-label="Closed-loop SDLC pillars"`**.
- `figure.hero-visual` `aria-label` — zachować sens; może pozostać bez zmian.
- Chips trybów — `aria-label={`${mode.title} highlights`}` bez zmian.
- Wideo: `aria-label` przycisków Expand/Play/Pause bez zmian; Escape zamyka lightbox (istniejące), `:focus-visible` z CSS projektu.
- Kontrast: brak nowych kolorów → kontrast light/dark bez zmian.
- Typografia dostępna: myślniki jako ` - ` lub przecinek/kropka; **zakaz `\u2014`** (em dash) w Hero; zakaz „zbitych” myślników `słowo-słowo` w zdaniach.

## 6. Kontrakt Micro-copy

Język: **angielski**. Teksty poniżej są wiążące (dopuszczalne drobne korekty interpunkcji przy zachowaniu sensu i fraz sprawdzanych w testach).

### 6.1 Hero (`src/components/Hero.tsx`)
- **Eyebrow**: `CLOSED-LOOP SDLC PLATFORM · ONE ENGINEER, MULTIPLE REMOTE PROJECTS · WEB + VS CODE + MCP`
- **H1**: bez zmian — `Stay in the engineering flow. Multiple remotes, from one place.`
- **Lead**:
  > **asyncode.ai** closes the SDLC loop from intake to preview and merge across your GitHub, GitLab, and local repositories. Every ticket runs in parallel in its own isolated `git worktree`, with work routed across **Claude, OpenAI, and Gemini**. **[hero-lead-highlight] Guide agents, review diffs, and merge from [hero-lead-nowrap]VS Code[/], with zero `git stash`.**
- **CTA** (bez zmian): `Start free and get $5 AI credits` · `Explore VS Code Extension` · `Book a live demo`
- **CTA note**: `No credit card required · Bring your own keys or use Managed AI`
- **HERO_VALUE_ITEMS** (5, kolejność = P4, P1, P2, P3, P5):
  1. `Closed-loop SDLC: intake → spec → PR`
  2. `PO in Web ↔ Engineer in VS Code + MCP`
  3. `GitHub, GitLab & local repos in one place`
  4. `Parallel git worktrees + adaptive multi-LLM`
  5. `Test Gate · Cross-Model Review · *.asyncode.dev`

### 6.2 The Shift (`src/components/TheShift.tsx`)
- **H2**: bez zmian.
- **Kolumna `synchronous`**: badge `SINGLE-IDE ASSISTANT`, title `Single IDE Assistant`, subtitle `(Copilots & terminal agents)`, punkty:
  1. `One engineer drives one local branch in one terminal at a time.`
  2. `Switching projects means manual context swaps and git stash juggling.`
  3. `No specification contract before agents edit production files.`
  4. `Product, QA, and leadership cannot delegate work without opening an IDE.`
- **Kolumna `asynchronous`** (`emphasized: true`): badge `CLOSED-LOOP SDLC`, title `Closed-Loop Multi-Project SDLC`, subtitle `(Engineer as orchestrator)`, punkty (z `<code>` dla terminów):
  1. `Agents work in parallel across projects, each ticket in an isolated` `git worktree`.
  2. `Every change starts from` `spec.md`, `ui-spec.md`, `plan.md` `and` `tasks.md`.
  3. `Deterministic tests and Cross-Model Review gate each pull request.`
  4. `Live stream, inline Q&A, and per-branch` `*.asyncode.dev` `previews keep you in control.`
  5. `Native VS Code extension + MCP Server with Virtual Diffs and File-Collision Radar.`
- Zakaz słów: `babysit*`, `Synchronous AI Tools`, `Asynchronous Software Factory`.

### 6.3 AI Assistant (`src/components/AiAssistantShowcase.tsx`)
- **Eyebrow**: `CLOSED-LOOP SDLC · STAGE 01: INTAKE`
- **H2**: bez zmian — `Start from a single ticket-or drop in a full PRD.`
- **Lead**: `Every closed-loop run starts here. The repo-aware AI Assistant analyzes your existing codebase before a single line is written, then hands a scoped request to the Spec/UI stage and to your engineer in VS Code. Launch a Single FR in seconds, or turn a 100,000-character spec into a dependency-ordered chain of Pull Requests.`
- **MODE 01** (eyebrow i title bez zmian), description: `Describe a bugfix, UI tweak, or feature in plain language. The Assistant analyzes your repository, resolves ambiguities before coding starts, and drafts an editable Feature Request that moves into the Spec/UI stage after one-click approval.`
- **MODE 02** (eyebrow i title bez zmian), description: `Paste a multi-page PRD or upload a .md spec (up to 100,000 characters). The Assistant checks what already exists in your repo, slices the rollout into merge-ordered PRs (DB → API → UI), and queues them with depends_on, so PR #2 starts automatically after PR #1 merges and lands in VS Code for review.`
- Chips: bez zmian. **Zakaz** frazy `zero schema conflicts` (Guardrails §5).
- Figcaption: zachować sens; jeśli zawiera myślnik zbity — zamienić na przecinek.

### 6.4 VS Code Workflow (`src/constants/vscodeWorkflow.tsx`)
- `VSCODE_EYEBROW`, `VSCODE_HEADING`, wszystkie `id`, liczności (4 / 6 / 4), CTA i komenda instalacji — **bez zmian**.
- `VSCODE_LEAD`: ma wyrażać łańcuch *requirements → repository analysis → spec → isolated `git worktree` → Virtual Diff → merge* nad wieloma zdalnymi projektami, z zakończeniem „with zero `git stash`”.
- `VSCODE_STEPS`: kroki muszą czytać się sekwencyjnie: (1) zgłoszenie z Web/AI Assistant z analizą repo, (2) specyfikacja i plan, (3) równoległa praca agentów w izolowanych `git worktree` + bramki jakości, (4) przegląd Virtual Diff i merge w VS Code bez `git stash`.
- Korekty typograficzne (obowiązkowe):
  - `projects-even repos` → `projects, even repos`
  - `authorization-no extra login` → `authorization, no extra login`
  - `automatically-followed by` → `automatically, followed by`

## 7. Kierunek Estetyczny oraz Guidelines Graficzne

- Prompt nie narzuca redesignu → **zachowujemy istniejący styl** (prosty, nowoczesny, ciemny/jasny motyw z oszczędnym akcentem). Zmiana dotyczy wyłącznie narracji.
- **Rytm tekstu**: krótkie, równoległe składniowo punkty (czasownik na początku w kolumnie async); leady 2–3 zdania, mieszczące się w istniejącej szerokości ~60–75ch.
- **Spójność terminów** we wszystkich 4 sekcjach: `closed-loop SDLC`, `git worktree`, `Virtual Diff(s)`, `File-Collision Radar`, `Cross-Model Review`, `MCP Server`, `*.asyncode.dev`, `Claude, OpenAI, and Gemini` (Oxford comma).
- **Separatory**: ` · ` w eyebrow i chipach, `→` dla przepływu, `↔` dla współpracy Web/VS Code.
- **60-30-10 / siatka 4/8px / ikonografia**: bez zmian — dziedziczone z obecnego CSS; nie dodajemy ikon ani kolorów.
- **Definition of Done (wizualne)**: brak overflow na 375/390px i 1440px w obu motywach; brak `babysit*` i `zero schema conflicts` w DOM; testy `tests/landing-page-ui.test.tsx` i `tests/vscode-workflow.test.tsx` zaktualizowane do powyższej mikrokopii.
