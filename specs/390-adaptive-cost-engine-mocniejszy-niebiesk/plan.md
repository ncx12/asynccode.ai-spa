Zakres zmian w plikach (delta, bez naruszenia kontraktów testów):
- src/styles/sections-flow.css
  • Edycja wyłącznie pseudo-elementów .section-cost-engine .cost-backdrop-motion::before i ::after.
  • Dodanie nowej warstwy tła (background-image) z rdzeniem: dodatkowy radial-gradient z jaśniejszym środkiem i miękkim zanikiem, maskowany istniejącymi --cost-dot-mask.
  • Wprowadzenie lokalnych zmiennych: --cost-core-layer-opacity oraz --cost-glare-core-boost; dopasowanie wartości w trybie jasnym oraz na mobile (×0.75) w istniejących media-query.
  • Zachowanie bez zmian reguły .section-cost-engine .cost-backdrop-motion (dokładna liczba 2 gradientów i ich stopy 26%/70%).

Kontrakt Before -> After
- Before: pseudo-elementy posiadają pojedynczą warstwę punktową (radial-gradient(circle, var(--cost-glare-dot) 0.8px, transparent 1.2px)) z maską.
- After: pseudo-elementy wciąż zawierają warstwę punktową ORAZ dodatkową, pod spodem, warstwę „core glow” (radial-gradient z mocniejszym centrum):
  • order: background-image: [core layer], [dots layer];
  • kolory: color-mix(in srgb, var(--color-accent-brand) var(--cost-glare-core-boost), #0000) → var(--cost-glare-tint) → transparent;
  • przezroczystość kontrolowana przez --cost-core-layer-opacity.
- tokens.css pozostaje bez zmian, aby tests/multi-llm-cost-control.test.tsx nie złamał kontraktu na --cost-glare-tint/--cost-glare-dot/--cost-glare-opacity.

Test impact
- Brak zmian w selektorze .section-cost-engine .cost-backdrop-motion ani w jego background-image — test „uses the same brand-colored stops...” pozostaje zielony.
- Dodatkowe warstwy pojawiają się tylko w ::before/::after, które nie są asercyjnie parsowane w testach.
- WCAG: rdzeń jaśniejszy, ale półprzezroczysty i maskowany — tekst i karty zachowują AA.
