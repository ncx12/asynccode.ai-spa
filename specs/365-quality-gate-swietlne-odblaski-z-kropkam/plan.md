# Plan — dekoracja Quality Gate

## Kontrakt przed → po

- `src/components/QualityGate.tsx`, `QualityGate` (306 linii). Sam nagłówek i karty → sekcja `#quality` z refem oraz dekoracyjny wrapper zakotwiczony w `header.section-header` przy jego dolnej krawędzi. Wrapper zawiera pojedynczy cel ruchu z refem i `aria-hidden="true"` na wrapperze. Wywołaj `useScrollParallax` z amplitudą maks. 16 px i trybem widoczności. Zachowaj `aria-labelledby`, treść i kolejność fokusu.
- `src/hooks/useScrollParallax.ts`, `useScrollParallax` (177 linii). Domyślnie obsługuje scroll nawet poza viewportem i wylicza końcową pozycję przy wyjściu → opcjonalny czwarty parametr `{ onlyWhileVisible?: boolean }`, domyślnie false. W tym trybie obserwator jest aktywny przy dozwolonym ruchu, a pasywne listenery scroll/resize i pojedyncze rAF działają od wejścia do wyjścia. Wejście kolejkuje aktualizację także bez zdarzenia scroll. Wyjście odpina listenery, anuluje klatkę i zachowuje ostatnie przesunięcie do powrotu. Zmiana preferencji na reduce oraz odmontowanie czyszczą także zmienną CSS.
- Ten sam hook i `computeScrollParallaxOffset` zachowują mapowanie do ± amplitudy i odczyt geometrii sekcji maksymalnie raz na klatkę, przed zapisem `--scroll-parallax-y`. Brak obsługi API i nieprawidłowa geometria zachowują dotychczasową degradację. `TheShift` i `HowItWorks` pozostają przy domyślnym kontrakcie, również dla skoków poza viewportem.
- `src/styles/sections-flow.css` (536 linii), reguły w obrębie `.section-quality` przy stylach Quality Gate. Dodaj absolutny wrapper bez zdarzeń wskaźnika i o lokalnym przycinaniu, z zapasem na ruch, oraz dwa odblaski z pseudo-elementów celu. Natywne gradienty radialne tworzą światło i powtarzaną siatkę kropek wygaszaną ku krawędziom. Ułóż warstwę za nagłówkiem i kartami, z przycinaniem wyłącznie dekoracji dla zachowania obecnego sticky `.quality-live`.
- W tych samych regułach użyj istniejących tokenów akcentu i lokalnej przezroczystości w light/dark. Pod 768 px ukryj drugi odblask i osłab pierwszy. W `prefers-reduced-motion: no-preference` użyj `translateY(var(--scroll-parallax-y, 0px))` na jednym celu ruchu. Poza tą regułą dekoracja pozostaje statyczna. Scroll nie zmienia rozmiaru, położenia w przepływie, gradientów ani filtrów.

## Weryfikacja

- `tests/scroll-parallax.test.tsx` (1047 linii). Użyj istniejących atrap obserwatora, media query i rAF do regresji nowego trybu oraz integracji `QualityGate`. Istniejące scenariusze domyślnego trybu mają przejść bez zmiany oczekiwań. Pełny pakiet pokryje pozostałych konsumentów i sekcje objęte wspólnym arkuszem.
- Bramki CLI: `npm test -- tests/scroll-parallax.test.tsx`, `npm test`, `npm run build` (obejmuje TypeScript). Pomiar FPS, CLS i ocena kontrastu w scenariuszach QA z `spec.md`.
