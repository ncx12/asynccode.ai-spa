# Plan (lite): 323 — widoczny odblask tła Pricing

## Pliki
1. `src/styles/sections.css` — wyłącznie reguły `.section-pricing`, `.section-pricing::before`, `:root[data-theme='light'] .section-pricing`.
2. `tests/pricing-glow.test.tsx` — `describe('pricing section ambient glow (CSS contract)')`.

Reuse: istniejące tokeny `--color-accent-brand`, `--color-accent-brand-soft`, istniejący blok hover-media i `forced-colors` (bez zmian). Zero nowych plików/zależności. `tests/landing-page-ui.test.tsx` (allowlista gradientów `.section-pricing*`) i `tests/sales-sections.test.tsx` — tylko regresja, bez edycji.

## Before → After (`src/styles/sections.css`)
| Element | Before | After |
|---|---|---|
| `.section-pricing { --pricing-ambient-strength }` | `0.55` | `0.9` |
| `:root[data-theme='light'] .section-pricing { --pricing-ambient-strength }` | `0.4` | `0.5` |
| `::before` kształt/kotwica | `ellipse min(720px, 70%) 480px at 50% 600px` | `ellipse min(1100px, 130%) 720px at 50% 200px` |
| stop 0% | `color-mix(in srgb, var(--color-accent-brand) 18%, transparent) 0%` | `… 28%, transparent) 0%` |
| stop środkowy | `var(--color-accent-brand-soft) 45%` | `var(--color-accent-brand-soft) 50%` |
| stop końcowy | `transparent 100%` | bez zmian |

Bez zmian: `position/inset/z-index/pointer-events/background-repeat/opacity: var(--pricing-ambient-strength)`, transitions w `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` (400ms ease-out 120ms / 240ms ease-out 0s), `forced-colors` `display: none`. Komentarz nad regułą `::before` krótko uzasadnia kotwicę (strefa nagłówka nad kartami) i budżet AA light.

## Testy (`tests/pricing-glow.test.tsx`)
- Zaktualizować asercje wartości: dark `0.9`, light `0.5`.
- Nowa asercja kotwicy: wyłuskać `at 50% (\d+)px` i wymagać `< 400` (nad siatką; regresja do 600px failuje).
- Nowa asercja zasięgu: rozmiar `ellipse min\((\d+)px, (\d+)%\) (\d+)px` z szerokością px ≥ 1000 i % ≥ 100.
- Nowa asercja budżetu AA: z CSS odczytać alfę stopu 0% (`var(--color-accent-brand) (\d+)%`) i light strength; `alpha/100 × light ≤ 0.15`; dark `alpha/100 × dark ≥ 0.2` (gwarancja widoczności).
- Pozostałe asercje (hover/asymetria/forced-colors/brak overflow) bez zmian.

## Blast radius
Tylko pseudo-element tła sekcji Pricing; brak wpływu na JS, layout i inne sekcje.
