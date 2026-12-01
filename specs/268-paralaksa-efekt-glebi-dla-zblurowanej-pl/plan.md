# Plan implementacji: Paralaksa plamy światła w `#shift`

- **Branch**: `268-paralaksa-efekt-glebi-dla-zblurowanej-pl`
- **Specyfikacja**: `spec.md`
- **Stack**: React 18, TypeScript, Vite, Vitest + jsdom, czysty CSS. Bez nowych zależności.

## 1. Stan obecny

| Moduł | Rola | Decyzja |
|---|---|---|
| `src/components/HeroDotField.tsx` | Paralaksa kropek: normalizacja wskaźnika, ±4,5 px, wygładzanie 180 ms, strażnik dotyku 800 ms (inline) | Przenieść wspólne elementy do `lib` |
| `src/hooks/useHeroTilt.ts` | Rotacja mockupu ±3°, tylko desktop | Reużyć normalizację i stałą; zachować API |
| `src/lib/heroDotSimulation.ts` | `PARALLAX_PX_PER_DEG = 1.5` | Importować, bez zmian |
| `src/lib/heroPointerFollower.ts` | Sprężyna i steering fali | Nie używać (inny cel niż paralaksa tła) |
| `.section-shift .shift-grid::before` | Plama z animacją `transform` | Dodać tylko `translate` w osobnej regule |

## 2. Architektura

```
src/lib/parallax.ts                (czysta matematyka i stałe)
  ├── src/components/HeroDotField.tsx
  ├── src/hooks/useHeroTilt.ts
  └── src/hooks/usePointerParallax.ts ──> src/components/TheShift.tsx
                                              └── CSS: translate na .shift-grid::before
```

### 2.1 `src/lib/parallax.ts`

- `HERO_TILT_MAX_DEG = 3` (przeniesiona definicja; `useHeroTilt.ts` ją re-eksportuje, więc istniejące importy działają).
- `PARALLAX_MAX_OFFSET_PX = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG`.
- `PARALLAX_SMOOTH_MS = 180`, `TOUCH_MOUSE_GUARD_MS = 800`.
- `normalizePointerAxis(client, start, size): number`: `clamp(((client - start) / size) * 2 - 1, -1, 1)`; dla `size <= 0` zwraca 0.
- `parallaxSmoothingAlpha(dtMs): number`: `dtMs > 0 ? 1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS) : 1` (dokładnie obecna semantyka `HeroDotField`).

Funkcje zwracają liczby (pętla `HeroDotField` pozostaje bezalokacyjna). Mnożenie w `HeroDotField` zachowuje kolejność `nx * HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG`. Eksport `PARALLAX_PX_PER_DEG` z `HeroDotField.tsx` pozostaje.

### 2.2 `src/hooks/usePointerParallax.ts`

`usePointerParallax(areaRef: RefObject<HTMLElement>, targetRef: RefObject<HTMLElement>): void`

**Bramkowanie**
- Wyjście bez efektu, gdy brak refów, `matchMedia` lub `IntersectionObserver`.
- `(prefers-reduced-motion: no-preference)` z listenerem `change`.
- `IntersectionObserver` na obszarze: listenery tylko, gdy sekcja jest widoczna; wyjście z viewportu = detach, anulowanie rAF, usunięcie właściwości, reset stanu i kalibracji.
- `visibilitychange`: ukryta karta anuluje rAF; powrót wznawia, jeśli cel nie został osiągnięty.

**Wejścia** (ustawiają tylko cel i planują klatkę)
- `mousemove` / `mouseleave` na obszarze; mysz ignorowana przez 800 ms po dotyku (`event.timeStamp`).
- `touchstart` / `touchmove` / `touchend` / `touchcancel` na obszarze, `passive: true`, pierwszy dotyk.
- `deviceorientation` na `window`, tylko gdy `(pointer: coarse)` pasuje. Bez `requestPermission`.

**Mapowanie tilt**
- Odrzucić `beta`/`gamma` równe `null` lub niefinitywne.
- Pierwszy odczyt = punkt bazowy; delty zawijane do [-180, 180].
- Kąt z `window.screen.orientation?.angle ?? 0`: `0 → (x=Δγ, y=Δβ)`, `90 → (Δβ, -Δγ)`, `180 → (-Δγ, -Δβ)`, `270 → (-Δβ, Δγ)`. Zmiana kąta = nowa kalibracja.
- `n = clamp(Δ / 15, -1, 1)` (`TILT_RANGE_DEG = 15`), cel = `n * PARALLAX_MAX_OFFSET_PX`.
- Ignorować, gdy trwa dotyk.

**Pętla rAF (na żądanie)**
- Najwyżej jedna zaplanowana klatka; `getBoundingClientRect` tylko w klatce i tylko dla wejścia wskaźnikowego.
- `current += (target - current) * parallaxSmoothingAlpha(dt)`, `dt` ograniczone do 100 ms.
- Pierwsza klatka po bezczynności używa `dt = 1000/60` (nie 0, bo `alpha = 1` spowodowałoby skok).
- Gdy `|target - current| < 0.05` na obu osiach: ustawić `current = target`, zapisać i zatrzymać pętlę; dla celu (0, 0) usunąć właściwości.

### 2.3 `src/components/TheShift.tsx`

Dwa refy (`section#shift` jako obszar, `div.shift-grid` jako cel) i wywołanie hooka. Markup, klasy i treść bez zmian.

### 2.4 `src/styles/sections.css`

Nowa reguła **po** istniejącej regule plamy:

```css
@media (prefers-reduced-motion: no-preference) {
  .section-shift .shift-grid::before {
    translate: var(--parallax-x, 0px) var(--parallax-y, 0px);
  }
}
```

Pseudo-element dziedziczy zmienne z `.shift-grid`. Indywidualna właściwość `translate` składa się z animowanym `transform`, więc drift zostaje nienaruszony.

## 3. Wydajność

- Tylko `translate`: brak zmian layoutu. Element jest już animowany przez `transform`, więc nie wymaga `will-change`.
- Zapis zmiennych na `.shift-grid` przelicza style małego poddrzewa (2 karty) i tylko w trakcie ruchu.
- Płynność przy `filter: blur` należy potwierdzić ręcznie na tablecie (jsdom tego nie sprawdzi).

## 4. Promień rażenia i testy regresyjne

- `HeroDotField` i `useHeroTilt` to moduły współdzielone: `tests/hero-dot-field.test.tsx` i `tests/hero-parallax-tilt.test.tsx` muszą przejść **bez modyfikacji**.
- `tests/landing-page-ui.test.tsx` sprawdza regułę plamy, keyframes i `.shift-grid`; nie edytować istniejących reguł. Renderowanie `App` uruchomi też nowy hook.
- Nowe testy: `tests/parallax.test.ts` (helpery), `tests/shift-parallax.test.tsx` (hook, integracja, CSS). Mocki `matchMedia`, `IntersectionObserver` i rAF wzorować na `tests/hero-parallax-tilt.test.tsx`.
- W worktree nie ma `node_modules`: przed weryfikacją uruchomić `npm ci`.

## 5. Zgodność z konstytucją

Reuse-first (wspólne helpery zamiast kopii), SRP (matematyka / hook / prezentacja), świadomość promienia rażenia (testy Hero). W fazie specify nie zmieniono kodu produkcyjnego.
