# Plan techniczny: Animowane tło kropek w sekcji #vscode

## Strategia Reuse-First (Code Graph)
Zamiast duplikować silnik lub komponent, rozszerzamy istniejące moduły z Code Graphu z zachowaniem 100% wstecznej kompatybilności dla `#telemetry`:
- `src/lib/telemetryDotSparkles.ts` (używany przez 1 moduł: `TelemetryDotField.tsx`) — parametryzacja strojenia (`SparkleTuning`) + preset `VSCODE_SPARKLE_TUNING`.
- `src/components/telemetry/TelemetryDotField.tsx` (133 linie, używany przez 1 moduł: `ProductVisuals.tsx`) — opcjonalne propsy `tuning` i `className`.
- `src/components/VsCodeWorkflow.tsx` (69 linii) + `src/styles/vscode-workflow.css` (451 linii) — osadzenie tła i stylów izolacji/maskowania.

## Kontrakt zmian (Before -> After)
1. **`src/lib/telemetryDotSparkles.ts`**
   - *Before*: `SPARKLE_TUNING` i `BASE_ALPHA = 0.25` na sztywno w helperach; `SparkleState` bez pola `tuning`; `drawSparkleField` zawsze wywołuje `arc`+`fill` dla każdej kropki.
   - *After*: Eksport `interface SparkleTuning` (wszystkie pola `SPARKLE_TUNING` + `baseAlpha: number`), dodanie `baseAlpha: 0.25` do `SPARKLE_TUNING`, eksport `VSCODE_SPARKLE_TUNING: SparkleTuning` (`baseAlpha: 0`, `areaPerGroup: 55_000`, `minGroups: 6`, `maxGroups: 56`, `restMin: 0.35`, `restMax: 1.4`, `minOriginGap: 4`). `SparkleState` przechowuje `tuning: SparkleTuning`. `createSparkleField(width, height, random = Math.random, tuning = SPARKLE_TUNING)` i `sparkleFadePx(height, tuning = SPARKLE_TUNING)` przyjmują opcjonalne `tuning`. `drawSparkleField` używa `state.tuning` i pomija rysowanie kropki, gdy `alpha <= 0`.
2. **`src/components/telemetry/TelemetryDotField.tsx`**
   - *Before*: `TelemetryDotField({ areaRef })` używa wyłącznie domyślnego `SPARKLE_TUNING` i klasy `telemetry-dot-field`.
   - *After*: `TelemetryDotField({ areaRef, tuning = SPARKLE_TUNING, className = 'telemetry-dot-field' })` przekazuje `tuning` do `createSparkleField(0, 0, Math.random, tuning)` (z `tuning` w tablicy zależności `useEffect`) i ustawia `className` na `<canvas>`.
3. **`src/components/VsCodeWorkflow.tsx` + `src/styles/vscode-workflow.css`**
   - *Before*: `<section id={VSCODE_SECTION_ID}>` bez `ref` i bez warstwy canvas; `.section-vscode` ma wyłącznie `background-color: var(--color-bg)`.
   - *After*: `VsCodeWorkflow` tworzy `sectionRef = useRef<HTMLElement>(null)`, podpina go do `<section>` i renderuje `<TelemetryDotField areaRef={sectionRef} tuning={VSCODE_SPARKLE_TUNING} className="vscode-dot-field" />` przed `<div className="container">`. W `vscode-workflow.css`: `.section-vscode` zyskuje `position: relative; isolation: isolate; overflow: hidden;`, a `.vscode-dot-field` definiuje warstwę tła (`position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; display: block;`) z pionową maską `--vscode-dots-fade: clamp(96px, 18%, 240px)`.

## Blast Radius i weryfikacja regresji
- **Promień rażenia**: `ProductVisuals.tsx` (jedyny dotychczasowy konsument `TelemetryDotField`) nie wymaga zmian — domyślne wartości propsów zachowują identyczne działanie `#telemetry`. `src/styles/telemetry-dots.css` pozostaje nietknięty.
- **Testy i bramki**: rozbudowa `tests/telemetry-dot-sparkles.test.ts` i `tests/vscode-workflow.test.tsx`, następnie pełny pakiet testów (`npm test` / `vitest`), `typecheck` i `build`.
