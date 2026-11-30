# Feature Specification: Hero: animowana siatka kropek nad gradientem

**Branch**: `250-hero-animowana-siatka-kropek-nad-gradien` | **Date**: 2026-11-30 | **Status**: Ready

## Cel

Dodać do sekcji hero subtelną, półprzezroczystą siatkę kropek z powolnym dryfem po skosie, nad istniejącym gradientem. Zmiana wyłącznie w CSS (oraz w testach i briefie, które opisują obecne tło jako statyczne).

## User Stories

### US1 (P1): Subtelna animowana siatka kropek
Jako odwiedzający widzę na desktopie i mobile delikatny wzór kropek, który powoli dryfuje i nie przeszkadza w czytaniu.

**Scenariusze akceptacji**
1. Po otwarciu strony kropki są widoczne nad gradientem, pod tekstem, CTA i obrazem.
2. Ruch jest ciągły i liniowy po skosie; cykl trwa 28 s, a pętla nie ma widocznego skoku ani migotania.
3. Górna krawędź siatki zanika tak samo jak gradient (pierwsze 96px).
4. Kropki nie przechwytują kliknięć ani zaznaczania tekstu.

### US2 (P1): Dostępność i wydajność
Jako użytkownik wrażliwy na ruch dostaję statyczny wzór, a każdy odwiedzający zachowuje czytelność i szybkość strony.

**Scenariusze akceptacji**
1. Przy `prefers-reduced-motion: reduce` siatka się nie porusza i ma `opacity: 0.4`.
2. Kontrast tekstu na tle hero wynosi co najmniej 4.5:1, także na środku kropki.
3. Nie pojawiają się nowe żądania sieciowe; LCP i CLS nie pogarszają się.

## Wymagania funkcjonalne

- **FR-001**: `src/styles/tokens.css` definiuje `--hero-dots` (data-URL SVG z jednym okręgiem), `--hero-dots-size` i `--hero-dots-speed`.
- **FR-002**: `.section-hero.has-gradient::after` renderuje siatkę: `background-image: var(--hero-dots)`, `background-size: var(--hero-dots-size)`, `background-repeat: repeat`, `mix-blend-mode: screen`, `opacity: 0.6`.
- **FR-003**: Animacja `heroDotsDrift var(--hero-dots-speed) linear infinite` przesuwa tło po skosie o całkowitą wielokrotność kafla.
- **FR-004**: `::after` ma tę samą maskę co `::before`, wraz z wariantem `-webkit-`.
- **FR-005**: `::after` leży nad `::before` i pod treścią, z `pointer-events: none`.
- **FR-006**: W trybie reduced motion: `animation: none` i `opacity: 0.4`.
- **FR-007**: Bez zmian w `src/components/Hero.tsx`, strukturze DOM i zależnościach.
- **FR-008**: Testy i `docs/landing-page-brief.md` odzwierciedlają nowe zachowanie.

## Kryteria sukcesu

- **SC-001**: Wzór widoczny przy szerokościach 375px i 1440px, bez migotania.
- **SC-002**: Kontrast >= 4.5:1 (WCAG AA) dla najsłabszego tekstu hero.
- **SC-003**: Zero nowych żądań; CLS bez zmian; LCP bez mierzalnej regresji.
- **SC-004**: `npm test`, `npm run typecheck` i `npm run build` przechodzą.

## Poza zakresem

Zmiany gradientu, szumu, treści i układu hero; JavaScript; canvas; sterowanie animacją przez użytkownika.

## Założenia

- Cykl 28 s (z zakresu 25–30 s).
- Kropki są białe, więc paleta marki i strażnik kolorów hex pozostają bez zmian.
- Dekoracyjny, bardzo wolny dryf jest wyłączany ustawieniem systemowym. Brief nie wymaga osobnego przycisku pauzy; WCAG 2.2.2 (Pause, Stop, Hide) formalnie dotyczy ruchu dłuższego niż 5 s, więc sam `prefers-reduced-motion` może nie spełniać tego kryterium. Jest to świadome ograniczenie zakresu zgłoszenia.
