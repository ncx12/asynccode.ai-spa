# Spec (Lite): Adaptive Cost Engine — odblaski z ciemnymi kropkami w tle sekcji

**Branch**: 382-adaptive-cost-engine-odblaski-z-ciemnymi
**Complexity**: LOW
**UI Scope**: YES
**Mode**: Spec-Lite (lokalna zmiana dekoracyjna w istniejącej sekcji)

## Problem
Sekcja `#cost-control` (`src/components/AdaptiveCostEngine.tsx`) ma jednolite tło, przez co odstaje od
sąsiednich sekcji z warstwą odblasku (Quality Gate: `.quality-backdrop` / `.quality-backdrop-motion`).
Potrzebna jest dekoracyjna warstwa tła całej sekcji: miękkie, jasne plamy światła, w których obrębie
widać wzór **ciemnych** kropek, miękko wygaszany maską do krawędzi sekcji.

## Wymagania funkcjonalne
- **FR-001**: Sekcja renderuje jako pierwsze dziecko `<div class="cost-backdrop" aria-hidden="true">`
  z wewnętrznym `<div class="cost-backdrop-motion">`; warstwa jest pusta (bez treści/fokusowalnych elementów),
  `pointer-events: none`, `position: absolute`, `z-index: -1` w kontekście `isolation: isolate` sekcji.
- **FR-002**: Warstwa ma 2 miękkie odblaski (radial-gradient, wzór geometrii jak `.quality-backdrop-motion`),
  a kropki (siatka 12 px, ~0.8 px) są maskowane do obszaru odblasku (`mask-image` radialne per odblask)
  oraz pionowo wygaszane do górnej/dolnej krawędzi (maska liniowa na `.cost-backdrop`).
- **FR-003**: Kolor kropek jest ciemny w obu motywach (token motywu), a odblask jasny: w ciemnym motywie
  odblask rozjaśnia tło na tyle, by ciemne kropki były na nim widoczne; w jasnym — kropki w odcieniu `--color-fg`
  o niskiej nieprzezroczystości.
- **FR-004**: Efekt jest subtelniejszy niż `.cost-control-dots` w karcie TierControl (niższa opacity kropek,
  brak reakcji na tier/pointer) i nie zmienia DOM/CSS karty `.cost-control` (jej kropki leżą w nieprzezroczystej
  karcie `.cost-plane`, więc warstwy nie nakładają się wizualnie).
- **FR-005**: Delikatny parallax przy scrollu przez istniejący `useScrollParallax` i nową stałą
  `COST_GLARE_SCROLL_PARALLAX_PX` w `src/lib/parallax.ts` (≤ zapas `--space-128`); `transform` tylko w
  `@media (prefers-reduced-motion: no-preference)` — przy reduced-motion warstwa statyczna.
- **FR-006**: `@media (forced-colors: active)` → warstwa ukryta (`display: none`); na `< 768px` niższa
  opacity i przesunięte pozycje odblasków (wzór Quality Gate).

## Niezmienniki biznesowe / Edge cases
- Nagłówek, suwak (`.cost-range`) i karty pozostają klikalne i czytelne — warstwa leży pod `.container`,
  kontrast tekstu bez zmian (odblask nie sięga pod tekst z opacity wyższą niż w Quality Gate).
- `section.className` pozostaje dokładnie `section-cost-engine section-pad section-fade` (test regresyjny);
  styl sekcji dokładany selektorem `.section-cost-engine`.
- Brak gradientów/hexów w `src/styles/cost-engine.css` (test „uses theme tokens”) — reguły warstwy żyją w
  `src/styles/sections-flow.css` obok `.quality-backdrop`, kolory przez tokeny z `src/styles/tokens.css`.
- Brak poziomego scrolla: sekcja `overflow: clip`.
- Środowisko bez `IntersectionObserver`/`matchMedia` (jsdom) — hook kończy się no-opem, brak atrybutu `style`.

## Scenariusze QA (ręczny audyt człowieka / visual_ui_review — nie dla Developera)
1. Desktop 1440 px, motyw ciemny: w tle `#cost-control` widać 2 miękkie jasne plamy z ciemnymi kropkami,
   wygasające ku krawędziom; nagłówek i karty czytelne.
2. Przełącz ThemeToggle na jasny: odblaski i ciemne kropki widoczne, subtelniejsze niż kropki w karcie suwaka.
3. Mobile 375 px: efekt widoczny, słabszy, brak poziomego scrolla, suwak działa dotykiem.
4. Scroll przez sekcję: warstwa delikatnie przesuwa się pionowo; z `prefers-reduced-motion: reduce` — statyczna.
5. Windows High Contrast (forced-colors): warstwa niewidoczna.
6. Regresja automatyczna: `tests/multi-llm-cost-control.test.tsx`, `tests/landing-page-ui.test.tsx`,
   `tests/scroll-parallax.test.tsx` zielone.
