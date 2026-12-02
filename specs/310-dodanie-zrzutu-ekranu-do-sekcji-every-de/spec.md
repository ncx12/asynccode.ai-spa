# Specyfikacja: Dodanie zrzutu ekranu do sekcji „Every decision, diff, and cent accounted for”

- **Branch**: `310-dodanie-zrzutu-ekranu-do-sekcji-every-de`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem i cel
Sekcja `section#telemetry` w `src/components/ProductVisuals.tsx` (nagłówek H2: „Every decision, diff, and cent accounted for.”) prezentuje metryki rozliczalności, ale obecnie nie wyświetla rzeczywistego zrzutu ekranu produktu. Należy dodać dostarczony zrzut ekranu (`.sfaas-attachments/zrzut-ekranu-1.png`, 2588×1774 PNG) jako czysty, responsywny graficzny tile bez nakładki tekstowej, spójny ze stylem kart i ramek w tej sekcji.

## Wymagania funkcjonalne (Delta)
- **FR-001 (Zasób graficzny)**: Skopiować `.sfaas-attachments/zrzut-ekranu-1.png` do `public/assets/img/telemetry-decisions.png` (nie commitować katalogu `.sfaas-attachments/`).
- **FR-002 (Osadzenie w istniejącej sekcji)**: Wstawić zrzut ekranu w `src/components/ProductVisuals.tsx` wewnątrz istniejącej sekcji `section#telemetry` (istniejący nagłówek `h2#telemetry-heading` pozostaje bez zmian), bezpośrednio pod `<header className="section-header">` i nad siatką `.telemetry-grid`, używając istniejących klas `.visuals-figure`, `.visuals-frame` i `.visuals-img`.
- **FR-003 (Brak nakładki tekstowej)**: Obraz renderowany jest wyłącznie jako czysty graficzny tile — bez `<figcaption>`, badge'y ani nakładek tekstowych na obrazie.
- **FR-004 (Dostępność / ARIA i wydajność)**:
  - `figure.visuals-figure` posiada `aria-label="Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai"`.
  - `img.visuals-img` posiada `src="/assets/img/telemetry-decisions.png"`, `alt="Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai"`, `width={2588}`, `height={1774}`, `loading="lazy"`, `decoding="async"`.
- **FR-005 (Spójność wizualna i RWD)**: Zachować istniejący wygląd ramki (`.visuals-frame`: `border`, `border-radius: var(--radius-lg)`, `box-shadow: var(--shadow-visual)`, `overflow: hidden`) oraz dodać odstęp dolny na `.visuals-figure` (`margin-bottom: var(--space-24)`), bez stylów inline (`[style]`), bez nagłówków `h4–h6` i bez poziomego przepełnienia na mobile/tablet/desktop.

## Inwarianty biznesowe i brzegowe
- Istniejąca struktura sekcji `#telemetry` (6 metryk `.telemetry-metric`, 4 chipy `.telemetry-breakdown-chip`, 2 karty `.showcase-callout-card`, karta `.telemetry-roadmap`, nota `.showcase-credibility`) oraz brak `board.png` w `#telemetry` pozostają nienaruszone.
- Brak stylów inline (`[style]`) oraz brak elementów `h4–h6` w całym `App` (egzekwowane przez testy regresyjne).
- Obraz zachowuje proporcje (`width: 100%; height: auto; display: block`) oraz deklaruje naturalne wymiary `2588×1774` (ochrona przed CLS).

## Konkretne scenariusze QA
1. **Renderowanie i ścieżka pliku**: `section#telemetry` zawiera `figure.visuals-figure` z `div.visuals-frame > img.visuals-img[src="/assets/img/telemetry-decisions.png"]`, plik istnieje w `public/assets/img/telemetry-decisions.png`, a w sekcji nadal nie ma `board.png`.
2. **Dostępność i brak nakładki**: `figure.visuals-figure` ma `aria-label`, a `img.visuals-img` ma `alt` równe dokładnie `Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai`; w obrębie `figure.visuals-figure` nie ma `<figcaption>` ani tekstu nakładkowego.
3. **Regresja i RWD (checklista wizualna dla recenzenta)**: Zweryfikować w przeglądarce brak obcięcia/przepełnienia na 375px, 768px i 1280px oraz spójność obramowania i cienia w trybie dark i light.
