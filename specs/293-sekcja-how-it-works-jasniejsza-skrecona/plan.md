# Plan techniczny: Sekcja How it works — skręcona fala z kropek w tle

## Reużycie z Code Graph (Reuse-First)
- `src/components/HowItWorks.tsx` — **bez zmian**; istniejący `<div ref={backdropRef} className="how-backdrop" aria-hidden="true" />` podpięty pod `useScrollParallax` (`src/hooks/useScrollParallax.ts`, `HOW_GRID_SCROLL_PARALLAX_PX` z `src/lib/parallax.ts`) przenosi transformację parallaxa i `aria-hidden` automatycznie na pseudo-elementy `::before` i `::after`.
- `src/styles/tokens.css` — **bez zmian**; reużywamy istniejące tokeny `--hero-dots` (ciemny i jasny motyw) oraz `--hero-dots-size` (24px).
- `src/styles/sections.css` — jedyny plik produkcyjny do rozszerzenia (dodanie pseudo-elementów fali tuż pod istniejącą regułą `.section-how .how-backdrop`).

## Kontrakt zmian (Before -> After)
| Plik / Symbol | Before | After |
|---|---|---|
| `src/styles/sections.css` — `.section-how .how-backdrop` (L2054–L2063) | Pojedyncza siatka kropek (`opacity: 0.5`), `inset: calc(-1 * var(--space-128))`, `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0)`. | **Bez zmian** w bazowej regule (100% zgodność z testami parallaxa i `forced-colors`). |
| `src/styles/sections.css` — `.section-how .how-backdrop::before`, `::after` | Brak pseudo-elementów. | Wspólna reguła (`content: ''`, `position: absolute`, `inset: 0`, `pointer-events: none`, `background-size: var(--hero-dots-size)`, `mask-size: 100% 100%`, `mask-repeat: no-repeat`). `::before`: główne jaśniejsze pasmo S-kształtne (wielowarstwowe `var(--hero-dots)` — 3–4 warstwy, maska SVG z krzywą Béziera i miękkim `feGaussianBlur` + zanikaniem końców). `::after`: skontrowane pasmo głębi krzyżujące się z `::before` (2 warstwy `var(--hero-dots)`, druga odwrócona krzywa Béziera w masce SVG tworząca efekt skręcenia 3D). |
| `tests/how-it-works.test.tsx` — `Section 4 CSS contract` | Sprawdza `.section-how`, `.how-backdrop` (`inset`, `transform`), `forced-colors` i `prefers-reduced-motion`. | Dodany test kontraktu CSS weryfikujący `.section-how .how-backdrop::before` i `::after` (tokeny `--hero-dots`/`--hero-dots-size`, `-webkit-mask-image` i `mask-image`, `pointer-events: none`, brak `animation`, brak hardkodowanych kolorów). |

## Promień rażenia (Blast Radius) i weryfikacja
- **Zero zmian w Hub Files** (`tokens.css`, `HowItWorks.tsx`, `useScrollParallax.ts`, `parallax.ts`) — brak wpływu na Hero, Shift, Audit ani testy `landing-page-ui.test.tsx` i `scroll-parallax.test.tsx`.
- **Weryfikacja CLI**: `npx vitest run tests/how-it-works.test.tsx tests/landing-page-ui.test.tsx tests/scroll-parallax.test.tsx`, `npm run typecheck` (lub `tsc --noEmit`), `npm run build`.
