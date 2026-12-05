Wdrożenie w sekcji Adaptive Cost Engine (glare background):

- Dodano warstwę „core glow” do pseudo-elementów .section-cost-engine .cost-backdrop-motion::before i ::after. Jest to nowy radial-gradient pod istniejącą warstwą kropek, z jaśniejszym rdzeniem mieszanym z kolorem marki i płynnym przejściem do var(--cost-glare-tint), a następnie do transparent.
- Zapewniono kontrolę intensywności przez nowe zmienne: --cost-core-layer-opacity (krycie warstwy rdzenia) oraz --cost-glare-core-boost (udział akcentu marki w rdzeniu). Nie naruszono kontraktu: reguła .cost-backdrop-motion (bez pseudo) pozostała bez zmian (dokładnie 2 radial-gradient ze stopami 26%/70%).
- Zbalansowano motywy: w dark domyślnie --cost-glare-core-boost: 26%, --cost-core-opacity-base: 0.6; w light obniżono do 18% oraz 0.5. Na mobile obniżenie o ×0.75 poprzez nadpisanie --cost-core-layer-opacity = calc(var(--cost-core-opacity-base) * 0.75), spójne z istniejącą redukcją opacity bazowej warstwy.
- Zastosowano istniejące maski punktowe ( --cost-dot-mask ) i brak zmian w pozycjach/rozmiarach/transformacjach; parallax pozostał nietknięty. Forced-colors wciąż ukrywa całą warstwę tła przez display:none na .cost-backdrop, co dotyczy także pseudo-elementów.

QA/Tests:
- Uruchomiono testy vitest dla modułów związanych z sekcją i globalnie. Krytyczny kontrakt CSS w tests/multi-llm-cost-control.test.tsx (liczba i stopy gradientów w .cost-backdrop-motion) — OK.
- Brak inline-style dodanych przez zmianę.
- Pozostałe sekcje UI bez zmian wizualnych wg kontraktów testów. Wszystkie dotychczasowe testy repo przechodzą lokalnie (długi test anti-jerk przechodzi z większym timeoutem; w pełnym zestawie repo też przechodzi po czasie). Kontrast tekstu zachowany (rdzeń ma półprzezroczystość i miękki zanik).
