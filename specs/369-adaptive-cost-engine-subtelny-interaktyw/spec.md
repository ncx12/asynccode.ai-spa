# Spec: Adaptive Cost Engine — subtelny interaktywny efekt dots w panelu suwaka

**Branch**: `369-adaptive-cost-engine-subtelny-interaktyw`
**Complexity**: MEDIUM
**UI Scope**: YES

## Problem
Górny panel sterowania suwakiem `.cost-control` wewnątrz `.cost-plane` (sekcja `#cost-control`, `src/components/AdaptiveCostEngine.tsx` / `src/components/cost-control/TierControl.tsx`) ma płaskie, jednolite tło (`var(--color-bg-soft)`), pozbawione głębi wizualnej spójnej z mikro-siatką kropek używaną w pozostałych sekcjach strony (m.in. Quality Gate).

## Wymagania funkcjonalne i wizualne
- **FR-001 (Dekoracyjna warstwa kropek)**: Osadzić wewnątrz `.cost-control` czysto dekoracyjną warstwę `.cost-control-dots` (`aria-hidden="true"`, `pointer-events: none`, `z-index: 0`), tworzącą subtelną siatkę świetlnych kropek pod nagłówkiem `Complexity Tier`, suwakiem 1–10 i strefami `Fast-Track / Spec Lite / Full Spec`, miękko wygaszaną pionowo ku 3-kolumnowej sekcji `.cost-results`.
- **FR-002 (Reakcja na suwak i track)**: Powiązać pole kropek z aktualnym `tier` (1–10) i `track.id` (`fast-track` | `lite` | `full-spec`): pozycja podświetlonej strefy kropek i miękkiej poświaty podąża poziomo za kciukiem suwaka (5%–95%), intensywność lekko rośnie ze złożonością, a kolor akcentu odpowiada aktywnej ścieżce (`success` / `info` / `brand` z tokenów semantycznych).
- **FR-003 (Opcjonalna reakcja na kursor)**: Na urządzeniach `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` kursor nad `.cost-control` delikatnie przyciąga strefę podświetlenia (blending z dominacją pozycji suwaka), a po opuszczeniu karty (`pointerleave`) usuwa zmienne inline i przywraca stan czysty bez atrybutu `style`.
- **FR-004 (Dostępność, motywy i RWD)**: Zachować kontrast WCAG AA wszystkich tekstów, pigułek, suwaka (target `44px`) i stref w motywie dark i light (`:root[data-theme='light']`), zero CLS oraz brak poziomego overflow na mobile (`<= 639px` ze stonowaną intensywnością kropek).

## Inwarianty i przypadki brzegowe
- Struktura `.cost-plane` zachowuje dokładnie 2 bezpośrednie dzieci: `['cost-card cost-control', 'cost-results']`.
- Brak atrybutu `[style]` na jakimkolwiek elemencie w `section#cost-control` przy początkowym renderze (kontrakt `tests/multi-llm-cost-control.test.tsx`).
- Pojedynczy region `aria-live="polite"` (`output.cost-summary`) bez dodatkowych regionów live.
- `src/styles/cost-engine.css` nie zawiera `gradient(`, literałów `#hex` ani zmiennych `--brand-*`/`--audit-*`/`--hero-*`; tokeny wzoru i masek trafiają do `src/styles/tokens.css` (bez nowych literałów `#hex`).
- Wszelkie `transition` w `src/styles/cost-engine.css` są wyłącznie wewnątrz `@media (prefers-reduced-motion: no-preference)`; dla `prefers-reduced-motion: reduce` warstwa jest statyczna bez śledzenia kursora.
- W `@media (forced-colors: active)` warstwa `.cost-control-dots` jest wyłączona (`display: none`).

## Scenariusze QA
1. **Zmiana tieru 1–10**: Przesunięcie suwaka aktualizuje `data-tier` (1–10) i `data-track` (`fast-track`/`lite`/`full-spec`) na `.cost-control-dots`; spotlight podąża za pozycją suwaka bez CLS.
2. **Dostępność i reduced motion**: `.cost-control-dots` ma `aria-hidden="true"`, brak nowych `aria-live`, brak inline `[style]` przy starcie; przy `prefers-reduced-motion: reduce` listener `pointermove` nie modyfikuje zmiennych i brak animacji/przejść.
3. **Kontrakt CSS i forced-colors**: `src/styles/cost-engine.css` przechodzi testy tokenów (brak `gradient(`/`#hex`), izolacji przejść w `no-preference` oraz ukrycia `.cost-control-dots` w `forced-colors: active`.
4. **Ręczne QA wizualne (Designer / człowiek)**: Zweryfikować w przeglądarce subtelność kropek, miękkie wygaszenie ku `.cost-results` oraz czytelność WCAG AA w motywach dark/light na desktopie i mobile (375px).
