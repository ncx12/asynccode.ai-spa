Wdrożyłem rozwiązanie dla zadania „Animowane tło z wyłaniających się kropek w sekcji #vscode”:

### Co zostało naprawione i dodane

1. **Parametryzacja silnika rozbłysków i preset `#vscode`** (`src/lib/telemetryDotSparkles.ts`)

   - Zdefiniowano i wyeksportowano interfejs `SparkleTuning` obejmujący wszystkie parametry strojenia rozbłysków wraz z polem `baseAlpha: number`, rozszerzono `SPARKLE_TUNING` o `baseAlpha: 0.25` (zachowując 100% wstecznej kompatybilności dla `#telemetry`) oraz dodano pole `tuning: SparkleTuning` do `SparkleState`.

   - Wyeksportowano preset `VSCODE_SPARKLE_TUNING` z zerową przezroczystością bazową (`baseAlpha: 0`) oraz wyższą intensywnością i częstotliwością rozbłysków (`areaPerGroup: 55_000`, `minGroups: 6`, `maxGroups: 56`, `restMin: 0.35`, `restMax: 1.4`, `minOriginGap: 4`).

   - Przekazano konfigurację `tuning` przez `createSparkleField`, `sparkleFadePx` i wewnętrzne helpery symulacji oraz dodano pomijanie rysowania punktów z wyliczoną przezroczystością `alpha <= 0` w `drawSparkleField`, dzięki czemu w `#vscode` nie pojawia się statyczna siatka bazowa, a przy `prefers-reduced-motion: reduce` canvas pozostaje całkowicie czysty.

2. **Rozszerzenie `TelemetryDotField` i osadzenie tła w sekcji `#vscode`** (`src/components/telemetry/TelemetryDotField.tsx`, `src/components/VsCodeWorkflow.tsx`, `src/styles/vscode-workflow.css`)

   - Rozszerzono komponent `TelemetryDotField` o opcjonalne propsy `tuning?: SparkleTuning` (domyślnie `SPARKLE_TUNING`) i `className?: string` (domyślnie `'telemetry-dot-field'`), zachowując pełną obsługę `IntersectionObserver`, `ResizeObserver`, `visibilitychange`, `prefers-reduced-motion` oraz motywów Dark/Light bez modyfikacji `src/components/ProductVisuals.tsx` i `src/styles/telemetry-dots.css`.

   - W `VsCodeWorkflow` dodano referencję `sectionRef` na `<section id="vscode">` i osadzono `<TelemetryDotField areaRef={sectionRef} tuning={VSCODE_SPARKLE_TUNING} className="vscode-dot-field" />` jako pierwszą, dekoracyjną warstwę (`aria-hidden="true"`) pod kontenerem z treścią.

   - W `src/styles/vscode-workflow.css` dodano kontekst izolacji na `.section-vscode` (`position: relative; isolation: isolate; overflow: hidden`) oraz styl warstwy `.vscode-dot-field` (`position: absolute; inset: 0; z-index: -1; pointer-events: none; display: block`) z pionowym maskowaniem krawędzi (`--vscode-dots-fade: clamp(96px, 18%, 240px)`).

3. **Testy jednostkowe, integracyjne i weryfikacja regresji** (`tests/telemetry-dot-sparkles.test.ts`, `tests/vscode-workflow.test.tsx`)

   - Rozszerzono `tests/telemetry-dot-sparkles.test.ts` o weryfikację presetu `VSCODE_SPARKLE_TUNING`: brak wywołań rysujących przy `animate = false`, rysowanie wyłącznie aktywnie rozbłyskujących kropek (`alpha > 0`) przy `animate = true`, większą liczbę równoległych grup i krótsze czasy `rest` względem `SPARKLE_TUNING` oraz zachowanie `tuning` przy zmianie rozmiaru i respawnie.

   - Rozszerzono `tests/vscode-workflow.test.tsx` o weryfikację obecności `<canvas class="vscode-dot-field" aria-hidden="true">` jako pierwszej warstwy `section#vscode` oraz kontraktu CSS dla `.section-vscode` i `.vscode-dot-field`.

   - Przeprowadzono pełną weryfikację projektu (`npm run typecheck`, `npm test` — 30/30 plików, 429/429 testów, `npm run build`) zakończoną bez błędów.
