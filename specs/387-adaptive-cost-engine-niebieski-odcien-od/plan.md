# Plan (Lite): niebieski odcień odblasków Adaptive Cost Engine

## Reuse-first
- Wykorzystujemy istniejące tokeny `--color-accent-brand` / `--color-accent-brand-soft` (`src/styles/tokens.css`) i natywne CSS `color-mix()`
  (już używane w `src/styles/sections.css`). Bez nowych plików, zależności i zmian w TSX.
- Rozmiary: `tokens.css` 205 linii, `sections-flow.css` 682 linie, test 848 linii. Zmiana po kilka linii, więc filar 8 nie ma zastosowania.

## Zmiany

### 1. `src/styles/tokens.css`
| Selektor | Before | After |
|---|---|---|
| `:root` (L31) | `--cost-glare-tint: rgba(255, 255, 255, 0.16);` | `--cost-glare-tint: color-mix(in srgb, var(--color-accent-brand) 18%, transparent);` |
| `:root[data-theme='light']` (L169) | `--cost-glare-tint: rgba(148, 163, 184, 0.22);` | `--cost-glare-tint: color-mix(in srgb, var(--color-accent-brand) 14%, transparent);` |

`--cost-glare-dot` i `--cost-glare-opacity` bez zmian. `var(--color-accent-brand)` rozwiązuje się per motyw, bo token marki jest nadpisany w tym samym selektorze.
Dodać 1-linijkowy komentarz przy tokenie (tint = brand, alfa dobrana do dawnej siły efektu).

### 2. `src/styles/sections-flow.css` — `.section-cost-engine .cost-backdrop-motion` (L197–199)
Before:
```css
radial-gradient(var(--cost-glare-ellipse-a), var(--cost-glare-tint), transparent 70%),
radial-gradient(var(--cost-glare-ellipse-b), var(--cost-glare-tint), var(--color-accent-brand-soft) 26%, transparent 70%);
```
After (obie plamy symetryczne):
```css
radial-gradient(var(--cost-glare-ellipse-a), var(--cost-glare-tint), var(--color-accent-brand-soft) 26%, transparent 70%),
radial-gradient(var(--cost-glare-ellipse-b), var(--cost-glare-tint), var(--color-accent-brand-soft) 26%, transparent 70%);
```
Reszta reguły (pozycje, maski kropek, parallax, media `< 768px`, `forced-colors`) zostaje nietknięta.

### 3. `tests/multi-llm-cost-control.test.tsx` — `describe('AdaptiveCostEngine CSS contract')` (L721–732)
- Zaktualizować `it.each` tintów na nowe wartości `color-mix(...)` (dot/opacity bez zmian).
- Dodać asercję, że `--cost-glare-tint` w obu motywach zawiera `var(--color-accent-brand)` i nie zawiera `rgba(255, 255, 255` ani `rgba(148, 163, 184`.
- Dodać test: reguła `.section-cost-engine .cost-backdrop-motion` (poza media) ma dokładnie 2 `radial-gradient(` i każdy zawiera
  `var(--cost-glare-tint), var(--color-accent-brand-soft) 26%, transparent 70%`.

## Blast radius
- `--cost-glare-tint` jest używany tylko w `sections-flow.css` (sekcja cost-control), więc inne sekcje (QualityGate glare używa `--glare-dot`) nie są dotknięte.
- Hub `src/lib/parallax.ts` i `useScrollParallax` bez zmian. Regresja: `npm test` (cały pakiet vitest), `npm run typecheck` / `npm run build`.
