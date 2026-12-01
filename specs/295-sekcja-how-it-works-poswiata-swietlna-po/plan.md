# Plan 295: poświata świetlna w #how

## Decyzja (drabinka reuse-first)
1. FR-1..6 wynikają ze specyfikacji. Brak nowego komponentu i nowej zależności.
2. Istniejący moduł do rozszerzenia: `src/styles/sections.css` (reguły `.how-*`, blok `forced-colors`) oraz tokeny `--hero-dots`, `--hero-dots-size`, `--hero-dots-blend` w `src/styles/tokens.css`.
3. Najmniejsza zmiana: pseudo-element `::before` z `background-image: var(--hero-dots)`, maską radialną i kryciem z nowego tokenu.

## Architektura
- Desktop: `.how-panel-stack` dostaje `position: relative`, a `::before` jest poświatą. Element jest dzieckiem sticky `.how-panel-column`, więc podąża za boxem. `.how-panel` nie jest rodzicem poświaty, więc jego `overflow` nie przycina pseudo-elementu.
- Mobile: `HowStageList.tsx` owija `ArtifactPanel` w `div.how-window-glow`. Nie zmieniam `ArtifactPanel`, bo jest też używany w `.how-panel` (selektory `.how-panel .how-window` pozostają bez zmian).
- Warstwa: `z-index: -1` w kontekście sekcji (`isolation: isolate`). Leży po `.how-backdrop` w kolejności DOM, czyli nad bazowymi kropkami i pod boxem.
- Token: `--how-glow-dots-opacity` w `:root` (0.7) i `[data-theme='light']` (0.4).

## Blast radius
- `HowStageList.tsx`: konsument tylko `HowItWorks.tsx`. Testy `how-stepper` (`ol.how-list > li.how-stage`, `.how-window` x4) muszą przejść bez zmian.
- `tokens.css` (hub): dodanie tokenu jest addytywne.
- Reguły `.section-how .how-backdrop` i fala FR #293 pozostają nietknięte.

## Pliki
- `src/styles/sections.css`: `position: relative` dla `.how-panel-stack` i `.how-window-glow`, reguła `::before`, wpis w `forced-colors`.
- `src/styles/tokens.css`: `--how-glow-dots-opacity` w obu motywach.
- `src/components/how-it-works/HowStageList.tsx`: wrapper `div.how-window-glow`.
- `tests/how-it-works.test.tsx`: test kontraktu CSS poświaty.

## Ryzyko
- Opaque tło boxów i `.how-role` przykrywa poświatę; 32 px mieści się w gap `--space-48`, więc tekst lewej kolumny nie jest nią objęty.
