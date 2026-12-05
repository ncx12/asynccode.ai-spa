Problem
W sekcji Adaptive Cost Engine tło z niebieskimi odblaskami jest zbyt płaskie: brak wyraźnie jaśniejszego środka plam, a niebieski akcent jest niewystarczająco „żywy”, szczególnie w ciemnym motywie. Jednocześnie istniejące testy kontraktu CSS pinują wartości tokenów i bazowe gradienty w .cost-backdrop-motion, więc nie można ich zmieniać.

Business Invariants / Edge Cases
- Nie modyfikujemy tokenów --cost-glare-* ani bazowych gradientów w regule .section-cost-engine .cost-backdrop-motion (muszą pozostać 2 radial-gradient z tymi samymi stopami) — testy muszą przejść bez zmian.
- Zostają: pozycje/rozmiary plam, maska kropek, scroll parallax, reguła mobilna (×0.75), forced-colors i prefers-reduced-motion.
- Czytelność (WCAG AA) tekstu i kart musi pozostać zachowana w obu motywach.
- Zmiany ograniczamy do nakładek pseudo-elementów .cost-backdrop-motion::before/::after (bez nowych elementów w DOM i bez inline-style), tak by nie wpływać na selektory sprawdzane w testach.

Proponowane rozwiązanie (Delta)
- Wzmocnienie niebieskiego i „rdzenia” odblasków osiągamy przez dodanie dodatkowej warstwy radial-gradient na pseudo-elementach .cost-backdrop-motion::before oraz ::after, maskowanych istniejącym --cost-dot-mask.
- Nowa warstwa: jasny, bardziej nasycony rdzeń (color-mix z var(--color-accent-brand)) przechodzący płynnie w var(--cost-glare-tint), a dalej w transparent — bez twardych krawędzi.
- Sterowanie natężeniem:
  - Definiujemy lokalny CSS var --cost-glare-core-boost (np. 26% w dark), który w motywie jasnym obniżamy (np. 18%), by efekt był „łagodniejszy”.
  - Wspólny var --cost-core-layer-opacity kontroluje krycie pseudo-elementów i jest tłumiony w mobile (×0.75), aby zachować spójność z regułą bazowej warstwy.
- Nie zmieniamy istniejących dwóch bazowych gradientów w .cost-backdrop-motion (background-image pozostaje identyczny), więc testy kontraktu CSS pozostają stabilne.

Concrete QA Scenarios
1) Wizualnie (dark): centrum obu plam (A i B) wyraźnie najjaśniejsze, zauważalnie mocniejszy niebieski; przejścia miękkie, bez bandingu i bez zmiany pozycji/rozmiarów.
2) Wizualnie (light): efekt widoczny, lecz łagodniejszy niż w dark (mniejszy boost). Brak utraty kontrastu na tekście/kartach.
3) Motion/Parallax: przy przewijaniu brak nowych transform/animacji; nadal tylko translate3d w media query dla .cost-backdrop-motion.
4) Forced colors: backdrop znika jak dotąd (display:none na .cost-backdrop), pseudo-elementy też niewidoczne — brak regresji dostępności.
5) Mobile: intensywność całości i warstw pseudo-elementów spada o ~25% (×0.75), zgodnie z istniejącą regułą sekcji.
6) Testy repo: wszystkie istniejące testy przechodzą; szczególnie:
   - tokens.css: niezmienione wartości --cost-glare-tint/--cost-glare-dot/--cost-glare-opacity.
   - sections-flow.css: selektor .section-cost-engine .cost-backdrop-motion nadal zawiera dokładnie 2 radial-gradient ze stałymi stopami (26% / 70%).

[UI_SCOPE: MINOR]
