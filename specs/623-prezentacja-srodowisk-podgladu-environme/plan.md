# Plan: Live Environments & Click-to-PR (`#vscode`)

## Analiza Code Graph
- `src/components/VsCodeWorkflow.tsx` (używany przez `src/App.tsx`) składa sekcję z `VsCodeCinemaShowcase`, `DualSurfaceWalkthrough`, kart i CTA. Dodajemy tam jeden import i jedną linię JSX, bez nowej logiki.
- `src/constants/vscodeWorkflow.tsx` (używany przez `VsCodeWorkflow` i `DualSurfaceWalkthrough`) trzyma treści i `VSCODE_CARDS`. Dodajemy stałe `VSCODE_ENV_*` i punkty wartości (typ `VscodeEnvPoint`). Plik ma około 300 linii, więc próg z filaru 8 nie jest przekroczony.
- `src/components/video/useExpandableVideo.ts` (5 konsumentów) i `VideoLightboxProvider.tsx` (3 konsumentów) są reużyte. Mała zmiana (blast radius): opcjonalne `type?: string` w `UseExpandableVideoOptions` i `VideoLightboxItem`, przekazywane do `VideoLightbox` (`<source type={item.type ?? 'video/webm'}>`). Domyślna wartość zachowuje zachowanie `Hero`, `AiAssistant`, `ProductVisuals` i `VsCodeCinemaShowcase`.
- Wzorzec do skopiowania: `src/components/vscode/VsCodeCinemaShowcase.tsx`. Bez rozdziału na abstrakcje: nowy komponent jest osobny, bo ma inne dane i brak rozdziałów (chapters). Nie ma z czego zrobić współdzielonego komponentu (Rule of Three).
- Pliki dużych rozmiarów: `src/styles/vscode-workflow.css` (~800 linii) jest na progu. Dla nowych styli tworzymy `src/styles/vscode-environments.css`, importowany w nowym komponencie. Nie dopisujemy do dużego pliku.

## Rozwiązanie
1. **Zasoby**: kopia MP4 do `public/assets/video/vscode-envs-demo.mp4`. Poster `vscode-envs-poster.png` z klatki około 2 s. Narzędzia: `ffmpeg`, jeśli jest dostępny. Jeśli nie, `npx playwright` (headless Chromium: załadować wideo, ustawić `currentTime`, zrobić zrzut elementu). Jeśli oba zawiodą, Developer zgłasza blokadę zamiast dodawać pusty plik.
2. **Dane** (`src/constants/vscodeWorkflow.tsx`): `VSCODE_ENV_EYEBROW`, `VSCODE_ENV_HEADING`, `VSCODE_ENV_LEAD`, `VSCODE_ENV_POINTS` (4 pozycje: `id`, `number`, `title`, `description`, ikona SVG w `StrokeIcon`), plus lekkie zmiany `VSCODE_LEAD` i opisu karty `multi-project-cockpit` (FR-007).
3. **Komponent** `src/components/vscode/EnvironmentsClickToPr.tsx`: `figure`/`section` z oknem wideo (klasy `how-window` i `video-expandable-media`, jak w cinema), przyciski Expand (`video-expand-trigger`) i Play/Pause (`hero-product-playback-btn`), obok lub pod wideo `ul` z 4 punktami i `h3`. Eksportuje `VSCODE_ENV_VIDEO_SRC` i `VSCODE_ENV_POSTER_SRC`. Wideo: `width`/`height` zgodne z faktycznym rozmiarem pliku (Developer odczytuje je przy tworzeniu posteru). Źródło ma `type="video/mp4"`.
4. **Styl** `src/styles/vscode-environments.css`: tokeny CSS (`--color-*`, `--space-*`, `--radius-*`), siatka 2 kolumny od 900 px, jedna kolumna niżej. Bez kolorów na sztywno, bez inline styles.
5. **Testy**: `tests/vscode-workflow.test.tsx` (blok, 4 punkty, `h3`, brak inline styles, zasoby istnieją, 6 kart bez zmian) i `tests/video-lightbox.test.tsx` (nowy odtwarzacz w tabeli `players`, a w lightboxie `source[type="video/mp4"]` dla tego wideo i `video/webm` dla pozostałych).

## Ryzyka
- Brak `ffmpeg` do posteru: patrz punkt 1.
- Lightbox na sztywno z `video/webm`: rozwiązane opcjonalnym `type`.
- Test `video-lightbox` zlicza odtwarzacze: dopisujemy piąty do tabeli.

## Role Complexity
- Architect: 3/10 — mały, lokalny dodatek, reużycie istniejącego hooka i lightboxa.
- Designer: 4/10 — nowy blok z układem responsywnym, w obu motywach.
- Reviewer: 3/10 — niskie ryzyko regresji, poza wspólnym `type` w lightboxie.
- Developer: 4/10 — komponent, CSS, zasoby wideo, testy.
