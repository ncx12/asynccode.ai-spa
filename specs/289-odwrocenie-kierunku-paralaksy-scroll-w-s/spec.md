# Spec 289: Odwrócenie kierunku paralaksy scroll w sekcji „Not a black-box coder”

## Kontekst
Sekcja `#capabilities` (`src/components/USP.tsx`, nagłówek „Not a black-box coder. An auditable engineering pipeline.”) używa `useScrollParallax` z `AUDIT_GRID_SCROLL_PARALLAX_PX` (96 px) na warstwie `.audit-grid-backdrop`. Obecnie tło przesuwa się względem treści w dół przy scrollowaniu w dół.

## User Stories
- **US1**: Jako odwiedzający stronę, przewijając w dół, chcę aby siatka tła sekcji przesuwała się do góry względem otaczającej treści.

## Functional Requirements
- **FR-001**: Kierunek przesunięcia `.audit-grid-backdrop` w sekcji USP zostaje odwrócony (znak przesunięcia zmieniony na przeciwny).
- **FR-002**: Amplituda (±96 px), czas wygładzania, progi, warunki aktywacji (IntersectionObserver, `prefers-reduced-motion`) i layout pozostają bez zmian.
- **FR-003**: Pozostałe efekty paralaksy (`TheShift` — `SHIFT_GLOW_SCROLL_PARALLAX_PX`, `HowItWorks` — `HOW_GRID_SCROLL_PARALLAX_PX`) nie zmieniają zachowania.
- **FR-004**: Zmiana nie wymaga modyfikacji wspólnego hooka `useScrollParallax` ani `computeScrollParallaxOffset`.

## Kryteria akceptacji
- Przewijanie strony w dół powoduje przesunięcie tła sekcji USP do góry względem treści.
- Testy CSS-contract (`tests/audit-pipeline.test.tsx`, `tests/scroll-parallax.test.tsx`) odzwierciedlają nowy kontrakt; pozostałe testy przechodzą bez zmian.

## Ręczna weryfikacja (checklista dla człowieka, poza zadaniami Developera)
- [ ] Na desktopie przewinąć do sekcji „Not a black-box coder” i potwierdzić, że siatka tła unosi się względem tekstu/kart przy scrollu w dół.
- [ ] Sprawdzić, że sekcje „How it works” i glow w sekcji 2 zachowują dotychczasowy kierunek.
- [ ] Z włączonym `prefers-reduced-motion: reduce` potwierdzić brak ruchu tła.

[UI_SCOPE: MINOR]
