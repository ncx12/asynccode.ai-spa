# Plan (delta): 398 — stopniowe rozbłyski grup kropek w #telemetry

## Pliki
- `src/lib/telemetryDotSparkles.ts` (~185 linii, 1 konsument) — jedyna zmiana produkcyjna.
- `tests/telemetry-dot-sparkles.test.ts` — aktualizacja limitów + nowe testy stagger/rozkładu.
- Bez zmian: `src/components/telemetry/TelemetryDotField.tsx` (API `createSparkleField/resizeSparkleField/
  stepSparkles/drawSparkleField` zachowane), `src/styles/telemetry-dots.css`, `src/lib/loginDotSimulation.ts`.

## Reuse
`createGrid` + `dotColor` z `loginDotSimulation`; istniejące `computeSpacingFromDots`, `findMembers`, pętla
step/draw i bramkowanie w komponencie. Brak nowych zależności i nowych plików.

## Before -> After
| Element | Before | After |
|---|---|---|
| Strojenie | luźne stałe `SPARKLE_COUNT=4`, cap 0.52/1.8 | `export const SPARKLE_TUNING` (readonly): `areaPerGroup`, `minGroups`, `maxGroups`, `minMembers=3`, `maxMembers=9`, `memberRadiusFactor=1.5`, `stepDelay` (s / spacing, ~0.12), `delayJitter`, `rise`, `hold`, `fall`, `restMin/Max`, `peakAlpha≈0.8`, `peakRadius≈2.3`, `peakHighlight≈0.5`, `edgeFloor≈0.6`, `safeBandTop/Bottom≈0.16/0.84`, `minOriginGap` (× spacing) |
| `Sparkle` | `{origin,duration,age,members}` | + `delays: number[]` (równoległe do `members`), `peaks: number[]` (1 → `edgeFloor` z odległością), `rest` |
| Liczba grup | stała 4 | `clamp(round(w*h/areaPerGroup), minGroups, maxGroups)`, ≥1 gdy są kropki |
| Wybór origin | `rnd()*dots.length` | nowy `pickOrigin(state, rnd, exclude)`: kropki z pasa `safeBand` (fallback: wszystkie), do N prób z odrzuceniem jeśli dystans do aktywnych originów < `minOriginGap*spacing` |
| Członkowie | wszystkie w promieniu (do 13) | posortowani wg odległości, losowy rozmiar 3–9 najbliższych (`findMembers` zwraca posortowane) |
| Obwiednia | `sin(π·age/duration)` wspólna | per kropka: `t = age - delay`; smoothstep wznoszenie `rise`, `hold`, smoothstep opadanie `fall`; `duration = maxDelay + rise + hold + fall` + `rest` (cisza) |
| Start/desync | `age = duration*i/4*0.6` | `age = -rnd()*(duration+rest)` (ujemny = oczekiwanie), respawn po `duration+rest` z nowym `rest` |
| Rysowanie | `r=1.3+0.5h`, `a=min(.52,.25+.22h)`, `dotColor(.6h)` | `r=1.3+(peakRadius-1.3)h`, `a=.25+(peakAlpha-.25)h`, `dotColor(peakHighlight·h, a)`; `h=0` ⇒ identycznie jak dziś |

`drawSparkleField(ctx, state, false)` nie liczy wag (bez zmian zachowania). Złożoność O(grupy × 9) na klatkę.

## Ryzyka / regresja
- Test „caps” w `tests/telemetry-dot-sparkles.test.ts` porównuje z 0.52 — przepiąć na `SPARKLE_TUNING`.
- `tests/telemetry-dot-field.test.tsx` i `tests/login-dot-simulation*.test.ts` muszą przejść bez zmian.
- Kontrast w light mode zależy od `peakHighlight` — wartość finalna do strojenia przez Designera.
