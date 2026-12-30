# Technical Implementation Plan: Odświeżenie mediów (wideo, postery, obrazy) i interaktywnych prezentacji pod SDLC

**Feature Branch**: `756-odswiezenie-mediow-wideo-postery-obrazy`
**Spec**: `specs/756-odswiezenie-mediow-wideo-postery-obrazy/spec.md`

## 1. Analiza Code Graphu i decyzje Reuse-First

Zgodnie z mapą architektury repozytorium (Code Graph):
- **Moduły do reużycia i rozszerzenia (bez duplikacji)**:
  - `src/components/video/useExpandableVideo.ts` *(Hub File — używany przez 6 modułów)*: centralny hook obsługujący wszystkie 5 odtwarzaczy wideo. Zamiast duplikować logikę `IntersectionObserver` i `preload` w 5 komponentach, rozszerzamy ten jeden hook o opcję `eager?: boolean`, stan `preload: 'metadata' | 'none'` oraz pauzowanie/wznawianie poza viewportem z poszanowaniem ręcznej pauzy i `prefers-reduced-motion`.
  - `src/components/video/VideoLightbox.tsx` + `src/styles/video-lightbox.css`: dodajemy obsługę proporcji `16:9` vs `16:10` przez atrybut `data-aspect` na elemencie `<video>` (zero inline `style`).
  - `src/components/icons/StrokeIcon.tsx` *(używany przez 20 modułów)*: używany do spójnych ikon liniowych tam, gdzie potrzebne w lekkich wizualizacjach.
  - `src/styles/tokens.css`: jedyne źródło kolorów, odstępów i promieni dla trybu Dark i Light.
- **Bezpiecznik rozmiaru plików (Pillar 8 — Stop-Growth)**:
  - `src/styles/sections-flow.css` ma obecnie **1536 linii** (powyżej progu 800–1000 linii). Nowe style dla lekkich wizualizacji UI/SVG (`CodeHealthDiagram` i `SdlcLoopDiagram`) wydzielamy do osobnego, zwięzłego arkusza `src/styles/media-visuals.css` (analogicznie do istniejących `src/styles/vscode-environments.css` i `src/styles/video-lightbox.css`), bez rozbudowywania `sections-flow.css`.
  - Nowe wizualizacje UI/SVG wydzielamy jako dwa małe, jednorodne komponenty prezentacyjne:
    - `src/components/quality/CodeHealthDiagram.tsx` (wpięty cienko w `src/components/quality/CodeHealthPanel.tsx`),
    - `src/components/how-it-works/SdlcLoopDiagram.tsx` (wpięty cienko w `src/components/HowItWorks.tsx`).
- **Brak nowych zależności zewnętrznych**: całość zrealizowana natywnym HTML5 `<video>`, `IntersectionObserver`, inline SVG i CSS Custom Properties.

## 2. Analiza promienia rażenia (Blast Radius) i testy regresyjne

1. **`src/components/video/useExpandableVideo.ts` (używany przez 6 modułów)**:
   - Konsumenci: `HeroProductWindow.tsx`, `AiAssistantShowcase.tsx`, `VsCodeCinemaShowcase.tsx`, `EnvironmentsClickToPr.tsx`, `ProductVisuals.tsx`, `tests/video-lightbox.test.tsx`.
   - Kontrakt wstecznie kompatybilny: `eager` jest opcjonalny (domyślnie `false`), istniejące pola zwracane przez hook nie zmieniają sygnatury; dochodzi opcjonalne do użycia pole `preload`.
   - W `jsdom` (gdzie `IntersectionObserver` bywa niezdefiniowany) hook zachowuje dotychczasowe zachowanie (`isPlaying = !prefersReducedMotion`), dzięki czemu żaden istniejący test nie ulega regresji.
2. **`src/components/Hero.tsx` & `src/components/HeroProductWindow.tsx`**:
   - `tests/landing-page-ui.test.tsx` i `tests/video-lightbox.test.tsx` asertują konkretne ścieżki (`HERO_DEMO_VIDEO_SRC`, `HERO_VSCODE_VIDEO_SRC`, `HERO_VSCODE_POSTER_SRC`), wymiary `1200×750`, URL `https://pr-418.asyncode.dev`, koszt `$0.38 · 84% KV-Cache` oraz status `APPROVED`. Wszystkie te stałe i wartości pozostają niezmienione; odświeżamy wyłącznie opisy dostępności (`aria-label`) oraz dodajemy `eager` + preload postera w `index.html`.
3. **`src/components/vscode/VsCodeCinemaShowcase.tsx` & `EnvironmentsClickToPr.tsx`**:
   - `tests/vscode-workflow.test.tsx` i `tests/video-lightbox.test.tsx` asertują 4 przyciski rozdziałów (`.vscode-chapter-btn`, `startSec` m.in. `5` i `15`), ścieżki wideo/posterów i wymiary (`1200×750` i `1920×1080`). Zachowujemy dokładne `startSec` (`0`, `5`, `10`, `15`) i wymiary, aktualizując teksty/opisy pod SDLC, multiprojektowość i Code Health.
4. **`src/constants/howItWorks.tsx` & `src/components/HowItWorks.tsx`**:
   - `tests/how-it-works.test.tsx` asertuje m.in. fragmenty podpisów (`AI Intake Assistant`, `spec.md, plan.md, tasks.md, and ui-spec.md`, `isolated git worktree`, `Auto-merge`), kolejność sekcji (`pillars` → `ol.how-loop` → stepper/list) oraz brak `h4` wewnątrz `ol.how-loop`. Umieszczenie `<SdlcLoopDiagram />` jako osobnego `<figure>` pomiędzy `ol.how-loop` a `HowStepper`/`HowStageList` (bez `h4` i bez inline `style`) zachowuje 100% istniejących asercji.
5. **`src/components/quality/CodeHealthPanel.tsx` & `src/components/QualityGate.tsx`**:
   - `tests/code-health.test.tsx` asertuje dokładnie 4 pozycje w `ul.code-health-list`, 1 link (`#telemetry`), brak `h4`–`h6`, brak `[style]` oraz zakazane frazy (`debt scan`, `scheduled refactor`, `guaranteed`, `conflict-free`). `<CodeHealthDiagram />` umieszczony wewnątrz `article.code-health` po `ul.code-health-list` nie używa linków `<a>`, nagłówków `h4`–`h6` ani inline `style`.
6. **`src/components/ProductVisuals.tsx`**:
   - `tests/sales-sections.test.tsx` i `tests/project-setup.test.ts` asertują ścieżkę `/assets/img/telemetry-decisions.png`. Ścieżka pozostaje niezmieniona; aktualizujemy `alt`/`aria-label` i `<figcaption>`.

## 3. Architektura zmian

| Obszar | Pliki | Zakres zmian |
|---|---|---|
| Wydajność wideo & Lightbox | `src/components/video/useExpandableVideo.ts`, `src/components/video/VideoLightbox.tsx`, `src/styles/video-lightbox.css`, `index.html` | Opcja `eager`, dynamiczny `preload` (`metadata`/`none`), `IntersectionObserver` pause/resume poza viewportem, `data-aspect="16-9" \| "16-10"` w lightboxie, `<link rel="preload" as="image">` dla postera Hero. |
| Odświeżenie metadanych mediów SDLC | `src/components/Hero.tsx`, `src/components/HeroProductWindow.tsx`, `src/components/AiAssistantShowcase.tsx`, `src/components/vscode/VsCodeCinemaShowcase.tsx`, `src/components/vscode/EnvironmentsClickToPr.tsx`, `src/components/ProductVisuals.tsx`, `src/components/QualityGate.tsx`, `src/constants/howItWorks.tsx` | Spójne z SDLC / multiprojektowością / Code Health `aria-label`, `alt`, `<figcaption>`, `VSCODE_VIDEO_CHAPTERS`, podpięcie `preload` z `useExpandableVideo` (`eager: true` tylko w Hero). |
| Lekkie wizualizacje UI/SVG | `src/components/quality/CodeHealthDiagram.tsx`, `src/components/quality/CodeHealthPanel.tsx`, `src/components/how-it-works/SdlcLoopDiagram.tsx`, `src/components/HowItWorks.tsx`, `src/styles/media-visuals.css` | Dwa tokenowe schematy UI/SVG (Code Health Blast-Radius & Evidence Loop oraz Multi-Project Closed-Loop SDLC), dark/light mode, RWD, `prefers-reduced-motion`, `forced-colors`, zero inline `style`. |
| Testy i bramki regresji | `tests/video-lightbox.test.tsx`, `tests/media-refresh.test.tsx` | Testy `data-aspect` (16:9 vs 16:10), `IntersectionObserver` pause/resume i `preload`, weryfikacja istnienia wszystkich zasobów w `public/assets/`, asercje wizualizacji Code Health i SDLC, `typecheck` + `test` + `build`. |

## Role Complexity
- Architect: 4/10 — Analiza 7 komponentów multimedialnych, wykrycie niezgodności proporcji 16:9/16:10 w lightboxie, zaprojektowanie centralnej optymalizacji w `useExpandableVideo` i wydzielenie lekkich wizualizacji bez rozbudowy dużych arkuszy CSS.
- Designer: 5/10 — Zaprojektowanie dwóch spójnych, monochromatycznych wizualizacji UI/SVG (Code Health oraz Closed-Loop SDLC) z pełną obsługą dark/light mode, RWD i `prefers-reduced-motion`.
- Reviewer: 4/10 — Weryfikacja braku regresji w 6 istniejących pakietach testów UI/dostępności, brak inline `style`, brak zakazanych fraz z briefu i poprawność `IntersectionObserver` w przeglądarce i `jsdom`.
- Developer: 5/10 — Rozszerzenie `useExpandableVideo` i `VideoLightbox`, aktualizacja 8 plików komponentów/stałych, implementacja 2 komponentów wizualizacji SVG + dedykowany CSS oraz rozszerzenie testów.
