Wdrożyłem rozwiązanie dla zadania „Kolorowe logo w nawigacji, link i sekcja Pricing, gradientowe tło hero”:

### Co zostało naprawione i dodane

1. **Tokeny projektowe i zmienne CSS marki, tła hero oraz cieni logo** (`src/styles/tokens.css`)

   - Dodano zmienne kolorów marki `--brand-primary` (`#2f5bff`) oraz `--brand-accent` (`#5b7bff`) jako jedyne kanoniczne źródło barw akcentowych w arkuszach stylów.

   - Dodano zmienne tła i warstw dekoracyjnych sekcji Hero: `--hero-bg` (`#09090b`), `--hero-bg-start` (`rgba(47, 91, 255, 0.3)`), `--hero-bg-end` (`rgba(91, 123, 255, 0.16)`) oraz `--hero-noise` (lekka tekstura SVG data-URI `feTurbulence` poniżej 1 KB z `opacity='0.06'` i zakodowanym `%23`).

   - Dodano zmienne cienia poprawiające czytelność kolorowego logo w nawigacji: `--logo-shadow` oraz `--logo-shadow-scrolled`.
