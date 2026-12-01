# Plan #281: How it works — oś „ticket → reviewed PR”

## Kontekst
React 18 + Vite + TypeScript, czysty CSS (`src/styles/{tokens,sections,globals}.css`), Vitest + jsdom (bez testing-library; wzorzec `createRoot` + `act`). `node_modules` brak w worktree — najpierw `npm ci`.

## Pliki
| Plik | Zmiana |
| :--- | :--- |
| `src/constants/howItWorks.tsx` | **nowy**: typy, dane 4 etapów, role, mocki |
| `src/components/how-it-works/useHowLayoutMode.ts` | **nowy**: `'tabs' \| 'list'` |
| `src/components/how-it-works/useStageScroll.ts` | **nowy**: aktywny etap + postęp |
| `src/components/how-it-works/{HowStepper,ArtifactPanel,ArtifactMock,RoleChips,HowStageList}.tsx` | **nowe** |
| `src/components/HowItWorks.tsx` | cienki kontener |
| `src/lib/parallax.ts` | `HOW_GRID_SCROLL_PARALLAX_PX = 16` + komentarz |
| `src/styles/sections.css` | usunąć `.how-grid/.how-card/.how-step-num/.how-card-*` (też z media queries ~1923 i ~2057), dodać nowe style |
| `src/styles/tokens.css` | tylko jeśli potrzebny nowy token `--how-*` (w obu motywach, bez nowych hexów) |
| `tests/how-it-works.test.tsx` | **nowy** |
| `tests/landing-page-ui.test.tsx`, `tests/parallax.test.ts` | aktualizacja |
| `docs/landing-page-brief.md` | krótka notatka o prezentacji sekcji 4 (copy bez zmian) |

## Reuse
`StrokeIcon` (ikony etapów jako `ReactNode`, wzorem `AUDIT_PIPELINE_STEPS`), `useScrollParallax` (bez modyfikacji, z jego `SCROLL_PARALLAX_CSS_VAR`), tokeny `--color-*`, `--font-mono`, `--hero-dots`, globalne `code` i `:focus-visible`. Nie reużywać `AuditRail`/`AuditStep` (inna semantyka, poza zakresem) i nie tworzyć drugiego hooka parallaksy.

## Architektura

### Dane
```ts
type HowRole = 'Architect' | 'Designer' | 'Developer' | 'Reviewer';
interface HowStage {
  id: 'delegate' | 'spec' | 'implement' | 'merge';
  number: '01'|'02'|'03'|'04';
  title: string;
  description: ReactNode;
  roles: readonly HowRole[];   // wg FR-008
  icon: ReactNode;             // ścieżki dla StrokeIcon
  windowTitle: string;         // pasek okna panelu
  artifact: HowArtifact;       // unia dyskryminowana: ticket | docs | log | verdict
}
```
`ArtifactMock` to jeden `switch` po `artifact.kind` z kontrolą wyczerpującą. Nazwy plików i tokeny w `<code>`.

### Kontener
`HowItWorks` trzyma `sectionRef`, `backdropRef`, wywołuje `useScrollParallax(...)` i `useHowLayoutMode()`, renderuje nagłówek oraz `HowStageList` (list) albo wewnętrzny komponent `tabs` (w `how-it-works/`, może żyć w `HowStepper.tsx` lub osobnym `HowTimeline.tsx`), który trzyma `activeIndex`. Hooki scrolla działają tylko w trybie `tabs`, bo żyją w tym komponencie.

### `useHowLayoutMode`
- `'tabs'` gdy `typeof window.matchMedia === 'function'`, `typeof window.IntersectionObserver === 'function'` i `matchMedia('(min-width: 1024px)').matches`; inaczej `'list'`.
- Lazy initializer w `useState` (brak SSR, więc brak mignięcia); subskrypcja `change` z fallbackiem `addListener` jak w `useScrollParallax`; cleanup.

### `useStageScroll`
- Aktywny etap: `IntersectionObserver` na 4 elementach-krokach z `rootMargin: '-45% 0px -45% 0px'` (pas w środku viewportu); bierze ostatni wpis z `isIntersecting` i ustawia jego indeks. Brak przecięć = bez zmian. Dzięki temu wybór klikiem trwa do następnego realnego przejścia. Pierwsze wywołanie obserwatora raportuje wszystkie cele — nieprzecinające ignorować.
- Kroki muszą być wysokie, aby scroll miał co przełączać: `.how-tab { min-height: 40vh }`, a lista dostaje dolny/górny zapas tylko jeśli potrzeba, by 01 i 04 trafiały w pas.
- Postęp: pasywne `scroll`/`resize` + jeden rAF; `progress = clamp((innerHeight/2 - rect.top) / rect.height, 0, 1)`; zapis imperatywny `style.setProperty('--how-progress', …)` na elemencie linii (bez re-renderu). Wartość liczona też przy montażu. `height <= 0` → pomiń. Czystą funkcję `computeStageProgress` wyeksportować do testu.
- Cleanup: disconnect, usunięcie listenerów, `cancelAnimationFrame` (bezpieczne w StrictMode).
- Linia postępu działa także przy reduced motion (to wskaźnik pozycji, nie animacja), bez `transition`.

### ARIA (tryb `tabs`)
```
div[role=tablist][aria-orientation=vertical][aria-labelledby=how-heading]
  button[type=button][role=tab] id=how-tab-{id} aria-selected aria-controls=how-panel-{id} tabIndex=0|-1
    span.how-step-num[aria-hidden] / span.how-step-title / span.how-step-desc
div.how-panel-stack
  div[role=tabpanel] id=how-panel-{id} aria-labelledby=how-tab-{id} tabIndex=0|-1 data-active="true|false"
```
- Wewnątrz `button` bez H3 i innych elementów blokowych (tylko `span`); `code` jest dozwolony. Dostępna nazwa taba: `aria-labelledby` na span tytułu, opis przez `aria-describedby`.
- Wszystkie 4 panele są w DOM (poprawne `aria-controls`), ułożone w jednej komórce grida (wysokość = najwyższy, brak skoków). Nieaktywne: `visibility: hidden; opacity: 0; translate`, więc wypadają z drzewa dostępności i fokusu.
- Klawiatura: `onKeyDown` z `preventDefault`, potem `focus({ preventScroll: true })` na nowym tabie; tylko gdy tab jest poza viewportem — `scrollIntoView({ block: 'center' })` (sprawdzić istnienie funkcji, brak w jsdom). Tab ląduje wtedy w pasie aktywacji, więc obserwator wskazuje ten sam etap i wybór nie „odskakuje”.

### Tryb `list`
`<ol className="how-list">` → `li.how-stage`: numer, `StrokeIcon`, `h3.how-stage-title`, opis, `RoleChips`, `ArtifactPanel` inline. Hierarchia H2 → H3 (bez H4 — test landing). Nagłówki wewnątrz mocków to `span`/`p`.

Klasy wspólne dla obu trybów: `.how-step-num`, `.how-stage-title` (na H3 / span tytułu) — test landing czyta je niezależnie od trybu.

### Role chips
Lista 4 chipów; aktywne `data-active="true"` + wizualnie ukryty tekst „(active)”. W trybie `tabs` jeden zestaw nad panelem (w kolumnie sticky), bez `aria-live` (zmiany przy scrollu zalewałyby czytnik).

## Style i motion
- `.section-how { position: relative; isolation: isolate; overflow: clip; }` — **nie `overflow: hidden`**, bo psuje `position: sticky`.
- Kolumna panelu: `position: sticky; top: calc(var(--topbar-h) + var(--space-24)); align-self: start; max-height: calc(100vh - var(--topbar-h) - var(--space-48));` z `overflow: auto` na treści okna.
- Siatka: `grid-template-columns: minmax(0, 5fr) minmax(0, 7fr)`; wszędzie `min-width: 0`; log: `white-space: pre-wrap; overflow-wrap: anywhere`.
- Tło: `.section-how .how-backdrop` (`aria-hidden`, `inset: calc(-1 * var(--space-32))`, `z-index: -1`, `pointer-events: none`, `background-image: var(--hero-dots)`, niska `opacity`, `transform: translate3d(0, var(--scroll-parallax-y, 0px), 0)`). Wzór kropek z tokenu jest już theme-aware.
- **Zakaz `*-gradient()` w regułach `.how-*`/`.section-how`**: test landing dopuszcza gradienty tylko w hero/shift/audit. Linia postępu: jednolity `background-color` + `transform: scaleY(var(--how-progress, 0))`, `transform-origin: top`.
- Bez literałów `monospace` (test) — tylko `var(--font-mono)`; bez nowych hexów.
- Crossfade (`transition` opacity/translate/visibility) i typing (`@keyframes howType` na liniach `.how-log-line`, opóźnienia przez `:nth-child`, bo inline `style` jest zabronione) **wyłącznie** wewnątrz `@media (prefers-reduced-motion: no-preference)`. Typing: selektor `[data-active='true'] .how-log-line`, więc restartuje się przy każdym wejściu; animować `clip-path`/`opacity`, pełny tekst zostaje w DOM. Dzięki temu reduced motion nie wymaga logiki JS; parallaksę wyłącza już `useScrollParallax`.
- Dodać reguły `forced-colors: active` dla backdropu (`display: none`) w nowym, osobnym bloku — nie zmieniać istniejącego bloku, który testy parsują. Nowe bloki media dopisywać obok stylów sekcji tak, by nie zaburzyć regexów testów (zwłaszcza `prefers-reduced-motion: reduce` — nie jest tu potrzebny).

## Blast radius i testy
- `tests/landing-page-ui.test.tsx` (~l. 329–353): `.how-card-title` → `.how-stage-title`; kontrole `<code>` (~l. 507), zero `form`, zero `[style]`, unikalne ID, brak H4–H6 muszą nadal przechodzić. jsdom domyślnie daje tryb `list`.
- `src/lib/parallax.ts` to hub: tylko dodanie stałej; `tests/parallax.test.ts` dostaje asercję.
- `tests/how-it-works.test.tsx`: mocki `matchMedia`, `IntersectionObserver`, rAF wzorem `tests/scroll-parallax.test.tsx`, z przywróceniem właściwości po teście.
- CSS w jsdom nie działa: reduced motion testować (a) kontraktem CSS (animacje/transition `.how-*` tylko w bloku `no-preference`), (b) brakiem `--scroll-parallax-y` i obserwatora parallaksy przy `no-preference = false`, (c) natychmiastową zmianą `data-active`.

## Decyzje
- Mobile: zawsze rozwinięta lista zamiast akordeonu (spec dopuszcza oba); ten sam komponent jest fallbackiem.
- Renderowanie warunkowe zamiast ukrywania CSS: bez zduplikowanych ID i martwego ARIA.
- Brak skryptu `lint` w repo: nie dodajemy lintera.

## Constitution check
SRP (dane / hooki / prezentacja), DRY (jedno źródło etapów dla obu trybów), testy Vitest, brak magicznych stałych. Bez naruszeń.
