Wdrożyłem rozwiązanie dla zadania „Odświeżenie mediów (wideo, postery, obrazy) i interaktywnych prezentacji pod SDLC”:

### Co zostało naprawione i dodane

1. **Optymalizacja ładowania wideo i proporcji w VideoLightbox (`T001`)** (`src/components/video/useExpandableVideo.ts`, `src/components/video/VideoLightbox.tsx`, `src/styles/video-lightbox.css`, `index.html`)
   - Rozszerzono hook `useExpandableVideo` o opcję `eager?: boolean` (domyślnie `false`), zwracany stan `preload: 'metadata' | 'none'` oraz `IntersectionObserver` (`rootMargin: '250px 0px'`), który przełącza `preload` na `'metadata'` przy zbliżeniu do viewportu i automatycznie pauzuje/wznawia odtwarzanie poza viewportem z poszanowaniem ręcznej pauzy użytkownika, stanu otwartego lightboxa, `prefers-reduced-motion: reduce` oraz bezpiecznym fallbackiem w środowiskach bez `IntersectionObserver`.
   - Dodano atrybut `data-aspect="16-9" | "16-10"` na elemencie `<video className="video-lightbox__video">` w `VideoLightbox.tsx` (wyliczany z `item.width` / `item.height`, zero inline `style`) wraz z regułą `.video-lightbox__video[data-aspect='16-9'] { aspect-ratio: 16 / 9; }` w `src/styles/video-lightbox.css`, dzięki czemu nagrania `1920×1080` nie są przycinane ani rozciągane.
   - Dodano `<link rel="preload" as="image" href="/assets/video/hero-vscode-poster.png" />` w `index.html` dla przyspieszenia LCP sekcji Hero.

2. **Odświeżenie metadanych mediów, podpisów i rozdziałów pod SDLC i Code Health (`T002`)** (`src/components/Hero.tsx`, `src/components/HeroProductWindow.tsx`, `src/components/AiAssistantShowcase.tsx`, `src/components/vscode/VsCodeCinemaShowcase.tsx`, `src/components/vscode/EnvironmentsClickToPr.tsx`, `src/components/ProductVisuals.tsx`, `src/components/QualityGate.tsx`, `src/constants/howItWorks.tsx`)
   - Zaktualizowano atrybuty `aria-label`, `alt`, `<figcaption>` oraz rozdziały `VSCODE_VIDEO_CHAPTERS` (zachowując `startSec: 0 / 5 / 10 / 15`) tak, aby spójnie odzwierciedlały zamkniętą pętlę SDLC, pracę multiprojektową i Code Health bez naruszania zakazanych fraz z briefu.
   - Podpięto dynamiczny atrybut `preload` z `useExpandableVideo` we wszystkich 5 odtwarzaczach (`eager: true` wyłącznie w `HeroProductWindow`).

3. **Lekkie wizualizacje UI/SVG dla Code Health i zamkniętej pętli SDLC (`T003`)** (`src/components/quality/CodeHealthDiagram.tsx`, `src/components/quality/CodeHealthPanel.tsx`, `src/components/how-it-works/SdlcLoopDiagram.tsx`, `src/components/HowItWorks.tsx`, `src/styles/media-visuals.css`)
   - Dodano tokenowy diagram `CodeHealthDiagram` (4 etapy: Code Graph → Code Wiki → Factory Constitutions → Run Evidence + pasek zwrotny) oraz `SdlcLoopDiagram` (3 strefy: Repositories → Parallel Worktrees → 7-Stage Loop + zwrot `Maintenance → Intake`).
   - Wydzielono dedykowany arkusz stylów `src/styles/media-visuals.css` oparty wyłącznie na tokenach `var(--color-*)`, wspierający tryb dark/light, responsywność, `prefers-reduced-motion: reduce` oraz `forced-colors: active` przy zerowej liczbie stylów inline i nagłówków `h4`–`h6`.

4. **Testy VideoLightbox, integralności mediów i wizualizacji UI/SVG (`T004`)** (`tests/video-lightbox.test.tsx`, `tests/media-refresh.test.tsx`)
   - Rozszerzono `tests/video-lightbox.test.tsx` o weryfikację `data-aspect` (`16-9` dla `EnvironmentsClickToPr` vs `16-10` dla pozostałych 4 odtwarzaczy), domyślnego atrybutu `preload` (`metadata` dla Hero vs `none` dla pozostałych 4 odtwarzaczy) oraz zachowania `IntersectionObserver` (przełączanie `preload`, pauza poza viewportem, wznowienie po powrocie, poszanowanie ręcznej pauzy użytkownika i `prefers-reduced-motion: reduce`).
   - Dodano `tests/media-refresh.test.tsx` weryfikujący istnienie wszystkich referencjonowanych plików w `public/assets/`, preload postera Hero w `index.html`, poprawność `alt`/`aria-label`/`width`/`height` i rozdziałów `VSCODE_VIDEO_CHAPTERS`, brak zakazanych fraz z briefu oraz strukturę DOM, dostępność i tokenowy kontrakt CSS dla `CodeHealthDiagram` i `SdlcLoopDiagram`.
   - Zweryfikowano na zielono 43 testy jednostkowe/integracyjne (`tests/video-lightbox.test.tsx`: 17/17, `tests/media-refresh.test.tsx`: 26/26).
