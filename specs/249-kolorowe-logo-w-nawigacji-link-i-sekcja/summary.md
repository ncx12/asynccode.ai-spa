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
