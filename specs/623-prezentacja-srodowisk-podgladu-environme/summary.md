Wdrożyłem rozwiązanie dla zadania „Prezentacja środowisk podglądu (Environments) i Click-to-PR w sekcji VS Code”:

### Co zostało naprawione i dodane
1. **Zasoby wideo demonstracyjnego** (`public/assets/video/vscode-envs-demo.mp4`, `public/assets/video/vscode-envs-poster.png`)
   - Przygotowano nagranie demonstracyjne MP4 (1920×1080) oraz statyczną klatkę posterową do użycia w sekcji `#vscode`.
2. **Obsługa typu MIME w lightboxie wideo** (`src/components/video/useExpandableVideo.ts`, `src/components/video/VideoLightboxProvider.tsx`, `src/components/video/VideoLightbox.tsx`)
   - Rozszerzono `UseExpandableVideoOptions` oraz `VideoLightboxItem` o opcjonalne pole `type?: string` (domyślnie `video/webm`), umożliwiając odtwarzanie wideo `video/mp4` w globalnym lightboxie bez regresji dla pozostałych odtwarzaczy.
3. **Treści i dane bloku Environments & Click-to-PR** (`src/constants/vscodeWorkflow.tsx`)
   - Dodano stałe `VSCODE_ENV_EYEBROW`, `VSCODE_ENV_HEADING`, `VSCODE_ENV_LEAD` oraz listę `VSCODE_ENV_POINTS` z 4 kluczowymi punktami wartości i ikonami SVG.
   - Zaktualizowano `VSCODE_LEAD` i opis karty `multi-project-cockpit` o wzmiankę o zdalnych środowiskach podglądu z zachowaniem dotychczasowej struktury 6 kart.
4. **Komponent bloku `EnvironmentsClickToPr` i integracja w sekcji `#vscode`** (`src/components/vscode/EnvironmentsClickToPr.tsx`, `src/components/VsCodeWorkflow.tsx`)
   - Utworzono komponent `EnvironmentsClickToPr` z eksportami `VSCODE_ENV_VIDEO_SRC` i `VSCODE_ENV_POSTER_SRC`, integracją z `useExpandableVideo` (`type: 'video/mp4'`, `autoPlay={!prefersReducedMotion}`, przyciski Play/Pause i Expand, synchronizacja z lightboxem) oraz listą 4 punktów wartości z `StrokeIcon` i nagłówkiem `h3` (bez nagłówków `h4`–`h6` i bez stylów inline).
   - Podpięto `EnvironmentsClickToPr` w `src/components/VsCodeWorkflow.tsx` bezpośrednio po `DualSurfaceWalkthrough` i przed listą kart `.vscode-cards`.
5. **Responsywny arkusz stylów dla bloku Environments & Click-to-PR** (`src/styles/vscode-environments.css`, `src/components/vscode/EnvironmentsClickToPr.tsx`)
   - Utworzono dedykowany arkusz stylów oparty wyłącznie na tokenach Design Systemu (`--color-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--font-*`, `--text-*`, `--lh-*`, `--transition-*`), w pełni spójny z jasnym i ciemnym motywem strony bez surowych kolorów HEX/`rgb()`/`rgba()` i bez `overflow-x: hidden`/`clip`.
   - Zaimplementowano responsywną siatkę 2-kolumnową od `900px` (`minmax(0, 1.15fr) minmax(0, 1fr)`) przechodzącą w 1 kolumnę poniżej `900px`, obsługę `prefers-reduced-motion: reduce` oraz import arkusza w `EnvironmentsClickToPr.tsx`.
6. **Testy jednostkowe i integracyjne** (`tests/vscode-workflow.test.tsx`, `tests/video-lightbox.test.tsx`)
   - Rozszerzono `tests/vscode-workflow.test.tsx` o weryfikację bloku `EnvironmentsClickToPr`, jego pozycji między `DualSurfaceWalkthrough` a `.vscode-cards`, obecności zasobów MP4 i posteru, 4 punktów wartości z ikonami `StrokeIcon`, nagłówka `h3`, powiązania z `multi-project-cockpit` oraz kontraktu tokenowego i responsywnego `vscode-environments.css`.
   - Rozszerzono `tests/video-lightbox.test.tsx` o piąty odtwarzacz (`EnvironmentsClickToPr`) w tabeli `players` oraz asercję atrybutu `type` źródła w lightboxie (`video/mp4` dla nowego wideo i `video/webm` dla pozostałych czterech).
   - Zweryfikowano celowane testy `npx vitest run tests/vscode-workflow.test.tsx tests/video-lightbox.test.tsx` — wszystkie 32 testy (18 + 14) przeszły pomyślnie.
