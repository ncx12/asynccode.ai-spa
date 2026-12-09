# Spec: Animowane tło z wyłaniających się kropek w sekcji #vscode

- **Branch**: `479-animowane-tlo-z-wylaniajacych-sie-kropek`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem i cel
Sekcja `#vscode` (`src/components/VsCodeWorkflow.tsx`) ma obecnie jednolite statyczne tło (`--color-bg`). Celem jest dodanie animowanego tła canvas z wyłaniającymi się grupami kropek, współdzielącego silnik i mechanizmy wydajnościowo-dostępnościowe z `#telemetry`, ale bez widocznej bazowej siatki kropek (`baseAlpha = 0`) oraz z wyraźnie wyższą częstotliwością i zagęszczeniem rozbłysków.

## Wymagania funkcjonalne i niezmienniki (Business Invariants)
- **FR-001 (Brak statycznej siatki bazowej)**: W `#vscode` bazowa przezroczystość kropek wynosi `0` (`baseAlpha: 0`). Kropki są rysowane wyłącznie podczas aktywnego rozbłysku (płynne wyłonienie `rise`, przytrzymanie `hold`, zanik `fall`). Gdy `alpha <= 0`, punkt nie jest rysowany na canvasie.
- **FR-002 (Wyższa intensywność rozbłysków)**: Preset `#vscode` (`VSCODE_SPARKLE_TUNING`) generuje istotnie częstsze i gęstsze rozbłyski niż `#telemetry` (`SPARKLE_TUNING`):
  - krótsza przerwa między cyklami: `restMin: 0.35`, `restMax: 1.4` (vs `1.2`–`4.0` w `#telemetry`),
  - większa gęstość i limit równoległych grup: `areaPerGroup: 55_000` (vs `120_000`), `minGroups: 6` (vs `3`), `maxGroups: 56` (vs `28`), `minOriginGap: 4` (vs `6`, przy zachowaniu braku nakładania źródeł: `4 > 2 * memberRadiusFactor = 3`).
- **FR-003 (Warstwa i maskowanie CSS)**: `.section-vscode` ustanawia kontekst izolacji (`position: relative; isolation: isolate; overflow: hidden`). Canvas tła (`.vscode-dot-field`) leży pod treścią (`position: absolute; inset: 0; z-index: -1; pointer-events: none; display: block`) i posiada pionową maskę zanikania na górnej i dolnej krawędzi (`--vscode-dots-fade: clamp(96px, 18%, 240px)`), zsynchronizowaną z `sparkleFadePx`.
- **FR-004 (Wydajność, dostępność i motywy)**: Tło w `#vscode` pauzuje poza viewportem (`IntersectionObserver`) i przy ukrytej karcie (`visibilitychange`), reaguje na zmianę rozmiaru (`ResizeObserver` / `resize`), obsługuje motywy Dark/Light (przez `dotColor`) oraz przy `prefers-reduced-motion: reduce` nie uruchamia pętli `requestAnimationFrame` i pozostawia czyste tło (canvas wyczyszczony, 0 wyrysowanych kropek).
- **FR-005 (Brak regresji w `#telemetry`)**: Sekcja `#telemetry` (`ProductVisuals` / `TelemetryDotField` z domyślnym `SPARKLE_TUNING`) zachowuje niezmieniony wygląd, parametry i zachowanie.

## Przypadki brzegowe (Edge Cases)
- Brak wsparcia `IntersectionObserver` lub zerowe wymiary kontenera (`0×0`): brak wyjątków, brak rysowania i brak pętli animacji.
- Dynamiczne przełączenie `prefers-reduced-motion` w trakcie działania: natychmiastowe zatrzymanie pętli i wyczyszczenie canvasu (w `#vscode` brak statycznych kropek).
- Przełączenie motywu Dark/Light: kolejne klatki automatycznie pobierają kolor z `dotColor` bez resetowania stanu rozbłysków.

## Scenariusze QA (weryfikacja automatyczna i checklista wizualna)
1. **Automatyczne (CLI)**:
   - Testy `tests/telemetry-dot-sparkles.test.ts`: domyślny `SPARKLE_TUNING` rysuje statyczną siatkę (`alpha = 0.25`); `VSCODE_SPARKLE_TUNING` przy `animate=false` nie wywołuje `fill()` (czyste tło), przy `animate=true` rysuje wyłącznie aktywne kropki z `alpha > 0`, tworzy więcej grup niż `#telemetry` dla tego samego obszaru i ma krótszy `rest`.
   - Testy `tests/vscode-workflow.test.tsx`: `VsCodeWorkflow` renderuje `<canvas class="vscode-dot-field" aria-hidden="true">`, CSS zawiera reguły warstwy/maski dla `.section-vscode` i `.vscode-dot-field`, a taby/karty/CTA zachowują pełną interaktywność.
2. **Checklista wizualna (dla etapu `visual_ui_review` / człowieka — nie jako zadanie Developera)**:
   - W `#vscode` nie widać statycznej siatki; pojawiają się wyłącznie wyłaniające się i gasnące grupy kropek, wyraźnie częściej i gęściej niż w `#telemetry`.
   - Górna i dolna krawędź sekcji płynnie zanika; tekst, zakładki, karty i CTA są czytelne i klikalne w Dark i Light mode.
   - Przy `prefers-reduced-motion: reduce` tło `#vscode` jest całkowicie czyste, a `#telemetry` wyświetla dotychczasową statyczną siatkę.
