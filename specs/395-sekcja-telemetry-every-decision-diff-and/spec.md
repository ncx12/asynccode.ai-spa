# Spec (lite): Telemetry — tło z kropek jak w hero, gradient góra/dół, migotanie grupek

## Problem
Sekcja `#telemetry` (`src/components/ProductVisuals.tsx`, `.section-visuals`) ma płaskie tło `--color-bg-soft`. Ma dostać tło z siatki kropek spójne z hero (`LoginDotField` + `src/lib/loginDotSimulation.ts`), wygaszone gradientem u góry i u dołu, z subtelnym, losowym rozbłyskiwaniem małych grupek kropek.

## Wymagania
- FR-001: Canvas `aria-hidden` na całą szerokość i wysokość sekcji, pod treścią (`.container`). Ten sam algorytm siatki co w hero (`BASE_SPACING = 28`, limit `MAX_DOTS`), ten sam bazowy promień (1.3) i paleta `dotColor()` z hero. Kolory canvasa hero nie zależą od motywu, więc w dark i light kropki wyglądają tak samo jak w hero.
- FR-002: Maska CSS `mask-image: linear-gradient(180deg, transparent, #000 X, #000 calc(100% - X), transparent)` na canvasie. Kropki płynnie przechodzą w tło sekcji, bez twardej krawędzi przy sąsiednich sekcjach.
- FR-003: Rozbłyski grupek. Jednocześnie aktywne są 3–5 grupek, a każdą tworzy losowa kropka i jej sąsiedzi w promieniu ok. 1,5 × spacing (zwykle 3–9 kropek). Jasność rośnie i płynnie wygasa (obwiednia sin, ok. 2,5–4 s). Po wygaśnięciu grupka odradza się w nowym, losowym miejscu. Szczyt: alpha ≤ 0.52 i promień ≤ 2.05, czyli limity hero, a kolor przesuwa się w stronę akcentu `dotColor(highlight)`.
- FR-004: Brak reakcji na kursor: bez nasłuchu pointer, bez wybrzuszenia, fali i paralaksy.
- FR-005: Przy `prefers-reduced-motion: reduce` jest jedna statyczna klatka bez rozbłysków i bez pętli rAF. Zmiana preferencji w locie zatrzymuje albo wznawia animację.
- FR-006: Pętla rAF działa tylko wtedy, gdy sekcja przecina viewport (IntersectionObserver) i `!document.hidden`. Bez IntersectionObservera rysowana jest tylko klatka statyczna.
- FR-007: `pointer-events: none`, brak poziomego overflow (canvas `position:absolute; inset:0`, sekcja `position:relative; isolation:isolate; overflow:hidden`).

## Inwarianty / przypadki brzegowe
- Treść, kolejność i semantyka sekcji pozostają bez zmian, a istniejące asercje `tests/sales-sections.test.tsx` przechodzą.
- Wynik `drawLoginDots` w hero nie zmienia się, a próbki przypięte w `tests/login-dot-simulation.test.ts` są nadal zgodne.
- Brak kontekstu 2D (jsdom) daje cichy no-op bez wyjątków.
- Zerowy rozmiar sekcji oznacza brak kropek i brak błędów. Resize przebudowuje siatkę (ResizeObserver).
- DPR jest ograniczony do zakresu 1–2, jak w hero.
- Wynik losowania zależy od wstrzykiwanego `random`, więc testy są deterministyczne.

## Scenariusze QA (automatyczne)
1. Render `ProductVisuals` → w `section#telemetry` jest `canvas.telemetry-dot-field[aria-hidden="true"]` jako pierwsze dziecko, przed `.container`.
2. Symulacja 800×600 ma tyle samo kropek i te same współrzędne co `createLoginDotSimulation(800,600).dots`.
3. Po krokach czasu część kropek ma alpha i promień powyżej bazy, a grupka składa się z sąsiadów (odległość ≤ 1,5 × spacing). Po pełnym cyklu grupka znika i pojawia się w innym miejscu.
4. Reduced motion → `requestAnimationFrame` nie jest wołany, a canvas dostaje jedno `draw`.
5. IO zgłasza `isIntersecting=false` lub `document.hidden=true` → `cancelAnimationFrame`, brak kolejnych klatek. Powrót do viewportu wznawia pętlę.
6. CSS: `.telemetry-dot-field` ma `pointer-events: none` i `mask-image` z gradientem.

## Ręczne QA (dla człowieka / visual_ui_review — nie dla Developera)
- Dark i light: siatka wygląda jak w hero, a górna i dolna krawędź są miękkie.
- Rozbłyski są subtelne i nie konkurują ze screenshotem ani kartami.
- Mobile 375 px: brak poziomego scrolla.
