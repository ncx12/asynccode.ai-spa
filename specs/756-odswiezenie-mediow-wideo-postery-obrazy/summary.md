Wdrożyłem rozwiązanie dla zadania „Odświeżenie mediów (wideo, postery, obrazy) i interaktywnych prezentacji pod SDLC”:

### Co zostało naprawione i dodane

1. **Optymalizacja ładowania wideo i proporcji w VideoLightbox (`T001`)** (`src/components/video/useExpandableVideo.ts`, `src/components/video/VideoLightbox.tsx`, `src/styles/video-lightbox.css`, `index.html`)
   - Rozszerzono hook `useExpandableVideo` o opcję `eager?: boolean` (domyślnie `false`), zwracany stan `preload: 'metadata' | 'none'` oraz `IntersectionObserver` (`rootMargin: '250px 0px'`), który przełącza `preload` na `'metadata'` przy zbliżeniu do viewportu i automatycznie pauzuje/wznawia odtwarzanie poza viewportem z poszanowaniem ręcznej pauzy użytkownika, stanu otwartego lightboxa, `prefers-reduced-motion: reduce` oraz bezpiecznym fallbackiem w środowiskach bez `IntersectionObserver`.
   - Dodano atrybut `data-aspect="16-9" | "16-10"` na elemencie `<video className="video-lightbox__video">` w `VideoLightbox.tsx` (wyliczany z `item.width` / `item.height`, zero inline `style`) wraz z regułą `.video-lightbox__video[data-aspect='16-9'] { aspect-ratio: 16 / 9; }` w `src/styles/video-lightbox.css`, dzięki czemu nagrania `1920×1080` nie są przycinane ani rozciągane.
   - Dodano `<link rel="preload" as="image" href="/assets/video/hero-vscode-poster.png" />` w `index.html` dla przyspieszenia LCP sekcji Hero.
