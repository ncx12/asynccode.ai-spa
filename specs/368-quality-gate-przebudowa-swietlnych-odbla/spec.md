# Feature Specification: Quality Gate — przebudowa świetlnych odblasków z kropkami i paralaksą

**Feature Branch**: `368-quality-gate-przebudowa-swietlnych-odbla`
**Status**: Draft
**Complexity**: MEDIUM
**UI Scope**: YES
**Poprzednia iteracja**: `specs/365-quality-gate-swietlne-odblaski-z-kropkam/` (FR #58). Ta specyfikacja zastępuje jej FR-001 i FR-006 w zakresie geometrii dekoracji.

## Problem

Sekcja `#quality` („Deterministic tests first. A second model next. You stay in control throughout.”) ma dekorację `.quality-glare`, która wygląda jak wąski pasek kropek. Widać to na zrzucie `.sfaas-attachments/zrzut-ekranu-1.png`. Przyczyny:

- warstwa ma 88 px wysokości i `overflow: hidden`, więc poświata urywa się ostrą krawędzią,
- leży w `header.section-header` o `max-width: 640px`, więc kończy się w połowie układu dwukolumnowego i nie sięga kolumny `quality-live`,
- ma pozycję `inset: 100% 0 auto`, więc wciska się w szczelinę między nagłówkiem a kartą 01,
- amplituda paralaksy wynosi 16 px, więc ruchu prawie nie widać.

## User Stories

**US1 (P1)**: Gdy przewijam stronę, chcę widzieć pod nagłówkiem Quality Gate szerokie, miękkie świetlne odblaski z kropkami. Mają sięgać za górną część obu kolumn i wyraźnie, płynnie przesuwać się podczas przewijania. Karty i tekst mają pozostać w pełni czytelne.

## Wymagania funkcjonalne

- **FR-001 (Osadzenie w tle sekcji)**: Warstwa odblasków jest bezpośrednim dzieckiem `section#quality`, poza `.container` i `header.section-header`. Leży w warstwie tła pod całą treścią sekcji. Sekcja tworzy własny kontekst nakładania (`isolation: isolate`), a warstwa ma `z-index: -1`. W `header.section-header` nie ma już elementu `.quality-glare`.
- **FR-002 (Pełna skala, bez prostokątnego cięcia)**: Odblaski zaczynają się pod nagłówkiem i sięgają za górną część obu kolumn: `ol.quality-gate` (karty 01–02) oraz `.quality-live`. Zajmują pełną szerokość sekcji. Żaden niski kontener nie przycina ich przez `overflow: hidden`. Krawędzie wygaszają się wyłącznie maskami gradientowymi. Jedyne dozwolone przycięcie to `overflow: clip` na całej sekcji, w miejscu, gdzie maska ma już zerową nieprzezroczystość. Zapobiega ono poziomemu przewijaniu.
- **FR-003 (Plamy światła)**: Dekoracja ma 2–3 miękkie, wielowarstwowe radialne plamy światła w kolorach tokenów `--color-accent-brand-soft`, `--color-accent-info-soft` i opcjonalnie trzeciego akcentu. Pierwsza plama jest pod nagłówkiem po lewej, druga za górą prawej kolumny, a trzecia, opcjonalna, łączy je pośrodku. Estetyka jest spójna z `.section-shift .shift-grid::before` i `.section-how .how-backdrop`.
- **FR-004 (Siatka kropek)**: Na powierzchni plam widać siatkę kropek. Kropki w kolorze akcentu leżą na plamach i wygaszają się miękko ku krawędziom maską radialną dopasowaną do plam. Nie tworzą poziomego pasa.
- **FR-005 (Paralaksa)**: Warstwa ruchu przesuwa się w pionie przez `useScrollParallax` z nową, wyraźną amplitudą `QUALITY_GLARE_SCROLL_PARALLAX_PX = 96` (px, ±). Wartość jest zdefiniowana w `src/lib/parallax.ts`. Ruch nadal działa tylko, gdy sekcja jest widoczna (`onlyWhileVisible: true`). Warstwa ruchu ma pionowy zapas co najmniej `var(--space-128)` (128 px ≥ 96 px), więc przy skrajnym przesunięciu nie odsłania krawędzi.
- **FR-006 (Czytelność i brak interakcji)**: Dekoracja ma `aria-hidden="true"` i `pointer-events: none`. Nie dostaje fokusu i nie uczestniczy w przepływie dokumentu (CLS = 0). Karty 01–04 i `Live Agent Stream` zachowują własne tło. Kontrast tekstu wynosi co najmniej 4,5:1 dla zwykłego tekstu i 3:1 dla dużego tekstu w obu motywach.
- **FR-007 (Motywy)**: W motywie ciemnym i jasnym (`:root[data-theme='light']`) odblaski są widoczne i estetyczne. W jasnym motywie intensywność jest obniżona przez zmienną CSS, analogicznie do obecnego `--quality-glare-opacity`.
- **FR-008 (Mobile, < 768 px)**: W układzie jednokolumnowym widać jedną lub dwie słabsze plamy rozmieszczone pionowo pod nagłówkiem i nad pierwszymi kartami. Nie ma poziomego przewijania i treść nie jest zasłonięta.
- **FR-009 (Ruch i dostępność)**: Przy `prefers-reduced-motion: reduce` odblaski są statyczne, bez `transform`, także po zmianie preferencji w trakcie sesji. Obsługuje to istniejąca logika hooka i reguła CSS z `transform` wyłącznie w `@media (prefers-reduced-motion: no-preference)`. Przy `forced-colors: active` dekoracja jest ukryta (`display: none`).

## Przypadki brzegowe

- Wejście do sekcji przez kotwicę `#quality` lub odtworzenie pozycji scrolla: przesunięcie odpowiada od razu bieżącej pozycji, jak dotąd.
- Lepka kolumna `.quality-live` (`position: sticky` od 1024 px) działa dalej. `overflow: clip` nie tworzy kontenera przewijania.
- Brak `IntersectionObserver` lub `matchMedia`: wersja statyczna bez błędów.

## Kryteria sukcesu

- **SC-001**: W DOM istnieje `section#quality > .quality-backdrop > .quality-backdrop-motion`, a `header.section-header` nie zawiera dekoracji.
- **SC-002**: W CSS dekoracji nie ma `overflow: hidden` ani stałej wysokości 88 px. Sekcja ma `isolation: isolate`, a warstwa ma `z-index: -1` i `pointer-events: none`.
- **SC-003**: Hook dostaje amplitudę 96 px. Testy potwierdzają clamp ±96 px oraz brak przesunięcia przy reduced motion.
- **SC-004**: Pakiet testów, typecheck i lint przechodzą.

## Scenariusze QA do audytu wizualnego (dla człowieka / etapu `visual_ui_review`, nie dla Developera)

1. Przy 1440 px i 1280 px, w motywie dark i light: odblaski rozchodzą się pod nagłówkiem i za górą obu kolumn. Nie ma wąskiego paska ani ostrej krawędzi, a kropki widać na plamach.
2. Przy 768 px, 375 px i 360 px: plamy są słabsze, nie ma poziomego scrolla, a karty są czytelne.
3. Przewiń sekcję od wejścia do wyjścia. Ruch odblasków jest wyraźny i płynny, a krawędzie warstwy nigdy nie są widoczne.
4. Włącz reduced motion: odblaski są nieruchome. Włącz forced colors: odblasków nie ma, a obramowania kart są widoczne.
5. Przejdź Tab przez sekcję: dekoracja nie dodaje przystanku fokusu ani węzła dostępności.
