# Spec: Live Environments & Click-to-PR w sekcji `#vscode`

## Cel
Dodać do sekcji `#vscode` blok „Live Environments & Click-to-PR in VS Code” z wideo demo (`asyncode-vscode-envs-demo.mp4`) i 4 punktami wartości. Blok łączy się z Multi-Project Cockpit i nie powiela jego treści. Cała treść jest po angielsku, spójna ze stroną.

## Wymagania funkcjonalne
- **FR-001** Nowy blok renderuje się w `#vscode` między `DualSurfaceWalkthrough` a listą `.vscode-cards`. Ma eyebrow, nagłówek `h3` „Live Environments & Click-to-PR in VS Code” i krótki lead.
- **FR-002** Blok ma 4 punkty wartości, w tej kolejności:
  1. 100% remote multi-project workflow: tworzenie, edycja i uruchamianie środowisk podglądu dla wszystkich projektów z VS Code, bez lokalnego klonowania.
  2. One-click start & live logs: start podglądu dowolnego brancha jednym kliknięciem, logi budowania i startu w VS Code Output Channel.
  3. Built-in Simple Browser z automatyczną autoryzacją overlayu: podgląd obok edytora bez dodatkowego logowania.
  4. Click-to-PR z żywego UI: wskazanie elementu, podyktowanie lub wpisanie zmiany. Selektor DOM, route i viewport dołączają się automatycznie. Potem implementacja, testy, wizualny audyt Playwright i gotowy PR.
- **FR-003** Wideo jest `<video>` z `muted`, `loop`, `playsInline`, `preload="metadata"`, posterem i `autoPlay={!prefersReducedMotion}`. Ma przyciski Play/Pause i Expand oraz użycie `useExpandableVideo`.
- **FR-004** Kliknięcie wideo lub przycisku Expand otwiera istniejący in-page lightbox z synchronizacją `currentTime` i stanu odtwarzania.
- **FR-005** Lightbox i `<video>` bloku deklarują poprawny MIME `video/mp4`. Dziś `VideoLightbox` na stałe używa `video/webm`. Dodajemy opcjonalne pole `type` z domyślną wartością `video/webm`, więc pozostałe 4 odtwarzacze działają bez zmian.
- **FR-006** Zasoby: `public/assets/video/vscode-envs-demo.mp4` (kopia z `.sfaas-attachments/`) i `public/assets/video/vscode-envs-poster.png` (klatka posterowa). `.sfaas-attachments/` nie jest commitowany.
- **FR-007** Powiązanie z Multi-Project Cockpit: lead sekcji (`VSCODE_LEAD`) wspomina środowiska podglądu. Opis karty `multi-project-cockpit` dostaje jedno zdanie o zdalnych środowiskach. Eyebrow nagłówka, `VSCODE_HEADING`, liczba kart (6), ich kolejność, eyebrow-e, tytuły i chipy zostają bez zmian. Frazy leadu sprawdzane w testach zostają: `git stash`, `file-collision`, `multiple cloud and local projects`, `Code Wiki`.
- **FR-008** Układ jest responsywny (desktop: wideo plus 4 punkty obok siebie lub pod sobą, mobile: jedna kolumna), bez inline styles, bez `h4`–`h6`, z tokenami CSS obu motywów (jasny i ciemny) i regułą `prefers-reduced-motion`.

## Kryteria akceptacji
- `#vscode` pokazuje blok, działające wideo i 4 punkty.
- Expand albo klik w wideo otwiera lightbox z tym samym źródłem i czasem.
- `npm run typecheck`, `npm test` i `npm run build` przechodzą.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- Wygląd bloku w jasnym i ciemnym motywie, na desktopie i mobile (~375 px).
- Płynność wideo i jakość posteru.

## Poza zakresem
Brak zmian backendu i nawigacji. Nie przerabiamy `VsCodeCinemaShowcase` ani `DualSurfaceWalkthrough`.
