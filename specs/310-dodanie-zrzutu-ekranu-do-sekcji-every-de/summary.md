Wdrożyłem rozwiązanie dla zadania „Dodanie zrzutu ekranu do sekcji „Every decision, diff, and cent accounted for””:

### Co zostało naprawione i dodane

1. **Zasób graficzny i komponent `ProductVisuals`** (`public/assets/img/telemetry-decisions.png`, `src/components/ProductVisuals.tsx`, `src/styles/sections.css`)
   - Skopiowano dostarczony zrzut ekranu do `public/assets/img/telemetry-decisions.png` (2588×1774 PNG).
   - Wewnątrz `section#telemetry` (bezpośrednio po `<header className="section-header">` i przed `<ul className="telemetry-grid">`) osadzono graficzny kafelek `<figure className="visuals-figure">` z `<div className="visuals-frame">` i `<img className="visuals-img" ... />` bez `<figcaption>`, nakładki tekstowej ani stylów inline.
   - Ustawiono wymagane atrybuty dostępności i wydajności: `aria-label` oraz `alt` na `„Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai”`, `width={2588}`, `height={1774}`, `loading="lazy"`, `decoding="async"`.
   - Rozszerzono regułę `.visuals-figure` w `src/styles/sections.css` o `margin-bottom: var(--space-24)` dla zachowania spójnego rytmu pionowego i responsywności.

2. **Testy regresyjne** (`tests/sales-sections.test.tsx`)
   - Rozszerzono blok `describe('#telemetry')` o test weryfikujący istnienie pliku `public/assets/img/telemetry-decisions.png`, obecność `figure.visuals-figure` z dokładnym `aria-label`, renderowanie `img.visuals-img` z odpowiednimi atrybutami (`src`, `alt`, `width`, `height`, `loading`, `decoding`) oraz brak `<figcaption>` i tekstu nakładkowego wewnątrz figury.
