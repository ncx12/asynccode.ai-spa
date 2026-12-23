# Specyfikacja funkcjonalna: Powiększanie wszystkich wideo na stronie (in-page lightbox)

- **Feature Branch**: `622-powiekszanie-wszystkich-wideo-na-stronie`
- **Complexity**: MEDIUM
- **UI Scope**: YES

## 1. Cel i kontekst

Na stronie landingowej `asyncode.ai` znajdują się 4 osadzone odtwarzacze wideo prezentujące produkt:
1. **Hero** (`src/components/HeroProductWindow.tsx` renderowany w `src/components/Hero.tsx`)
2. **AI Assistant** (`src/components/AiAssistantShowcase.tsx`)
3. **VS Code Cinema Showcase** (`src/components/vscode/VsCodeCinemaShowcase.tsx`)
4. **Telemetry / Config Checkpoints (Time Points)** (`src/components/ProductVisuals.tsx`)

Obecnie nagrania są wyświetlane wyłącznie w relatywnie wąskich kolumnach kart produktowych, co utrudnia odczytanie szczegółów interfejsu panelu i IDE. Celem zadania jest wdrożenie spójnego mechanizmu powiększania wideo po kliknięciu w ramach obszaru strony (in-page lightbox w granicach viewportu, **bez** użycia natywnego Fullscreen API przeglądarki).

## 2. Historyjki użytkownika (User Stories)

### US1 — Powiększanie dowolnego wideo w granicach viewportu z zachowaniem ciągłości odtwarzania
Jako użytkownik przeglądający stronę na desktopie lub urządzeniu mobilnym chcę kliknąć dowolny z 4 odtwarzaczy wideo, aby powiększyć go poziomo do maksymalnej dostępnej szerokości obszaru strony (z bezpiecznym marginesem i zachowaniem proporcji) oraz płynnie kontynuować oglądanie od tego samego momentu bez przechodzenia w pełny ekran systemu operacyjnego.

### US2 — Dostępność, nawigacja klawiaturą i brak kolizji z istniejącymi kontrolkami
Jako użytkownik korzystający z myszy, dotyku lub klawiatury chcę widzieć wyraźny sygnał, że wideo można powiększyć, móc niezależnie używać przycisków Play/Pause i rozdziałów VS Code bez przypadkowego otwierania lightboxa, a po otwarciu podglądu zamknąć go klawiszem `Escape`, przyciskiem zamknięcia lub kliknięciem tła z powrotem fokusu na element wyzwalający.

## 3. Wymagania funkcjonalne (FR)

- **FR-001 (Pokrycie wszystkich 4 odtwarzaczy)**: Kliknięcie obszaru wideo (lub aktywacja dedykowanego przycisku powiększenia) w każdym z 4 komponentów (`HeroProductWindow`, `AiAssistantShowcase`, `VsCodeCinemaShowcase`, `ProductVisuals`) otwiera powiększony podgląd w formie nakładki in-page (`role="dialog"`, `aria-modal="true"`), renderowanej przez `createPortal` do `document.body`.
- **FR-002 (Brak Fullscreen API)**: Mechanizm powiększania działa wyłącznie w granicach viewportu przeglądarki (`position: fixed; inset: 0`). Niedozwolone jest wywoływanie `requestFullscreen()`, `webkitEnterFullscreen()` ani żadnego innego natywnego Fullscreen API.
- **FR-003 (Responsywne skalowanie poziome i proporcje)**: Powiększone wideo rozszerza się w poziomie w prawo i w lewo do maksymalnej szerokości obszaru strony z zachowaniem bezpiecznego marginesu (`clamp(...)` + `env(safe-area-inset-*)`) oraz proporcji obrazu (`16 / 10` / naturalne proporcje wideo poprzez `object-fit: contain`), bez wychodzenia poza wysokość lub szerokość viewportu zarówno na desktopie, jak i na mobile.
- **FR-004 (Sygnał interaktywności i brak kolizji z kontrolkami)**:
  - Obszar wideo prezentuje kursor `zoom-in` oraz subtelny, spójny wizualnie wskaźnik/przycisk powiększenia (widoczny przy najechaniu / `:focus-visible`, dostępny również jako element fokusowalny z klawiatury).
  - Kliknięcie istniejącego przycisku Play/Pause (`button.hero-product-playback-btn`) zatrzymuje propagację zdarzenia i wyłącznie przełącza stan odtwarzania — nie otwiera lightboxa.
  - Przełączanie rozdziałów (`.vscode-chapter-btn`) w `VsCodeCinemaShowcase` działa bez zmian i nie otwiera lightboxa.
- **FR-005 (Ciągłość odtwarzania)**:
  - Przy otwarciu lightboxa odtwarzacz osadzony jest pauzowany (aby uniknąć podwójnego dekodowania i rozjazdu czasu), a wideo w lightboxie startuje od dokładnego `currentTime` odtwarzacza osadzonego oraz w jego aktualnym stanie (`play` lub `pause`).
  - Przy zamknięciu lightboxa odtwarzacz osadzony otrzymuje z powrotem aktualny `currentTime` oraz stan `isPlaying` z lightboxa i kontynuuje odtwarzanie (lub pozostaje zapauzowany) dokładnie od tego miejsca.
  - W `VsCodeCinemaShowcase` po zamknięciu lightboxa aktywny rozdział (`activeChapter`) jest synchronizowany ze zwróconym `currentTime`.
- **FR-006 (Kontrolki i zamykanie lightboxa)**:
  - Widok powiększony udostępnia pasek nagłówka z tytułem nagrania, przycisk zamknięcia (`aria-label="Close expanded video"`, min. 44×44 px) oraz kontrolkę Play/Pause z aktualnym stanem (`aria-pressed`, `aria-label`).
  - Lightbox można zamknąć na 3 sposoby: przyciskiem zamknięcia, kliknięciem tła poza obszarem okna dialogowego (z ochroną przed przypadkowym zamknięciem przy przeciąganiu myszy poza dialog) oraz klawiszem `Escape`.
- **FR-007 (Dostępność, focus management, blokada scrolla, reduced motion)**:
  - Podczas otwartego podglądu przewijanie tła strony jest zablokowane (`document.body.style.overflow = 'hidden'` z kompensacją szerokości paska przewijania) i przywracane po zamknięciu.
  - Fokus po otwarciu przenosi się do wnętrza dialogu i jest utrzymywany w pętli `Tab` / `Shift+Tab` (focus trap).
  - Po zamknięciu fokus wraca na element wyzwalający (`focus({ preventScroll: true })`).
  - Ustawienie systemowe `prefers-reduced-motion: reduce` wyłącza animacje wejścia/przejścia lightboxa oraz respektuje brak automatycznego startu wideo, jeśli użytkownik sam nie włączył odtwarzania.
- **FR-008 (Spójność z tokenami i regresją DOM)**:
  - Wszystkie kolory, obramowania, promienie i cienie korzystają z tokenów `src/styles/tokens.css` (pełne wsparcie trybu Dark i Light).
  - Komponenty nie dodają atrybutów inline `style` do elementów DOM (zachowanie wymagań testów regresyjnych repozytorium).

## 4. Kryteria akceptacji

1. Kliknięcie dowolnego z 4 wideo (Hero, AI Assistant, VS Code Cinema Showcase, Telemetry / Time Points) otwiera powiększony dialog w granicach viewportu bez użycia Fullscreen API.
2. Powiększone wideo płynnie dopasowuje się szerokością do viewportu na desktopie i mobile, z bezpiecznym marginesem, bez ucinania i bez zniekształcania proporcji.
3. Przyciski Play/Pause w każdym z 4 odtwarzaczy oraz przyciski rozdziałów w `VsCodeCinemaShowcase` działają bez zmian i nie otwierają lightboxa.
4. Otwarcie i zamknięcie podglądu zachowuje ciągłość czasu (`currentTime`) i stanu odtwarzania (`play`/`pause`) w obu kierunkach.
5. Lightbox zamyka się przyciskiem zamknięcia, kliknięciem tła oraz klawiszem `Escape`, odblokowuje scroll strony i zwraca fokus na element wyzwalający.
6. `npm run typecheck`, `npm test` oraz `npm run build` kończą się bez błędów.

## 5. Przypadki brzegowe (Edge Cases)

- **Hero 3D tilt (`useHeroTilt`)**: `HeroProductWindow` używa transformacji CSS 3D na desktopie — renderowanie lightboxa przez `createPortal(..., document.body)` gwarantuje, że overlay nie jest przycinany ani zniekształcany przez kontekst transformacji rodzica.
- **Szybkie otwarcie przed załadowaniem metadanych wideo**: jeśli przeglądarka zignoruje ustawienie `currentTime` przed zdarzeniem `loadedmetadata`, lightbox ponownie zastosuje `initialTime` jednorazowo w obsłudze `onLoadedMetadata`.
- **Środowisko jsdom (testy)**: przypisanie `video.currentTime` i wywołanie `video.play()`/`pause()` są zabezpieczone (`try/catch` oraz obsługa odrzuconej obietnicy `play()`), zgodnie z konwencją istniejących odtwarzaczy.
- **Przeciągnięcie myszą z wnętrza dialogu na tło**: kliknięcie tła zamyka lightbox wyłącznie wtedy, gdy zarówno `mousedown`, jak i `click` wystąpiły bezpośrednio na elemencie backdrop.
- **Jednoczesna obecność `ContactModalProvider` i `VideoLightboxProvider`**: oba modale używają spójnych warstw `z-index` i niezależnego czyszczenia blokady scrolla po odmontowaniu.

## 6. Checklista ręcznego QA / Visual UI Review (poza zadaniami CLI Developera)

- [ ] Desktop (1440×900, 1920×1080) w trybie Dark i Light: każde z 4 wideo rozszerza się poziomo w prawo i w lewo z równym marginesem, bez pasków przewijania w dialogu i bez zniekształcenia proporcji.
- [ ] Mobile (390×844 portrait oraz landscape): wideo mieści się w całości w viewportcie z zachowaniem bezpiecznego odstępu od krawędzi i dostępnymi przyciskami zamknięcia oraz Play/Pause.
- [ ] Hover nad każdym z 4 wideo pokazuje kursor `zoom-in` oraz czytelny, nienachalny wskaźnik powiększenia; najechanie i kliknięcie Play/Pause nie otwiera lightboxa.
- [ ] Nawigacja samą klawiaturą (`Tab`, `Enter`, `Space`, `Escape`): otwarcie podglądu, przełączenie Play/Pause, zamknięcie i powrót fokusu na przycisk wyzwalający.
- [ ] W trybie `prefers-reduced-motion: reduce` otwarcie lightboxa odbywa się bez animacji przejścia.
