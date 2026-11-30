Wdrożyłem rozwiązanie dla zadania „asyncode.ai landing: EN technical refresh per /docs/landing-page-brief.md + enforce Designer opus-5-5 (CLI) + login link to panel.asyncode.ai”:

### Co zostało naprawione i dodane

1. **Kanoniczna nawigacja i kotwice sekcji** (`src/constants/navigation.ts`)

   - Zaktualizowano tablicę `NAV_LINKS`, zastępując polskie etykiety docelowymi angielskimi pozycjami nawigacji z briefu oraz kontraktu UI/UX (`ui-spec.md`): `How it works` (`#how`), `Capabilities` (`#capabilities`), `Comparison` (`#comparison`) oraz `Use cases` (`#use-cases`).

   - Zachowano interfejs `NavLinkItem` oraz pojedyncze źródło prawdy współdzielone przez górny pasek nawigacji (`src/App.tsx`) i stopkę (`src/components/Footer.tsx`).
