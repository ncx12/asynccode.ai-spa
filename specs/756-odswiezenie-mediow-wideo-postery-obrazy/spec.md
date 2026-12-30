# Feature Specification: Odświeżenie mediów (wideo, postery, obrazy) i interaktywnych prezentacji pod SDLC

**Feature Branch**: `756-odswiezenie-mediow-wideo-postery-obrazy`
**Created**: 2026-12-30
**Status**: Draft
**Complexity**: MEDIUM
**UI Scope**: YES

## 1. Cel i kontekst

Po przebudowie architektury informacji i treści strony landingowej pod zamknięte SDLC, multiprojektowość i Code Health (`docs/landing-page-brief.md`, PR-y `#105`, `#106`, `#107`), warstwa multimedialna i wizualna strony wymaga ujednolicenia i dopracowania:

1. **Spójność mediów, podpisów i metadanych z nową narracją SDLC i Code Health** w komponentach: `HeroProductWindow` / `Hero`, `AiAssistantShowcase`, `VsCodeCinemaShowcase`, `EnvironmentsClickToPr`, `ProductVisuals`, `QualityGate` oraz `HowItWorks` (wraz z weryfikacją zasobów w `public/assets/`).
2. **Dedykowane lekkie wizualizacje UI/SVG** tam, gdzie brakuje nowych nagrań wideo — w szczególności dla **Code Health** (Code Graph blast radius → Code Wiki → Factory Constitutions → Run Evidence w `CodeHealthPanel`) oraz dla **7-etapowej pętli zamkniętego SDLC i pracy multiprojektowej** w `HowItWorks`.
3. **Poprawność i wydajność odtwarzaczy oraz `VideoLightbox`**:
   - Naprawa zniekształcenia proporcji w `VideoLightbox` (obecnie twarde `aspect-ratio: 16 / 10` w `src/styles/video-lightbox.css` mimo że `EnvironmentsClickToPr` ma wideo `1920×1080`, czyli `16 / 9`).
   - Optymalizacja ładowania mediów (priorytet dla postera Hero LCP, odroczenie `preload="none"` i wstrzymywanie odtwarzania wideo poza viewportem za pomocą `IntersectionObserver` w `useExpandableVideo`, z poszanowaniem ręcznej pauzy użytkownika oraz `prefers-reduced-motion`).

## 2. Wymagania funkcjonalne (FR)

### FR-001: Spójność mediów, posterów, podpisów i rozdziałów z narracją SDLC i Code Health
- **Hero (`src/components/Hero.tsx`, `src/components/HeroProductWindow.tsx`)**:
  - Zachować istniejące zasoby wideo/posterów (`hero-vscode-demo.webm`, `hero-vscode-poster.png`, `hero-demo.webm`, `hero-demo-poster.png`) oraz etykiety brancha, preview i kosztu (`#418`, `https://pr-418.asyncode.dev`, `$0.38 · 84% KV-Cache`, `APPROVED`).
  - Zaktualizować `aria-label` w `Hero.tsx` i domyślne `videoAriaLabel` w `HeroProductWindow.tsx`, aby dokładnie odzwierciedlały zamkniętą pętlę SDLC (Web intake → izolowany `git worktree` → Live Monitor & File-Collision Radar → Deterministic Test Gate & Cross-Model Review → Virtual Diff & merge w VS Code).
- **AI Assistant (`src/components/AiAssistantShowcase.tsx`)**:
  - Zaktualizować `AI_ASSISTANT_VIDEO_ARIA_LABEL` oraz `<figcaption>`, aby precyzyjnie opisywały Stage 01 (Intake) — analizę istniejącego repozytorium przed kodowaniem, edytowalny `<fr-plan>` i kolejkę zależnych PR-ów (`depends_on` / `After merge: #1`).
- **VS Code Cinema (`src/components/vscode/VsCodeCinemaShowcase.tsx`)**:
  - Zaktualizować podpisy rozdziałów w `VSCODE_VIDEO_CHAPTERS` (zachowując 4 rozdziały z `startSec`: `0`, `5`, `10`, `15`) oraz `VSCODE_CINEMA_ARIA_LABEL`, łącząc je wprost z wieloprojektowym kokpitem, Code Health (`Code Graph · asyncode-wiki:// → FR`) oraz Virtual Diff bez `git stash`.
- **Live Environments & Click-to-PR (`src/components/vscode/EnvironmentsClickToPr.tsx`)**:
  - Zaktualizować `VSCODE_ENV_VIDEO_ARIA_LABEL` i `VSCODE_ENV_CAPTION`, aby odpowiadały faktycznej zawartości nagrania `vscode-envs-demo.mp4` i postera `vscode-envs-poster.png` (kokpit 3 zdalnych projektów, paski etapów SDLC `Specify → Design → Implement → Test Gate → Review → Visual Audit → PR`, Simple Browser i Click-to-PR).
- **How It Works (`src/constants/howItWorks.tsx`)**:
  - Doprecyzować `screenshot.alt` i `screenshot.caption` dla wszystkich 4 etapów (`stage-01-delegate.png` .. `stage-04-merge.png`), zachowując zgodność z faktycznymi zrzutami i kluczowymi terminami (`AI Intake Assistant`, `spec.md, plan.md, tasks.md, and ui-spec.md`, `isolated git worktree`, `Auto-merge`).
- **Quality Gate (`src/components/QualityGate.tsx`)**:
  - Doprecyzować opisy `alt` i `<figcaption>` dla `QUALITY_CODE_DIFF_IMG` (`code-diff-review.png`) i `QUALITY_LIVE_STREAM_IMG` (`live-agent-stream.png`), podkreślając Code Graph, mid-flight steering, Deterministic Code Test Gate oraz filtry diffu (`Application code` vs. `Specification`).
- **Telemetry / ProductVisuals (`src/components/ProductVisuals.tsx`)**:
  - Doprecyzować `TELEMETRY_SCREENSHOT_LABEL`, `TIME_POINTS_VIDEO_ARIA_LABEL` i `<figcaption>`, łącząc telemetrię i Time Points z etapem Maintenance i pętlą zwrotną Code Health (analiza Before vs. After → kolejny Feature Request).
- **Weryfikacja zasobów w `public/assets/`**:
  - Wszystkie ścieżki wideo, posterów i obrazów referencjonowane w komponentach muszą istnieć w `public/assets/`, mieć poprawne wymiary `width`/`height` zgodne z proporcjami plików oraz zero przestarzałych opisów lub rozjechanych posterów.

### FR-002: Lekkie wizualizacje UI/SVG dla obszarów bez nowych nagrań (Code Health i Closed-Loop SDLC)
- **Wizualizacja Code Health (`src/components/quality/CodeHealthDiagram.tsx` wpięty w `CodeHealthPanel.tsx`)**:
  - Dodać lekki, tokenowy diagram UI/SVG prezentujący mechanizm Code Health wbudowany w każdy ticket: `Code Graph` (węzeł Hub → zależne moduły / blast radius) → `Code Wiki` (`asyncode-wiki://` → `Insight → FR`) → `Factory Constitutions` (`SOLID · DRY · Zero Placeholders`) → `Run Evidence` (`Time Points Δ` → kolejny ticket).
  - Nie dodawać żadnych zakazanych obietnic z `docs/landing-page-brief.md` (zakaz: `debt scan`, `scheduled refactor`, `guaranteed`, `conflict-free`).
- **Wizualizacja zamkniętej pętli SDLC i multiprojektowości (`src/components/how-it-works/SdlcLoopDiagram.tsx` wpięty w `HowItWorks.tsx`)**:
  - Dodać zwięzły, responsywny schemat UI/SVG pokazujący wieloprojektowe wejście (`GitHub · GitLab · Local Git`) → równoległe izolowane `git worktree` → etapy `Intake → Spec/UI → Implement → Quality Gate → Preview → Merge → Maintenance` oraz strzałkę powrotną pętli z `Maintenance` do `Intake`.
- **Wymagania wizualne i dostępności dla obu wizualizacji**:
  - Wyłącznie tokeny CSS z `src/styles/tokens.css` (paleta monochromatyczna + subtelne akcenty semantyczne zgodne z `docs/landing-page-brief.md`), pełne wsparcie **dark mode** i **light mode**.
  - **Zero atrybutów inline `style`** (egzekwowane przez testy regresji).
  - Brak nagłówków `h4`–`h6` wewnątrz `CodeHealthPanel` i `ol.how-loop` (zachowanie hierarchii nagłówków i istniejących testów).
  - Dekoracyjne elementy SVG oznaczone `aria-hidden="true"`, cały schemat opisany semantycznym `<figure>` + `<figcaption>` lub `aria-label`.
  - Pełna obsługa `@media (prefers-reduced-motion: reduce)` (wyłączenie animacji/przejść) oraz `@media (forced-colors: active)`.

### FR-003: Poprawność `VideoLightbox` (proporcje 16:9 / 16:10) i wydajność ładowania mediów
- **`VideoLightbox` (`src/components/video/VideoLightbox.tsx`, `src/styles/video-lightbox.css`)**:
  - Dopasować proporcje wideo w lightboxie do wymiarów źródła za pomocą atrybutu `data-aspect="16-9"` (gdy `width / height > 1.7`, np. `1920×1080` w `EnvironmentsClickToPr`) vs. `data-aspect="16-10"` (domyślne `1200×750` dla pozostałych 4 odtwarzaczy) — bez użycia inline `style`.
  - Wszystkie 5 odtwarzaczy (`HeroProductWindow`, `AiAssistantShowcase`, `VsCodeCinemaShowcase`, `EnvironmentsClickToPr`, `ProductVisuals`) muszą otwierać się w `VideoLightbox`, zachowywać synchronizację `currentTime` i stanu Play/Pause oraz wracać fokusem na przycisk Expand.
- **Wydajność ładowania mediów (`src/components/video/useExpandableVideo.ts`, `index.html`)**:
  - Dodać `<link rel="preload" as="image" href="/assets/video/hero-vscode-poster.png" />` w `index.html`, aby poster Hero (LCP) ładował się natychmiast.
  - Rozszerzyć `useExpandableVideo` o opcjonalną flagę `eager?: boolean` (domyślnie `false`; `HeroProductWindow` używa `eager: true`) oraz zwracane pole `preload: 'metadata' | 'none'`:
    - Odtwarzacz Hero (`eager: true`) zachowuje `preload="metadata"`.
    - Pozostałe 4 odtwarzacze poniżej linii zgięcia startują z `preload="none"` i przełączają się na `preload="metadata"` dopiero po zbliżeniu się do viewportu (`IntersectionObserver` z `rootMargin: '250px 0px'`).
    - Gdy odtwarzacz poniżej zgięcia opuści viewport (`!entry.isIntersecting`), automatycznie wstrzymuje odtwarzanie (`video.pause()`), a po powrocie do viewportu wznawia je — o ile użytkownik nie spauzował wideo ręcznie i nie jest aktywne `prefers-reduced-motion: reduce`.
    - Bezpieczny fallback w środowiskach bez `IntersectionObserver` (np. `jsdom`).

## 3. Kryteria akceptacji

1. Każda ze wskazanych sekcji (`HeroProductWindow`, `AiAssistantShowcase`, `VsCodeCinemaShowcase`, `EnvironmentsClickToPr`, `ProductVisuals`, `QualityGate`, `HowItWorks`) prezentuje aktualny, dopasowany do nowej treści SDLC i Code Health materiał wideo, zrzut ekranu lub wizualizację UI/SVG — bez przestarzałych opisów i bez rozjechanych posterów.
2. Sekcje `CodeHealthPanel` (`QualityGate`) oraz `HowItWorks` zawierają dopracowane, lekkie wizualizacje UI/SVG zgodne z light/dark mode, `prefers-reduced-motion` i bez inline `style`.
3. Wszystkie 5 odtwarzaczy wideo poprawnie otwiera się w `VideoLightbox` z właściwym `data-aspect` (`16-9` dla `EnvironmentsClickToPr`, `16-10` dla pozostałych) oraz zoptymalizowanym ładowaniem poniżej linii zgięcia (`preload` + `IntersectionObserver`).
4. `tests/video-lightbox.test.tsx`, nowe testy integralności mediów i wizualizacji oraz pełny pakiet testów (`npm run typecheck`, `npm test`, `npm run build`) przechodzą w 100% na zielono.

## 4. Checklista ręcznego QA (dla weryfikacji wizualnej po wdrożeniu — nie jako task dla Developera)

- Sprawdzić wizualnie w trybie Dark i Light na desktopie (1440px) i mobile (375px):
  - Czy `HeroProductWindow` natychmiast wyświetla poster `hero-vscode-poster.png` bez przeskoku layoutu (CLS).
  - Czy otwarcie `EnvironmentsClickToPr` w `VideoLightbox` zachowuje pełne proporcje 16:9 bez nadmiarowych pasków u góry/dołu.
  - Czy diagramy `CodeHealthDiagram` (w `#quality`) oraz `SdlcLoopDiagram` (w `#how`) są czytelne i nie powodują poziomego przewijania na mobile.
  - Czy przy włączonym `prefers-reduced-motion: reduce` żadne wideo ani wizualizacja nie animuje się automatycznie.
