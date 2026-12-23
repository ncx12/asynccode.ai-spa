# Plan techniczny: Powiększanie wszystkich wideo na stronie (in-page lightbox)

## 1. Analiza Code Graphu i decyzje Reuse-First

Na podstawie mapy architektury repozytorium (Code Graph) oraz inspekcji istniejących komponentów:

| Szczebel drabinki decyzyjnej | Wynik analizy dla tego zadania |
|---|---|
| 1. Zgodność z `FR-xxx` | Wszystkie planowane elementy wynikają bezpośrednio z `FR-001`..`FR-008`. |
| 2. Reużycie istniejących modułów | - `src/components/icons/StrokeIcon.tsx` (`importedByCount: 19`) — reużywamy do ikon Play, Pause, Expand (zoom) i Close (`×`).<br>- Wzorzec `src/components/contact/ContactModalProvider.tsx` + `src/components/contact/ContactModal.tsx` + `src/styles/contact-modal.css` — odwzorowujemy identyczny kontrakt portalu `createPortal(..., document.body)`, focus trap (`Tab`/`Shift+Tab`), zwrotu fokusu (`returnFocusRef`), blokady scrolla `document.body` i ochrony backdrop (`backdropMouseDownRef`).<br>- Tokeny motywu `src/styles/tokens.css` oraz klasa `.hero-product-playback-btn` z `src/styles/hero-product.css`. |
| 3. Natywne API przeglądarki / CSS | Używamy natywnego `<video>`, `createPortal`, CSS `aspect-ratio`, `object-fit: contain`, `clamp()`, `100dvh`, `env(safe-area-inset-*)` oraz `@media (prefers-reduced-motion: reduce)`. Świadomie **nie** używamy Fullscreen API. |
| 4. Zainstalowane zależności | Zero nowych paczek npm — wystarcza `react` / `react-dom` i `vitest` / `jsdom`. |
| 5. Minimalny nowy kod (SOLID / DRY) | Wydzielamy spójny, dedykowany moduł `src/components/video/` (`VideoLightboxProvider.tsx`, `VideoLightbox.tsx`, `useExpandableVideo.ts`) + dedykowany arkusz `src/styles/video-lightbox.css`, eliminując przy okazji 4-krotną duplikację logiki Play/Pause i `prefersReducedMotionNow()` w 4 komponentach wideo. |

## 2. Architektura docelowa

### Nowe pliki
1. **`src/components/video/VideoLightboxProvider.tsx`**
   - Kontekst React (`VideoLightboxContext`) z bezpieczną wartością domyślną (no-op `openVideoLightbox`, analogicznie do `ContactModalProvider.tsx`, aby izolowane testy komponentów bez providera nie rzucały błędów).
   - Eksportuje `VideoLightboxProvider`, `useVideoLightbox`, interfejsy `VideoLightboxItem`, `VideoSyncState`, `VideoLightboxContextValue`.
   - Zarządza:
     - stanem otwartego wideo (`activeItem`, `openCount`),
     - zapisem i przywracaniem fokusu (`returnFocusRef` — preferuje jawnie przekazany `triggerElement`, w przeciwnym razie `document.activeElement`),
     - pauzowaniem źródłowego `<video>` w momencie otwarcia lightboxa,
     - wywołaniem callbacku `onSyncBack({ currentTime, isPlaying })` przy zamykaniu lightboxa.

2. **`src/components/video/VideoLightbox.tsx`**
   - Portal (`createPortal(..., document.body)`) z `role="dialog"`, `aria-modal="true"`, `aria-labelledby="video-lightbox-title"`.
   - Struktura UI:
     - `.video-lightbox` (backdrop z `position: fixed; inset: 0; z-index: 1350;`, obsługa `onMouseDown`/`onClick` jak w `ContactModal.tsx`).
     - `.video-lightbox__dialog` — rozszerza się poziomo do pełnej szerokości viewportu pomniejszonej o bezpieczny margines (`width: min(calc(100vw - 2 * var(--vlb-pad)), 1600px)`), z ograniczeniem wysokości do `calc(100dvh - 2 * var(--vlb-pad))`.
     - `.video-lightbox__bar` — pasek okna z tytułem nagrania (`#video-lightbox-title`), przyciskiem Play/Pause (lub w obrębie paska/stage) oraz przyciskiem zamknięcia `button.video-lightbox__close` (min. 44×44 px, `aria-label="Close expanded video"`).
     - `.video-lightbox__stage` + `<video className="video-lightbox__video">` — `muted`, `loop`, `playsInline`, `preload="auto"`, `poster`, `aria-label`.
     - Synchronizacja czasu przy starcie: ustawienie `video.currentTime = item.initialTime` (w `try/catch`) w `useEffect` oraz jednorazowy fallback w `onLoadedMetadata` (dla realnych przeglądarek przed załadowaniem metadanych). Start odtwarzania, jeśli `item.initialPlaying === true`, lub pauza, jeśli `false`.
     - Przy zamykaniu odczytuje bieżące `video.currentTime` oraz stan `isPlaying` i przekazuje je do `onClose({ currentTime, isPlaying })`.
   - Dostępność:
     - Focus trap (`Tab` / `Shift+Tab`) w obrębie `.video-lightbox__dialog`,
     - Zamknięcie klawiszem `Escape`,
     - Początkowy fokus na przycisku zamknięcia po zamontowaniu,
     - Blokada scrolla `document.body` z kompensacją szerokości scrollbara i czystym przywróceniem przy odmontowaniu.

3. **`src/components/video/useExpandableVideo.ts`**
   - Wspólny hook dla wszystkich 4 odtwarzaczy wideo (eliminuje duplikację `prefersReducedMotionNow`, `handleTogglePlayback`, synchronizacji stanu po powrocie z lightboxa oraz otwierania powiększenia).
   - Parametry: `{ src, poster, title, ariaLabel, width?, height?, onSyncTime? }`.
   - Zwraca: `{ videoRef, expandTriggerRef, isPlaying, setIsPlaying, handleTogglePlayback, handleOpenLightbox, handleMediaClick }`.
   - `handleTogglePlayback(event?)` wywołuje `event?.stopPropagation()`, dzięki czemu kliknięcie Play/Pause nigdy nie propaguje do kontenera otwierającego lightbox.
   - `handleOpenLightbox()` odczytuje `video.currentTime` i `isPlaying`, przekazuje `expandTriggerRef.current` jako element powrotu fokusu oraz `onSyncBack`, który ustawia `video.currentTime` (w `try/catch`), wywołuje opcjonalne `onSyncTime(currentTime)` (dla aktualizacji `activeChapter` w `VsCodeCinemaShowcase`) i wznawia/pauzuje wideo oraz aktualizuje `isPlaying`.
   - Eksportuje również lekkie współdzielone ikony (`VideoPlayIcon`, `VideoPauseIcon`, `VideoExpandIcon`) oparte o `StrokeIcon`, aby usunąć powielone definicje z 4 plików.

4. **`src/styles/video-lightbox.css`**
   - Dedykowany arkusz (zgodnie z konwencją `src/styles/contact-modal.css` i `src/styles/differentiators.css`, aby nie rozrastać `sections.css`).
   - Style nakładki `.video-lightbox`, `.video-lightbox__dialog`, `.video-lightbox__bar`, `.video-lightbox__stage`, `.video-lightbox__video`, `.video-lightbox__close`, `.video-lightbox__playback-btn`.
   - Style sygnału interaktywności dla wszystkich 4 kontenerów wideo (klasa wspólna `.video-expandable-media` + przycisk `.video-expand-trigger`):
     - `cursor: zoom-in` na obszarze wideo,
     - subtelny przycisk/badge powiększenia w prawym górnym rogu obszaru wideo (nie koliduje z przyciskiem Play/Pause w prawym dolnym rogu), lekko podświetlany przy hoverze na kontenerze i wyraźnie widoczny przy `:focus-visible`.
   - Pełne wsparcie Dark/Light poprzez tokeny `tokens.css`, `@media (max-width: 640px)`, `@media (prefers-reduced-motion: reduce)` oraz `@media (forced-colors: active)`.

### Modyfikowane pliki istniejące
1. **`src/App.tsx`** — owinięcie drzewa w `<VideoLightboxProvider>` obok `<ContactModalProvider>`.
2. **`src/components/HeroProductWindow.tsx`** — podpięcie `useExpandableVideo`, dodanie klasy `.video-expandable-media` na `.hero-product-media`, kliknięcia otwierającego lightbox na wideo, przycisku `.video-expand-trigger` oraz `stopPropagation` na `.hero-product-playback-btn`.
3. **`src/components/AiAssistantShowcase.tsx`** — analogiczna integracja `useExpandableVideo` w `.assistant-video-media`.
4. **`src/components/vscode/VsCodeCinemaShowcase.tsx`** — integracja `useExpandableVideo` w `.vscode-cinema-media` z przekazaniem `onSyncTime` aktualizującego `activeChapter` przez `chapterIndexForTime(time)`; sekcja `.vscode-cinema-chapters` pozostaje poza obszarem wyzwalającym powiększenie.
5. **`src/components/ProductVisuals.tsx`** — integracja `useExpandableVideo` w `.telemetry-checkpoints-media`.

## 3. Analiza promienia rażenia (Blast Radius) i regresji

- **`src/App.tsx`** (importuje 24 moduły, używany w `src/main.tsx` oraz w testach `tests/landing-page-ui.test.tsx` i `tests/sales-sections.test.tsx`):
  - Dodanie `<VideoLightboxProvider>` nie zmienia struktury landmarków (`header`, `main`, `section`, `footer`), liczby `h1`/`h2`, ani ID elementów w stanie zamkniętym.
- **`src/components/HeroProductWindow.tsx`** (używany przez `src/components/Hero.tsx` z `useHeroTilt`):
  - Zachowuje `forwardRef`, `data-surface`, klasy `.hero-product-media`, `.hero-product-video`, `.hero-product-playback-btn`.
  - Portal w `document.body` całkowicie izoluje lightbox od transformacji 3D `.hero-product-window`.
- **`src/components/ProductVisuals.tsx`** (testowany w `tests/sales-sections.test.tsx`):
  - Test wymaga `section?.querySelectorAll('h4, h5, h6').length === 0` oraz `section?.querySelectorAll('[style]').length === 0`. Nasze zmiany nie dodają nagłówków `h4-h6` ani atrybutów `style` (również wewnątrz lightboxa zero inline `style`).
- **`tests/landing-page-ui.test.tsx`**:
  - Sprawdza `container.querySelectorAll('[style]').length === 0` oraz brak duplikatów `[id]`. Lightbox nie jest montowany dopóki użytkownik nie kliknie wideo, a jego ID (`video-lightbox-title`) jest unikalne.
- **Rozmiar plików (Filar 8)**: żaden z modyfikowanych plików nie przekracza 300 linii (`HeroProductWindow`: 167, `AiAssistantShowcase`: 181, `VsCodeCinemaShowcase`: 206, `ProductVisuals`: 284, `App`: 194). Po delegacji logiki do `useExpandableVideo.ts` wszystkie 4 komponenty wideo staną się krótsze i bardziej czytelne.

## 4. Strategia weryfikacji automatycznej

- Nowy zestaw testów `tests/video-lightbox.test.tsx` (Vitest + React 18 `createRoot` + `act` w jsdom, zgodnie z istniejącym stylem w `tests/landing-page-ui.test.tsx`):
  1. Otwieranie lightboxa po kliknięciu wideo i po aktywacji przycisku powiększenia dla wszystkich 4 odtwarzaczy (Hero, AI Assistant, VS Code Cinema Showcase, ProductVisuals / Time Points).
  2. Weryfikacja braku wywołań Fullscreen API (`requestFullscreen`).
  3. Brak otwierania lightboxa przy kliknięciu przycisku Play/Pause oraz przy przełączaniu rozdziałów w `VsCodeCinemaShowcase`.
  4. Ciągłość odtwarzania: przeniesienie `currentTime` oraz stanu `play`/`pause` z osadzonego wideo do lightboxa i z powrotem po zamknięciu (w tym aktualizacja aktywnego rozdziału w `VsCodeCinemaShowcase`).
  5. Zamykanie przez przycisk zamknięcia, kliknięcie tła (z ochroną `mousedown` wewnątrz dialogu) i klawisz `Escape`.
  6. Dostępność: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap (`Tab` / `Shift+Tab`), zwrot fokusu na element wyzwalający, blokada i przywrócenie `document.body.style.overflow`, brak inline `style`, respektowanie `prefers-reduced-motion: reduce`.
- Bramki końcowe: `npm run typecheck`, `npm test`, `npm run build`.

## Role Complexity
- Architect: 4/10 — Spójna architektura portalu i wspólnego hooka wzorowana na istniejącym `ContactModalProvider`, bez zmian backendowych ani migracji.
- Designer: 5/10 — Projekt pełnoszerokościowego lightboxa w granicach viewportu (desktop + mobile), wskaźnika hover/focus `zoom-in`, kontrastu Dark/Light i trybu `prefers-reduced-motion`.
- Reviewer: 4/10 — Weryfikacja synchronizacji czasu/stanu `<video>`, focus trapu, braku regresji w testach DOM (`[style]`, landmarki) i izolacji od 3D tiltu w Hero.
- Developer: 5/10 — Implementacja providera, dialogu w portalu, współdzielonego hooka, stylów RWD oraz integracja w 4 komponentach i testy w jsdom.
