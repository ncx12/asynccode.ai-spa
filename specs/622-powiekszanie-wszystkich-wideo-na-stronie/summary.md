Wdrożyłem rozwiązanie dla zadania „Powiększanie wszystkich wideo na stronie po kliknięciu w ramach obszaru strony (in-page lightbox)”:

### Co zostało naprawione i dodane

1. **Moduł in-page lightboxa wideo** (`src/components/video/VideoLightboxProvider.tsx`, `src/components/video/VideoLightbox.tsx`)
   - Utworzono kontekst `VideoLightboxProvider` oraz hook `useVideoLightbox` z bezpieczną wartością domyślną no-op, pauzowaniem źródłowego `<video>` w momencie otwarcia, dwukierunkową synchronizacją stanu i czasu (`onSyncBack`) oraz zapamiętywaniem i przywracaniem fokusu przez `returnFocusRef` (`focus({ preventScroll: true })`).
   - Zaimplementowano komponent `VideoLightbox` renderowany przez portal `createPortal(..., document.body)` z atrybutami `role="dialog"`, `aria-modal="true"`, `aria-labelledby="video-lightbox-title"`, kontrolką Play/Pause (`aria-pressed`, `aria-label`), przyciskiem zamknięcia (44×44 px, `aria-label="Close expanded video"`), zamykaniem klawiszem `Escape` oraz kliknięciem tła z ochroną `backdropMouseDownRef`, pętlą fokusu (`Tab`/`Shift+Tab`), blokadą scrolla `document.body` z kompensacją paska przewijania oraz synchronizacją `currentTime` przy montowaniu i w `onLoadedMetadata`, bez użycia Fullscreen API i bez atrybutów inline `style`.
2. **Współdzielony hook i ikony dla odtwarzaczy wideo** (`src/components/video/useExpandableVideo.ts`)
   - Wydzielono hook `useExpandableVideo` zarządzający stanem `isPlaying`, wykrywaniem `prefers-reduced-motion`, przełączaniem Play/Pause ze `stopPropagation`, otwieraniem lightboxa wraz z synchronizacją powrotną (w tym opcjonalnym callbackiem `onSyncTime`) oraz współdzielone ikony `VideoPlayIcon`, `VideoPauseIcon` i `VideoExpandIcon` oparte o `src/components/icons/StrokeIcon.tsx`.
3. **Style RWD i obsługa motywów Dark/Light** (`src/styles/video-lightbox.css`)
   - Dodano responsywne style nakładki `.video-lightbox` rozszerzającej wideo poziomo w granicach viewportu z bezpiecznym marginesem (`clamp(...)` + `env(safe-area-inset-*)`) i zachowaniem proporcji (`aspect-ratio: 16 / 10`, `object-fit: contain`), kursor `zoom-in`, styl przycisku `.video-expand-trigger`, pełne oparcie o tokeny z `src/styles/tokens.css` oraz wsparcie dla `@media (max-width: 640px)`, `@media (prefers-reduced-motion: reduce)` i `@media (forced-colors: active)`.
4. **Podpięcie providera w aplikacji** (`src/App.tsx`)
   - Owinięto drzewo aplikacji w `<VideoLightboxProvider>` obok istniejącego `<ContactModalProvider>` bez wpływu na strukturę landmarków i istniejące testy regresyjne.
