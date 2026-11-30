Wdrożyłem rozwiązanie dla zadania „Kolorowe logo w nawigacji, link i sekcja Pricing, gradientowe tło hero”:

### Co zostało naprawione i dodane

1. **Zasoby kolorowego logo marki** (`public/assets/brand/asyncode-logo-color.svg`, `public/assets/brand/asyncode-mark-color.svg`)

   - Dodano kolorowe warianty logo na ciemne tło dla widoku desktopowego (`asyncode-logo-color.svg`) oraz mobilnego (`asyncode-mark-color.svg`), zachowując oryginalną geometrię i łączny rozmiar zasobów znacznie poniżej limitu 50 KB.

2. **Tokeny projektowe i zmienne CSS marki, tła hero oraz cieni logo** (`src/styles/tokens.css`)

   - Dodano zmienne kolorów marki `--brand-primary` (`#2f5bff`) oraz `--brand-accent` (`#5b7bff`) jako jedyne kanoniczne źródło barw akcentowych w arkuszach stylów.

   - Dodano zmienne tła i warstw dekoracyjnych sekcji Hero: `--hero-bg` (`#09090b`), `--hero-bg-start` (`rgba(47, 91, 255, 0.3)`), `--hero-bg-end` (`rgba(91, 123, 255, 0.16)`) oraz `--hero-noise` (lekka tekstura SVG data-URI `feTurbulence` poniżej 1 KB z `opacity='0.06'` i zakodowanym `%23`).

   - Dodano zmienne cienia poprawiające czytelność kolorowego logo w nawigacji: `--logo-shadow` oraz `--logo-shadow-scrolled`.

3. **Komponent sekcji cennika `Pricing`** (`src/components/Pricing.tsx`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Utworzono silnie typowany komponent `Pricing` wraz z wyeksportowanymi interfejsami (`PricingPlan`, `PricingCta`, `PricingPlanId`, `PricingCtaVariant`) oraz kanoniczną tablicą `PRICING_PLANS` obejmującą trzy plany (`Starter`, `Pro`, `Enterprise`) z docelowym angielskim copy ze specyfikacji (`spec.md` i `ui-spec.md`), listami 4–5 punktów oraz nie-liczbowymi placeholderami cen (`Price TBA`, `Custom`).

   - Zaimplementowano semantyczną strukturę regionu dostępności (`section#pricing` z `role="region"` i `aria-labelledby="pricing-heading"`), hierarchię nagłówków `h2` (`#pricing-heading`) i `h3` (`#pricing-plan-*`) bez przeskakiwania poziomów oraz bez atrybutów inline `style`, reużywając wspólny komponent ikon `StrokeIcon` dla znaczników listy funkcjonalności.

   - Dodano natywne linki akcji CTA (`<a href>` bez `role="button"`): w karcie `Starter` główny przycisk `Get started` prowadzący w tej samej karcie do `https://panel.asyncode.ai` (`.cta-btn`) i drugorzędny `Book a live demo` do `#contact` (`.cta-btn-secondary`), a w kartach `Pro` i `Enterprise` główny przycisk `Book a live demo` do `#contact` (`.cta-btn`), powiązane z nagłówkami planów przez `aria-describedby`.

4. **Nawigacja i osadzenie sekcji `Pricing` w głównym układzie strony** (`src/constants/navigation.ts`, `src/App.tsx`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Dodano wpis `{ href: '#pricing', label: 'Pricing' }` w `NAV_LINKS` bezpośrednio po `Capabilities`, zapewniając spójną obecność odnośnika w górnym pasku nawigacji, menu mobilnym oraz stopce.

   - Zaimportowano komponent `Pricing` w `src/App.tsx` i osadzono go wewnątrz `<main id="main-content">` bezpośrednio pomiędzy sekcjami `<UseCases />` a `<FinalCta />`.

5. **Style sekcji `Pricing` oraz dopasowanie responsywnego paska nawigacji** (`src/styles/sections.css`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Dodano komplet stylów sekcji `.section-pricing`, siatki `.pricing-grid` (3 równe kolumny `repeat(3, minmax(0, 1fr))` od `1024px` wzwyż oraz 1 kolumna `minmax(0, 1fr)` poniżej `1024px`) oraz kart `.pricing-card` i `.pricing-card--featured` o wyrównanej wysokości (`flex-direction: column`) z blokiem ceny i pełnoszerokościowymi przyciskami CTA przypiętymi do dołu karty, z zachowaniem kontrastu WCAG AA i bezpiecznego łamania długiego tekstu bez przepełnienia na ekranach `375px`.

   - Zagęszczono odstępy w górnym pasku nawigacji dla przedziału `1024px–1199px` (`.topbar-inner` i `.topbar-nav` `gap: var(--space-12)`, `.topbar-link` `letter-spacing: 0.04em` oraz kompaktowe odstępy i rozmiar tekstu w `.topbar-actions`), dzięki czemu wszystkie pięć linków nawigacyjnych oraz akcje mieszczą się w jednej linii bez ucinania, zawijania ani poziomego przewijania, przy zachowaniu minimalnego rozmiaru obszarów dotykowych `44px` oraz nienaruszonego progu menu mobilnego `1023px`.

6. **Testy regresji i integracji UI dla nawigacji i sekcji `Pricing`** (`tests/landing-page-ui.test.tsx`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Zaktualizowano oczekiwania dotyczące kanonicznej listy linków nawigacyjnych (`NAV_LINKS`, `.topbar-nav`, `.footer-nav`, menu mobilnego), kolejności sekcji wewnątrz `<main>` (`pricing` pomiędzy `use-cases` a `contact`) oraz pełnej sekwencji nagłówków `h2` w dokumencie.

   - Dodano asercje weryfikujące odnośnik `Pricing` (`href="#pricing"`) w pasku nawigacji tuż po `Capabilities`, poprawne zamykanie otwartego menu mobilnego po kliknięciu linku `#pricing` oraz oznaczenie regionu dostępności (`role="region"`, `aria-labelledby="pricing-heading"`).

   - Dodano kompleksowy test sekcji `Pricing` sprawdzający trzy karty planów (`Starter`, `Pro`, `Enterprise`), listy 4–5 punktów z dekoracyjnymi ikonami SVG (`aria-hidden="true"`), nie-liczbowe placeholdery cen (`Price TBA`, `Custom`), natywne docelowe adresy i warianty linków CTA (`https://panel.asyncode.ai` oraz `#contact` z powiązaniem `aria-describedby` i bez `role="button"`) oraz reguły responsywnej siatki CSS (1 kolumna poniżej `1024px`, 3 kolumny od `1024px`).

7. **Kolorowe logo w nagłówku nawigacji oraz efekt cienia `drop-shadow`** (`src/App.tsx`, `src/styles/sections.css`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Podmieniono w nagłówku `src/App.tsx` ścieżki obrazów logo na kolorowe warianty `/assets/brand/asyncode-logo-color.svg` (`155×28`, `.topbar-logo-desktop`) oraz `/assets/brand/asyncode-mark-color.svg` (`23×28`, `.topbar-logo-mobile`), zachowując niezmienione atrybuty dostępności (`alt="asyncode.ai"`, `aria-label="asyncode.ai home"`), wymiary oraz zachowanie zamykania menu mobilnego.

   - Zastosowano w `src/styles/sections.css` zmienne cienia `filter: var(--logo-shadow)` dla kontenera `.topbar-brand` oraz `filter: var(--logo-shadow-scrolled)` w stanie przewiniętym `.topbar.is-scrolled .topbar-brand`, zapewniając czytelność kolorowego logo na półprzezroczystym pasku nawigacji bez modyfikacji samych plików SVG.

8. **Testy kolorowego logo, reguły strażnicze palety kolorów oraz budżet rozmiaru zasobów** (`tests/landing-page-ui.test.tsx`, `tests/project-setup.test.ts`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Zaktualizowano asercje logo w `tests/landing-page-ui.test.tsx`, weryfikując wyświetlanie w nagłówku kolorowych zasobów `/assets/brand/asyncode-logo-color.svg` (`155×28`) i `/assets/brand/asyncode-mark-color.svg` (`23×28`), zachowanie etykiety `aria-label="asyncode.ai home"` i zamykania menu mobilnego po kliknięciu `.topbar-brand`, obecność zmiennych i reguł CSS `drop-shadow` (`--logo-shadow`, `--logo-shadow-scrolled`) oraz pozostawienie monochromatycznego logo `/assets/brand/asyncode-logo-mono-white.svg` w stopce.

   - Zawężono strażnika palety barw heksadecymalnych w `tests/landing-page-ui.test.tsx`, dopuszczając kolory marki wyłącznie w `src/styles/tokens.css` (`#2f5bff`, `#5b7bff`) oraz w kolorowych wariantach logo `*-color.svg` (bez osadzonych filtrów SVG `<filter` / `drop-shadow`), przy utrzymaniu ścisłej palety monochromatycznej dla `src/styles/globals.css`, `src/styles/sections.css`, `public/favicon.svg` oraz monochromatycznych plików SVG.

   - Rozszerzono `tests/project-setup.test.ts` o weryfikację obecności i poprawności plików `public/assets/brand/asyncode-logo-color.svg` i `public/assets/brand/asyncode-mark-color.svg` oraz potwierdzenie, że ich łączny rozmiar nie przekracza 50 KB.

9. **Dekoracyjne wielowarstwowe tło gradientowe sekcji Hero** (`src/components/Hero.tsx`, `src/styles/sections.css`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Dodano modyfikator klasy `has-gradient` do elementu `<section id="hero">` w `src/components/Hero.tsx`, zachowując w pełni niezmienioną strukturę semantyczną, treść, akcje CTA oraz wizualizację `board.png`.

   - Zdefiniowano w `src/styles/sections.css` regułę `.section-hero.has-gradient` ze stałym ciemnym kolorem fallbacku (`background-color: #09090b` oraz `var(--hero-bg)`), lokalnym kontekstem warstw (`isolation: isolate`) i `overflow: hidden`, a także statyczny pseudoelement `::before` (`z-index: -1`, `pointer-events: none`, bez jakichkolwiek animacji) łączący teksturę szumu `var(--hero-noise)`, poziomy ciemny scrim `linear-gradient(90deg, ...)` zapewniający kontrast tekstu powyżej 4.5:1 (WCAG AA), głębię `radial-gradient` (`var(--hero-bg-start)`) oraz akcent `conic-gradient` (`var(--hero-bg-end)`), wraz z wygaszeniem górnej krawędzi przez `-webkit-mask-image` i `mask-image` zapobiegającym odcięciu pod paskiem nawigacji.

   - Ustawiono jawne pozycjonowanie warstwowe `.hero-visual` (`position: relative; z-index: 1`) oraz cień ramki `.hero-board-frame` (`box-shadow: var(--shadow-visual)`), utrzymując wyraźną separację wizualizacji ponad tłem gradientowym.

10. **Testy tła gradientowego sekcji Hero i reguł CSS** (`tests/landing-page-ui.test.tsx`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Dodano w `tests/landing-page-ui.test.tsx` asercję obecności selektora `.section-hero.has-gradient` na sekcji `section#hero`, zachowując wszystkie dotychczasowe asercje treści, przycisków CTA, paska architektury i wizualizacji `board.png` w Hero bez zmian.

   - Dodano weryfikację reguł CSS w `src/styles/sections.css` i tokenów w `src/styles/tokens.css` dla `.section-hero.has-gradient` oraz `.section-hero.has-gradient::before`: stały kolor fallbacku (`#09090b` i `var(--hero-bg)`), `isolation: isolate`, warstwy `var(--hero-noise)`, `linear-gradient`, `radial-gradient` (`var(--hero-bg-start)`) i `conic-gradient` (`var(--hero-bg-end)`), maskowanie górnej krawędzi (`-webkit-mask-image` / `mask-image`), pozycjonowanie `.hero-visual` (`z-index: 1`) i ramki `.hero-board-frame` (`box-shadow: var(--shadow-visual)`), a także całkowity brak animacji (`animation`, `transition`, `@keyframes`) w regułach tła hero.

   - Zastąpiono dawny globalny zakaz `radial-gradient` strażnikiem potwierdzającym, że w `src/styles/globals.css` nie występują żadne gradienty, a w `src/styles/sections.css` funkcje `linear-gradient`, `radial-gradient` i `conic-gradient` występują wyłącznie w regułach `.section-hero`.

11. **Aktualizacja kanonicznego briefu strony docelowej** (`docs/landing-page-brief.md`, `specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Zapisano w `docs/landing-page-brief.md` dwa zatwierdzone wyjątki od ścisłej palety monochromatycznej dla kolorów marki (`#2F5BFF` / `#5B7BFF`): kolorowe logo w nagłówku nawigacji (`/assets/brand/asyncode-logo-color.svg` na desktopie i `/assets/brand/asyncode-mark-color.svg` na mobile z efektem `drop-shadow` w CSS) oraz statyczne dekoracyjne tło gradientowe sekcji Hero (`.section-hero.has-gradient` z warstwami szumu data-URI, ciemnego scrimu, gradientu radialnego i stożkowego na bazie zmiennych z `src/styles/tokens.css` oraz ze stałym fallbackiem `#09090B`), przy zachowaniu pełnej monochromatyczności wszystkich pozostałych elementów (w tym logo w stopce, faviconu, przycisków i kart).

   - Zaktualizowano specyfikację nawigacji (górny pasek oraz stopka) o link `Pricing` (`#pricing`) umieszczony po `Capabilities` oraz dodano opis sekcji `Section 7B: Pricing (#pricing)` z trzema planami (`Starter`, `Pro`, `Enterprise`), docelowym angielskim copy, punktami funkcjonalności i akcjami CTA (`Get started` do `https://panel.asyncode.ai` w tej samej karcie oraz `Book a live demo` do `#contact`).

   - Odnotowano w sekcji Pricing oraz w Factual Guardrails, że ceny w sekcji `#pricing` pozostają nie-liczbowymi placeholderami (`Price TBA`, `Custom`) do czasu ostatecznego potwierdzenia cennika.

12. **Końcowa weryfikacja jakości, responsywności i audytu Lighthouse** (`specs/249-kolorowe-logo-w-nawigacji-link-i-sekcja/tasks.md`)

   - Uruchomiono pełny zestaw testów jednostkowych i integracyjnych (`npm test`: 2 pliki testowe, 12 testów zakończonych sukcesem), kontrolę typów TypeScript (`npm run typecheck` — `tsc --noEmit` bez błędów) oraz produkcyjny build aplikacji (`npm run build` — `vite build` zakończony powodzeniem).

   - Zweryfikowano na żywym podglądzie produkcyjnym (`vite preview` + Headless Chromium / Playwright) układy dla szerokości `375px`, `768px`, `1024px` i `1440px`: poprawny przełącznik kolorowego logo (mobile `23×28` dla `< 640px`, desktop `155×28` od `640px`), brak poziomego przepełnienia dokumentu i paska `.topbar-inner` (wszystkie 5 linków nawigacyjnych mieszczą się w jednej linii od `1024px`), responsywną siatkę `.pricing-grid` (1 kolumna przy `375px` i `768px`, 3 kolumny przy `1024px` i `1440px`), poprawny offset kotwicy `#pricing` (`scroll-margin-top: 64px`), widoczny obrys `:focus-visible` (`2px solid #ffffff`) na akcjach CTA oraz warstwy tła `.section-hero.has-gradient` z zachowaniem kontrastu WCAG AA.

   - Przeprowadzono audyt Lighthouse na serwerze podglądu produkcyjnego, uzyskując maksymalne wyniki we wszystkich wymaganych kategoriach (powyżej progu 90): **Performance: 100**, **Accessibility: 100**, **Best Practices: 100**.
