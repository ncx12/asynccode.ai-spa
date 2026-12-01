# Plan (delta) #273

## Hero: płynne wejście (bez zmiany amplitud)
- `src/lib/parallax.ts`: nowe `PARALLAX_ENGAGE_RAMP_MS = 600` i `parallaxEngageGain(elapsedMs)` (smoothstep 0..1; niefinitywne lub <=0 daje 0).
- `src/components/HeroDotField.tsx`, `tick`: licznik `engageMs`. Gdy jest wejście (udany `updateFromCursor` lub `hasOrientation`):
  `engageMs += dtMs`, `alpha = parallaxSmoothingAlpha(dtMs) * parallaxEngageGain(engageMs)`. Bez wejścia: `engageMs = 0`, pełne `alpha` (powrót jak dziś).
  Zerować `engageMs` wszędzie, gdzie zerowane są `smoothParaX/Y`.
- `src/hooks/useHeroTilt.ts`, `createHeroTiltController`: prywatna baza `gamma/beta`. `updateFromOrientation` po walidacji
  (finite, brak pointera i cooldownu) zapamiętuje pierwszy odczyt i przekazuje do `computeHeroOrientationTilt` delty zawinięte do ±180°.
  `reset()` czyści bazę; `releasePointer` i `suppressOnMobileScroll` ją zachowują. `computeHeroOrientationTilt` i `useHeroTilt` bez zmian.

## Sekcje 2/3: scroll zamiast pointera
- Nowy `src/hooks/useScrollParallax.ts`: `useScrollParallax(sectionRef, targetRef, maxOffsetPx)`.
  - Czysta funkcja `computeScrollParallaxOffset(top, height, viewportHeight, max)`:
    `p = clamp((vh - top) / (vh + height), 0, 1)`, wynik `(2p - 1) * max`; błędne dane dają `null`.
  - `IntersectionObserver` na sekcji; pasywne `window` `scroll`/`resize` tylko gdy widoczna; maks. 1 rAF na klatkę.
  - W rAF jeden `getBoundingClientRect()` sekcji, potem zapis `--scroll-parallax-y` na target (pomijany, gdy wartość bez zmian). Bez React state.
  - Bez dodatkowego lerpu (brak opóźnienia i dryfu po scrollu). Przy wyjściu z viewportu jedna końcowa aktualizacja.
  - Reduced motion (z nasłuchem `change`) i cleanup: odpięcie, `cancelAnimationFrame`, usunięcie zmiennej.
- `src/lib/parallax.ts`: `SHIFT_GLOW_SCROLL_PARALLAX_PX = 32`, `AUDIT_GRID_SCROLL_PARALLAX_PX = 16`.
  Usunąć `PARALLAX_MAX_OFFSET_PX` i `AUDIT_GRID_PARALLAX_MAX_OFFSET_PX`; poprawić komentarz kalibracji.
- `src/components/TheShift.tsx` (target `.shift-grid`) i `src/components/USP.tsx` (target `.audit-grid-backdrop`): nowy hook.
- Usunąć `src/hooks/usePointerParallax.ts`: jest czysto pointer/tilt i traci obu konsumentów, więc nie reużywamy go.
- `src/styles/sections.css`:
  - kratka: `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0);`
  - plama (w `no-preference`): `translate: 0 var(--scroll-parallax-y, 0px);`

## Regresja
- `TOUCH_MOUSE_GUARD_MS`, `PARALLAX_SMOOTH_MS`, `normalizePointerAxis`, `parallaxSmoothingAlpha` zostają (używa ich hero).
- `tests/shift-parallax.test.tsx` zastąpić przez `tests/scroll-parallax.test.tsx`; zaktualizować `tests/audit-pipeline.test.tsx`, `tests/parallax.test.ts`.
- Testy hero zakładające absolutny tilt lub natychmiastowy start dostosować (kalibracja + dłuższa konwergencja), bez luzowania limitów amplitudy.
