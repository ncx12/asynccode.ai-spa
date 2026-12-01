# Plan 289: Odwrócenie kierunku paralaksy (USP audit grid)

## Analiza (Code Graph + pliki)
- Źródło wartości: `src/hooks/useScrollParallax.ts` → `computeScrollParallaxOffset` zwraca `(2*progress-1)*max` (rośnie przy scrollu w dół). Hook jest współdzielony (`TheShift`, `HowItWorks`, `USP`) — NIE modyfikujemy go.
- Konsument: `src/styles/sections.css` ~ l.1545–1558, reguła `.section-audit .audit-grid-backdrop` z `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0)`.
- Drabinka: (1) wymagane FR-001; (2) reuse — istniejący mechanizm CSS var; (3–4) brak nowych zależności; (5) najmniejsza zmiana: odwrócenie znaku w CSS tylko dla tej reguły.

## Decyzja
- Zmiana wyłącznie w regule `.section-audit .audit-grid-backdrop`:
  `transform: translate3d(0, calc(var(--scroll-parallax-y, 0px) * -1), 0);`
- Hook, stałe w `src/lib/parallax.ts` i reguły `.how-layout`/`TheShift` pozostają bez zmian (brak efektu ubocznego w Hub Files o wysokim `importedByCount`).

## Blast radius
- Konsumenci hooka (`TheShift`, `HowItWorks`) — bez zmian kodu; objęte testami regresyjnymi istniejącymi w `tests/scroll-parallax.test.tsx` i `tests/how-it-works.test.tsx`.
- Testy z asercją dokładnego stringa transform dla `.audit-grid-backdrop`: `tests/audit-pipeline.test.tsx` (~l.691) i `tests/scroll-parallax.test.tsx` (~l.1054) — do aktualizacji.

## Weryfikacja
- `vitest` dla powyższych plików; `typecheck` (`tsc`) bez zmian typów.
- Ręczna weryfikacja wizualna — wyłącznie checklista w `spec.md`.
