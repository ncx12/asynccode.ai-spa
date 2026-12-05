# Plan — wygaszenie kropek w sekcji 0-TO-PR WORKFLOW

## Pliki i kontrakt

- `src/components/HowItWorks.tsx` → `HowItWorks()`. Dotychczas `.how-backdrop` jest bezpośrednim dzieckiem `#how`. Umieść go w dekoracyjnym kontenerze `.how-backdrop-fade` z `aria-hidden="true"`, obok `.container` z treścią. Zachowaj `sectionRef` na sekcji i `backdropRef` na wewnętrznym `.how-backdrop`.
- `src/styles/sections.css` → blok `.section-how` i reguła dekoracji w `@media (forced-colors: active)`. Dotychczas sekcja przycina rozszerzone kropki na swojej granicy. Dodaj `.section-how .how-backdrop-fade` z `position: absolute`, `inset: 0`, `z-index: -1` i `pointer-events: none`. Sekcja nadal zapewnia `isolation: isolate` i `overflow: clip`. W trybie wymuszonych kolorów ukryj kontener dekoracji.
- Na kontenerze ustaw pionowy gradient alfa przez `mask-image` i `-webkit-mask-image`, z zerowym kryciem na 0% i 100% oraz pełnym kryciem od końca górnego przejścia do początku dolnego. Użyj symetrycznej długości przejścia `clamp(var(--space-24), 10%, var(--space-96))`. Maska obejmuje siatkę bazową oraz oba pasma kropek, a jej pozycja zależy od sekcji.
- Wewnętrzny `.how-backdrop` zachowuje margines 128 px poza obrysem sekcji, przesunięcie w pionie do ±112 px, dotychczasowe krycie oraz maski pasm `::before` i `::after`. Warstwa wypełnia całą szerokość sekcji przy każdym położeniu paralaksy, więc dodatkowa maska pozioma nie jest potrzebna.
- `tests/how-it-works.test.tsx` → istniejący blok `Section 4 CSS contract (#281 T010)`. Rozszerz go o sprawdzenie kontraktu gradientu, warstwowania i dekoracyjnego poddrzewa. Dostosuj obecną asercję wymuszonych kolorów do kontenera i wykorzystaj istniejący test położeń skrajnych paralaksy.

## Reużycie i promień zmiany

- Reużyj `useScrollParallax`, `HOW_GRID_SCROLL_PARALLAX_PX`, wzoru `--hero-dots`, obu masek pasm i tokenów odstępów. Natywny gradient CSS wystarcza dla FR-001–FR-003. Nowy element ogranicza maskowanie do dekoracji.
- `src/styles/sections.css` ma 3886 linii. Zmiana mieści się w istniejących regułach sekcji i wymuszonych kolorów. `src/App.tsx`, `HowStepper` i `HowStageList` zachowują dotychczasowe kontrakty.
- Bramki CLI obejmują pakiet Vitest (w tym workflow, paralaksę i stronę główną) oraz `npm run build`, który wykonuje także kontrolę TypeScript. Scenariusze wyglądu są w `spec.md`.
