# Feature Spec: Sekcja Comparison — odblask pod tabelą prześwitujący przez komórki

- **Branch**: `401-sekcja-comparison-odblask-pod-tabela-prz`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem
Tabela porównawcza w sekcji `#comparison` (`src/components/Comparison.tsx`, `.comparison-table-wrap`) jest obecnie płaską siatką z nieprzezroczystymi tłami (`var(--color-bg-card)`, `var(--color-bg-soft)`, `var(--color-bg-card-hover)` w `thead th`, `.comparison-asyncode` oraz w mobilnym układzie kart). Brakuje jej spójnego z resztą strony (np. `#the-shift`, `#cost-control`) ambientowego odblasku brandowego umieszczonego pod tabelą i delikatnie prześwitującego przez wszystkie komórki.

## Wymagania i niezmienniki (Business Invariants / Edge Cases)
- **FR-001 (Warstwa odblasku pod tabelą)**: Wewnątrz `.comparison-table-wrap` istnieje dekoracyjna warstwa odblasku (`.comparison-table-wrap::before`) z `position: absolute`, `z-index: 0` i `pointer-events: none`, umieszczona pod `.comparison-table` (`position: relative; z-index: 1`) w izolowanym kontekście stosu (`isolation: isolate`), bez modyfikacji struktury semantycznej tabeli i bez dodawania inline `[style]`.
- **FR-002 (Półprzezroczyste powierzchnie komórek)**: Komórki tabeli (`td`, `tbody th`, `thead th`, `.comparison-asyncode`) oraz mobilne karty (`tbody tr`, `tbody th`, `tbody td.comparison-asyncode`) korzystają z półprzezroczystych tokenów (`color-mix` / alpha), aby odblask był widoczny pod całą siatką, przy zachowaniu wyraźnego wyróżnienia kolumny `asyncode.ai` i obramowań `--color-border`.
- **FR-003 (Spójność dark/light i kontrast)**: Tokeny odblasku i półprzezroczystych powierzchni są zdefiniowane w `src/styles/tokens.css` zarówno dla `:root` (dark), jak i `:root[data-theme='light']` w palecie brandowej (`#2f5bff` / `#5b7bff` / `--color-accent-brand`), z zachowaniem wysokiego kontrastu tekstu (WCAG AA/AAA).
- **FR-004 (RWD i `prefers-reduced-motion`)**: Na desktopie (`>= 768px`) odblask jest przycięty obramowaniem `.comparison-table-wrap` (`overflow: hidden`). Na mobile (`<= 767px`, układ kart) odblask pozostaje widoczny pod półprzezroczystymi kartami bez powodowania poziomego przewijania strony. Jeśli odblask ma subtelną animację dryfu (reusing `@keyframes shiftGlowDrift`), musi być wyłączona dla `@media (prefers-reduced-motion: reduce)`.
- **Edge cases**: Interakcje użytkownika (zaznaczanie tekstu w komórkach, scroll, dostępność czytników ekranu) nie mogą być blokowane przez warstwę odblasku; w `src/components/Comparison.tsx` pozostaje zero atrybutów `style`.

## Scenariusze QA (weryfikacja automatyczna i ręczna)
1. **Desktop Dark & Light**: W sekcji `#comparison` pod tabelą widoczny jest miękki niebieski odblask brandowy prześwitujący przez `thead th`, standardowe komórki i wyróżnioną kolumnę `.comparison-asyncode`; tekst zachowuje pełną czytelność, a obramowania komórek i kontenera pozostają nienaruszone.
2. **Mobile (`<= 767px`) Dark & Light**: Karty wierszy (`tbody tr`), nagłówki kart (`tbody th`) i wyróżnione pola `.comparison-asyncode` przepuszczają miękki odblask z tła kontenera; strona nie ma poziomego scrollbara.
3. **Reduced Motion & Interakcje**: Przy `prefers-reduced-motion: reduce` warstwa odblasku jest statyczna (`animation: none`); zaznaczanie tekstu w dowolnej komórce działa bez przeszkód.
