Wdrożyłem rozwiązanie dla zadania „Hero: animowana siatka kropek nad gradientem (subtelny dryf, prefers-reduced-motion)”:

### Co zostało naprawione i dodane

1. **Tokeny Design Systemu dla siatki kropek Hero** (`src/styles/tokens.css`)
   - Dodano zmienną `--hero-dots` z osadzonym inline data-URL SVG (`24×24`, `<circle cx='12' cy='12' r='1.25' fill='white' fill-opacity='0.2'/>`), wykorzystującą słowo kluczowe `white` w celu zachowania higieny palety kolorów hex oraz braku dodatkowych żądań sieciowych.
   - Dodano zmienną `--hero-dots-size: 24px` określającą skalarny wymiar pojedynczego kafla siatki (zgodny z siatką `8px` i reużywany w kalkulacji klatek kluczowych animacji).
   - Dodano zmienną `--hero-dots-speed: 28s` definiującą czas pełnego cyklu powolnego dryfu siatki kropek (w wymaganym przedziale 25–30 s).
