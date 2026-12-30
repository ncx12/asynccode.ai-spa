# Feature Specification: Przebudowa Hero, The Shift, AI Assistant i VS Code Workflow pod zamknięte SDLC

**Feature Branch**: `754-przebudowa-hero-the-shift-ai-assistant-i`
**Complexity**: MEDIUM
**UI Scope**: YES
**Canonical Source of Truth**: `docs/landing-page-brief.md` (zaktualizowany w kroku 1, `specs/753-nowy-brief-sdlc-i-architektura-informacj/spec.md`)

## 1. Kontekst i cel biznesowy

W kroku 1 (`753-nowy-brief-sdlc-i-architektura-informacj`) zaktualizowano kanoniczny brief produktowy (`docs/landing-page-brief.md`), nawigację (`src/constants/navigation.ts`) oraz kolejność sekcji w `src/App.tsx` (`hero → shift → vscode → ai-assistant → how → ...`), wprowadzając pozycjonowanie **asyncode.ai jako platformy zamkniętego SDLC dla inżynierów i agentów AI** opartej na 5 filarach (P1–P5).

Górna połowa landing page'a (`Hero`, `TheShift`, `VsCodeWorkflow`, `AiAssistantShowcase` oraz stałe w `src/constants/vscodeWorkflow.tsx`) nadal zawiera jednak pozostałości poprzedniej narracji:
- `src/components/Hero.tsx` pozycjonuje produkt w eyebrow jako „Autonomous Spec-to-PR Software Factory” zamiast platformy zamkniętego SDLC, a lead i `HERO_VALUE_ITEMS` nie odzwierciedlają w pełni 5 filarów (zamkniętego cyklu SDLC, współpracy inżyniera z agentami, multiprojektowości i szybkości równoległego dostarczania).
- `src/components/TheShift.tsx` używa starej narracji „babysitting AI” (`One engineer babysits one prompt loop at a time.`) oraz etykiet „Synchronous AI Tools” / „Asynchronous Software Factory” zamiast kontrastu między pojedynczym asystentem w IDE a zamkniętym, wieloprojektowym SDLC z inżynierem w roli orkiestratora.
- `src/components/AiAssistantShowcase.tsx` nie sygnalizuje wprost otwarcia bloku „Closed SDLC” (krok Intake), nie łączy płynnie analizy repozytorium z pracą inżyniera w VS Code oraz zawiera obietnicę `with zero schema conflicts`, naruszającą Factual Guardrails z `docs/landing-page-brief.md` §5.
- `src/constants/vscodeWorkflow.tsx` wymaga doprecyzowania spójności terminologicznej przepływu od wymagań i analizy repozytorium (`AI Assistant` / Intake) przez specyfikację, równoległą pracę w izolowanych `git worktree` i bramki jakości aż po przegląd Virtual Diff nad wieloma zdalnymi projektami w VS Code bez `git stash`, a także korekty drobnych błędów typograficznych (zbite myślniki bez spacji).

Celem tego wdrożenia jest przebudowa treści i mikrokopii powyższych 4 sekcji tak, aby górna połowa strony była w 100% spójna z `docs/landing-page-brief.md`, wolna od narracji „babysitting AI” i zgodna z Factual Guardrails, przy pełnym zachowaniu obecnego layoutu, responsywności (375px–1440px+), light/dark mode oraz interaktywnych mechanizmów (tilt, scroll parallax, video lightbox, taby).

## 2. User Stories i kryteria akceptacji

### US1 — Pozycjonowanie zamkniętego SDLC w Hero (Priorytet: P1)
Jako CTO, Tech Lead lub właściciel software house'u wchodzę na stronę i od pierwszych sekund rozumiem, że `asyncode.ai` to platforma zamkniętego SDLC, w której jeden inżynier prowadzi agentów nad wieloma zdalnymi projektami z jednego miejsca (Web + VS Code + MCP), z szybkim równoległym dostarczaniem w izolowanych `git worktree`.

**Kryteria akceptacji**:
- Eyebrow w `src/components/Hero.tsx` pozycjonuje produkt jako platformę zamkniętego SDLC (`CLOSED-LOOP SDLC PLATFORM · ONE ENGINEER, MULTIPLE REMOTE PROJECTS · WEB + VS CODE + MCP`).
- Nagłówek `<h1>` zachowuje kanoniczne brzmienie z briefu: `Stay in the engineering flow. Multiple remotes, from one place.`
- Lead (`.hero-lead`) łączy zamknięte SDLC (od wymagań/intake po preview i merge), wiele repozytoriów (GitHub, GitLab, lokalne), szybkość równoległych `git worktree` z routingiem Claude/OpenAI/Gemini oraz wyróżnioną (`.hero-lead-highlight`, `.hero-lead-nowrap`) pracę inżyniera w `VS Code` bez `git stash`, bez użycia długiej pauzy (`\u2014`).
- CTA zachowują kanoniczny zestaw z briefu (`Start free and get $5 AI credits` → `PANEL_REGISTER_FREE_URL`, `Explore VS Code Extension` → `#vscode`, `Book a live demo` → `#contact`) wraz z doprecyzowaną notatką o starcie bez karty i elastyczności BYOK / Managed AI.
- `HERO_VALUE_ITEMS` (5 elementów) zwięźle pokrywa 5 filarów z `docs/landing-page-brief.md` (zamknięty cykl SDLC, PO w Web ↔ inżynier w VS Code + MCP, wiele repozytoriów, równoległe `git worktree` + adaptacyjne multi-LLM, bramka testów / Cross-Model Review / podglądy `*.asyncode.dev`).

### US2 — Kontrast „Single IDE Assistant vs. Closed-Loop Multi-Project SDLC” w The Shift (Priorytet: P1)
Jako inżynier lub lider techniczny widzę klarowny kontrast między ograniczeniami pojedynczego asystenta w IDE (praca nad jednym lokalnym branchem naraz, ręczne przełączanie kontekstu i `git stash`, brak kontraktu specyfikacji) a zamkniętym, wieloprojektowym SDLC, w którym inżynier orkiestruje równoległą pracę agentów nad wieloma projektami.

**Kryteria akceptacji**:
- Nagłówek `<h2>` zachowuje kanoniczne brzmienie z briefu: `IDE copilots speed up typing. They still bottleneck on one human per terminal.`
- W `src/components/TheShift.tsx` nie występuje żadne nawiązanie do starej narracji „babysitting” / „babysits”.
- Lewa kolumna (`id: 'synchronous'`) opisuje ograniczenia pojedynczego asystenta w IDE (np. badge `SINGLE-IDE ASSISTANT`, tytuł `Single IDE Assistant`, 4 konkretne punkty o wąskim gardle jednego brancha/terminala i przełączaniu projektów).
- Prawa, wyróżniona kolumna (`id: 'asynchronous'`, `emphasized: true`) opisuje zamknięte, wieloprojektowe SDLC z inżynierem w roli orkiestratora (np. badge `CLOSED-LOOP SDLC`, tytuł `Closed-Loop Multi-Project SDLC`, 5 punktów obejmujących równoległe `git worktree`, artefakty `spec.md`/`ui-spec.md`/`plan.md`/`tasks.md`, deterministyczne testy i Cross-Model Review, live stream + Q&A + podglądy `*.asyncode.dev` oraz pracę z VS Code + MCP + Virtual Diffs + File-Collision Radar).

### US3 — Spójny przepływ Intake → Analiza repozytorium → VS Code Workflow (Priorytet: P1)
Jako Product Owner lub inżynier rozumiem ciągłość procesu między sekcjami `#vscode` i `#ai-assistant`: jak wymagania (pojedynczy ticket lub pełny PRD) trafiają do repo-aware AI Assistanta, który analizuje kod przed napisaniem pierwszej linii, a inżynier prowadzi i scala zmiany z wielu zdalnych projektów w VS Code bez `git stash`.

**Kryteria akceptacji**:
- `src/components/AiAssistantShowcase.tsx` otwiera blok Closed SDLC wyraźnym eyebrowem (`CLOSED-LOOP SDLC · STAGE 01: INTAKE`), zachowuje H2 z briefu (`Start from a single ticket-or drop in a full PRD.`) oraz tytuły trybów `MODE 01 · SINGLE FR` i `MODE 02 · BIG DOC / FULL PRD`.
- Lead i opisy obu kart trybów w `AiAssistantShowcase.tsx` jasno pokazują analizę istniejącego repozytorium przed kodowaniem oraz płynne przejście do cyklu Spec/UI i pracy inżyniera w VS Code; usunięte jest sformułowanie `zero schema conflicts` (zgodność z Factual Guardrails §5).
- `src/constants/vscodeWorkflow.tsx` zachowuje H2 (`VSCODE_HEADING`), eyebrow (`VSCODE_EYEBROW`), 4 kroki `VSCODE_STEPS`, 6 kart `VSCODE_CARDS` i 4 punkty `VSCODE_ENV_POINTS`, doprecyzowując narrację przepływu (od zgłoszenia i analizy repozytorium przez specyfikację i izolowane `git worktree` po Virtual Diff i merge nad wieloma zdalnymi projektami bez `git stash`) oraz usuwając zbite myślniki bez spacji (`projects-even`, `authorization-no`, `automatically-followed`).

### US4 — Zachowanie regresji UI, dostępności, motywów i testów (Priorytet: P1)
Jako zespół utrzymujący landing page mam pewność, że przebudowa treści nie psuje istniejącej struktury DOM, dostępności, responsywności, light/dark mode, animacji parallax/tilt ani video lightboxa, a cały pakiet testów i build przechodzą bez błędów.

**Kryteria akceptacji**:
- Zachowane wszystkie ID sekcji (`hero`, `shift`, `vscode`, `ai-assistant`), hierarchia nagłówków (1 `<h1>`, bez `<h4>–<h6>` w `#vscode`), zero atrybutów inline `style`, zero zmian psujących responsywność 375px–1440px+ ani motywy light/dark.
- Zaktualizowane testy w `tests/landing-page-ui.test.tsx` i `tests/vscode-workflow.test.tsx` weryfikują nowe treści oraz brak starej narracji `babysit*`.
- `npm run typecheck`, `npm test` i `npm run build` kończą się statusem 0.

## 3. Wymagania funkcjonalne

- **FR-001 (Hero)**: Zaktualizować w `src/components/Hero.tsx` eyebrow, `.hero-lead`, notatkę `.hero-cta-note` (opcjonalnie rozszerzoną o BYOK / Managed AI) oraz eksportowaną tablicę `HERO_VALUE_ITEMS` zgodnie z US1 i 5 filarami z `docs/landing-page-brief.md`. Zachować `<h1>`, zestaw 3 akcji CTA, `LoginDotField`, `useHeroTilt` oraz `HeroProductWindow`.
- **FR-002 (The Shift)**: Zaktualizować `SHIFT_COLUMNS` w `src/components/TheShift.tsx` zgodnie z US2, usuwając słowo `babysits` i przekształcając kontrast na pojedynczego asystenta w IDE vs. zamknięte, wieloprojektowe SDLC z inżynierem-orkiestratorem. Zachować strukturę 2 kart (`synchronous` / `asynchronous`, 5 punktów w kolumnie wyróżnionej), H2 z briefu oraz `useScrollParallax`.
- **FR-003 (AI Assistant Showcase)**: Zaktualizować eyebrow, `.section-lead`, opisy `AI_ASSISTANT_MODES` oraz opcjonalnie podpis wideo w `src/components/AiAssistantShowcase.tsx` zgodnie z US3 i Factual Guardrails (bez gwarancji „zero schema conflicts”). Zachować `AI_ASSISTANT_VIDEO_SRC`, `AI_ASSISTANT_POSTER_SRC`, `AI_ASSISTANT_MODES` (2 karty, te same `id`, `eyebrow` i `title`), H2 z briefu oraz integrację `useExpandableVideo`.
- **FR-004 (VS Code Workflow & Constants)**: Zaktualizować teksty w `src/constants/vscodeWorkflow.tsx` (`VSCODE_LEAD`, `VSCODE_STEPS`, `VSCODE_CARDS`, `VSCODE_ENV_POINTS`) tak, aby spójnie łączyły wymagania i analizę repozytorium z pracą inżyniera w VS Code nad wieloma zdalnymi projektami bez `git stash`, bez zmian w identyfikatorach kart/kroków, liczbie elementów ani zachowaniu komponentów `VsCodeWorkflow.tsx`, `DualSurfaceWalkthrough.tsx`, `EnvironmentsClickToPr.tsx` i `VsCodeCinemaShowcase.tsx`.
- **FR-005 (Factual Guardrails & Typography)**: Wszystkie teksty w 4 modyfikowanych sekcjach muszą być w języku angielskim (spójnym z resztą landing page'a), wolne od długich pauz `\u2014` w nagłówkach/leadzie Hero, wolne od wymyślonych metryk i gwarancji bezkonfliktowego dostarczania oraz zgodne z cenami z `src/constants/pricing.ts` (`Free $0`, `$5 AI credits`, `BYOK 0% markup`).
- **FR-006 (Testy regresyjne)**: Zaktualizować asercje tekstowe w `tests/landing-page-ui.test.tsx` i `tests/vscode-workflow.test.tsx` pod nowe copy oraz dodać asercję regresyjną gwarantującą brak frazy `/babysit/i` w sekcjach `#hero`, `#shift`, `#vscode`, `#ai-assistant`.

## 4. Poza zakresem

- Zmiany w dolnej połowie landing page'a (`HowItWorks`, `QualityGate`, `AdaptiveCostEngine`, `ProductVisuals`, `RealProof`, `Comparison`, `Pricing`, `FinalCta`, `Footer`).
- Zmiany w `src/App.tsx`, `src/constants/navigation.ts`, `docs/landing-page-brief.md` (zrealizowane w kroku 1) oraz `index.html`.
- Nowe pliki wideo, nowe komponenty UI, zmiana palety kolorów lub układu siatki CSS (chyba że okaże się konieczna drobna korekta zawijania tekstu bez łamania kontraktów CSS testowanych w `tests/`).

## 5. Checklista ręcznego QA (dla człowieka / Visual UI Review, nie dla Developera)

- Desktop `1440px` i `1024px`: Hero H1, lead, 3 CTA i 5 chipów `HERO_VALUE_ITEMS` mieszczą się czytelnie obok `HeroProductWindow` bez nachodzenia na tło ani przepełnienia wysokości.
- Mobile `375px`: `Hero`, `TheShift`, `VsCodeWorkflow` (w tym `DualSurfaceWalkthrough` i `EnvironmentsClickToPr`) oraz `AiAssistantShowcase` nie powodują poziomego przewijania; chipy i badge'e zawijają się estetycznie.
- Light mode i Dark mode: kontrast tekstów w `Hero`, `TheShift`, `VsCodeWorkflow` i `AiAssistantShowcase` (w tym wyróżnienia `.hero-lead-highlight` i `<code>`) jest czytelny w obu motywach.
- Przepływ narracyjny przy przewijaniu od `#hero` przez `#shift` i `#vscode` do `#ai-assistant` prowadzi spójną historię zamkniętego SDLC bez powtórzeń i bez starej narracji „babysitting AI”.
