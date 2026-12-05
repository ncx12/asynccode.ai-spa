# Feature 385: Favicon — biało-niebieski sygnet asyncode

## Cel
Zastąpienie monochromatycznego favicon sygnetem marki asyncode w wariancie biało-niebieskim (`#FFFFFF` łuk + `#5B7BFF` linia).

## Zakres (FR)
- **FR-001**: `public/favicon.svg` zawiera dokładnie zawartość `public/assets/brand/asyncode-mark-white.svg` (biały łuk `#FFFFFF`, niebieska linia `#5B7BFF`), bez wariantu ciemnego (`prefers-color-scheme`) i bez `#09090B`.
- **FR-002**: `index.html` — `<link rel="alternate icon">` wskazuje `/assets/brand/asyncode-mark-white.svg` zamiast `asyncode-mark-mono-black.svg`.
- **FR-003**: Testy `tests/project-setup.test.ts` i `tests/landing-page-ui.test.tsx` zaktualizowane: asercje oczekują palety biało-niebieskiej zamiast jej wykluczania oraz wariantu `mark-white` zamiast `mark-mono-black`.
- **FR-004**: `docs/landing-page-brief.md` (linie 33 i 294) — favicon wyłączony z listy monochromatycznych elementów i dopisany jako wyjątek kolorystyczny marki.
- **FR-005**: Pliki `*-color.svg` oraz pozostałe logotypy pozostają bez zmian.

## Kryteria akceptacji
- `public/favicon.svg` zawiera `#FFFFFF` i `#5B7BFF`.
- `index.html` nie zawiera `asyncode-mark-mono-black.svg`.
- `vite build` kończy się sukcesem; `dist/favicon.svg` i `dist/assets/brand/asyncode-mark-white.svg` istnieją.
- Pełny zestaw testów (`vitest`) przechodzi.

## Ręczna checklista QA (dla człowieka, poza pipeline'em)
- Karta przeglądarki (Chrome, Firefox, Safari) na jasnym i ciemnym motywie: biały łuk jest czytelny na tle karty.
- Ikona ładuje się bez błędu 404 w zakładce Network DevTools.
- Zakładka na urządzeniu mobilnym / w ikonach zakładek iOS — kontrast sygnetu.
