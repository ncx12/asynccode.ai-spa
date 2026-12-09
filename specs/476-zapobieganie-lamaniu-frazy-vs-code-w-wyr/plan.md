# Plan 476: Nierozdzielna fraza „VS Code” w #hero

## Analiza (Code Graph)
- `src/components/Hero.tsx` (77 linii, hub nieistotny): jedyny konsument to `src/App.tsx`; brak wpływu na inne moduły.
- Styl `.hero-lead .hero-lead-highlight` w `src/styles/sections.css` (ok. L1077) – istniejąca reguła, do rozszerzenia.
- Test `tests/landing-page-ui.test.tsx` (ok. L1548) sprawdza `textContent` wyróżnienia – zachowany dzięki zachowaniu tekstu.
- Reuse: w projekcie istnieją już reguły `white-space: nowrap` (np. `differentiators.css`), ale żadna nie dotyczy tej frazy – nowa, wąska reguła w tym samym bloku CSS.

## Decyzja
1. W `Hero.tsx` owinąć wyłącznie tekst „VS Code” w `<span className="hero-lead-nowrap">VS Code</span>` (zero zmian treści w `textContent`).
2. W `sections.css` dodać po `.hero-lead .hero-lead-highlight`:
   `.hero-lead .hero-lead-nowrap { white-space: nowrap; }`
   Bez zmiany `font-weight`, koloru ani rozmiarów.
3. Test: rozszerzyć istniejący przypadek w `tests/landing-page-ui.test.tsx` o asercję `querySelector('.hero-lead-nowrap')` z tekstem „VS Code”.

## Ryzyka
- Brak – `nowrap` na ~7 znakach nie wymusi przepełnienia nawet na 320px.
- Nie dodajemy zależności ani nowych plików; plik CSS i komponent są małe (poniżej progu 800 linii).
