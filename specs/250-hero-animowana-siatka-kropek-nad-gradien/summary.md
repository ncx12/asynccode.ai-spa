Wdrożyłem rozwiązanie dla zadania „Hero: animowana siatka kropek nad gradientem (subtelny dryf, prefers-reduced-motion)”:

### Co zostało naprawione i dodane

1. **Tokeny Design Systemu dla siatki kropek Hero** (`src/styles/tokens.css`)
   - Dodano zmienną `--hero-dots` z osadzonym inline data-URL SVG (`24×24`, `<circle cx='12' cy='12' r='1.25' fill='white' fill-opacity='0.2'/>`), wykorzystującą słowo kluczowe `white` w celu zachowania higieny palety kolorów hex oraz braku dodatkowych żądań sieciowych.
   - Dodano zmienną `--hero-dots-size: 24px` określającą skalarny wymiar pojedynczego kafla siatki (zgodny z siatką `8px` i reużywany w kalkulacji klatek kluczowych animacji).
   - Dodano zmienną `--hero-dots-speed: 28s` definiującą czas pełnego cyklu powolnego dryfu siatki kropek (w wymaganym przedziale 25–30 s).

2. **Warstwa pseudo-elementu `::after` i animacja dryfu siatki kropek** (`src/styles/sections.css`)
   - Bezpośrednio po regule `.section-hero.has-gradient::before` (bez poprzedzającego komentarza CSS) dodano regułę `.section-hero.has-gradient::after` z pozycjonowaniem absolutnym (`inset: 0`, `z-index: -1`, `pointer-events: none`), powtarzanym tłem `var(--hero-dots)` o rozmiarze `var(--hero-dots-size)`, trybem mieszania `mix-blend-mode: screen`, kryciem `opacity: 0.6` oraz górną maską zanikania (`-webkit-mask-image` i `mask-image: linear-gradient(180deg, transparent 0%, #000000 96px)`).
   - Dodano definicję `@keyframes heroDotsDrift` przesuwającą `background-position` liniowo po przekątnej od `0 0` do `calc(var(--hero-dots-size) * 4) calc(var(--hero-dots-size) * 4)` w pętli `var(--hero-dots-speed) linear infinite`, bez modyfikacji `src/components/Hero.tsx` ani struktury DOM.

3. **Obsługa dostępności `prefers-reduced-motion` dla siatki kropek** (`src/styles/sections.css`)
   - Po regule bazowej `.section-hero.has-gradient::after` oraz `@keyframes heroDotsDrift` dodano blok `@media (prefers-reduced-motion: reduce)`, który dla `.section-hero.has-gradient::after` wyłącza animację (`animation: none`) i obniża krycie wzoru do `opacity: 0.4`.

4. **Aktualizacja briefu dokumentacyjnego landing page** (`docs/landing-page-brief.md`)
   - Zaktualizowano opisy tła sekcji Hero (linie 33, 54 i 253), precyzując dwuwarstwową architekturę `.section-hero.has-gradient`: statyczną warstwę `::before` (inline data-URI noise, ciemny scrim oraz tokenowe gradienty radialne/stożkowe nad fallbackiem `#09090B`) oraz warstwę `::after` z półprzezroczystą białą siatką kropek SVG (`--hero-dots`, `--hero-dots-size: 24px`, `mix-blend-mode: screen`, `opacity: 0.6`, górna maska zanikania 96px), która powoli dryfuje po przekątnej w cyklu `28s` (`--hero-dots-speed`) i przechodzi w stan statyczny (`animation: none`, `opacity: 0.4`) przy `prefers-reduced-motion: reduce`, zachowując kontrast tekstu `>= 4.5:1`.
4. **Testy regresyjne CSS dla siatki kropek w sekcji Hero** (`tests/landing-page-ui.test.tsx`)
   - Rozszerzono blok testowy „Hero gradient rules” (wraz z jego komentarzem opisowym) o asercje weryfikujące trzy tokeny (`--hero-dots` jako data-URL SVG z `circle`, `--hero-dots-size` oraz `--hero-dots-speed` w zakresie 25–30 s).
   - Dodano asercje potwierdzające obecność wszystkich deklaracji warstwy `.section-hero.has-gradient::after` (zgodnie z FR-002–FR-005), klatek kluczowych `@keyframes heroDotsDrift` opartych na `background-position` oraz reguły `@media (prefers-reduced-motion: reduce)` z `animation: none` i `opacity: 0.4`, przy jednoczesnym zachowaniu zakazu animacji na regule głównej `.section-hero.has-gradient` i `.section-hero.has-gradient::before`.
