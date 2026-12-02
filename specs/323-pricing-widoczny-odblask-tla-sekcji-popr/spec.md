# Spec (lite): 323 — Pricing: widoczny odblask tła sekcji (poprawka po FR #322)

## Problem
Ambientowy odblask `.section-pricing::before` (FR #322) jest praktycznie niewidoczny:
- środek gradientu `at 50% 600px` leży za siatką `.pricing-grid`, którą zasłaniają nieprzezroczyste karty (`--color-bg-card`);
- efektywne krycie w szczycie jest za niskie: dark `18% × 0.55 ≈ 0.10`, light `18% × 0.4 ≈ 0.07`.

## Cel
Bez hovera w tle sekcji widać miękką poświatę akcentu za nagłówkiem / przełącznikiem BYOK–Managed AI, rozlewającą się po bokach i w szczelinach siatki. Najechanie na plan płynnie ją wygasza, a odblask „przechodzi” na kartę (`usePricingGlow` bez zmian).

## Decyzje projektowe
- Kotwica gradientu `at 50% 200px` — obszar nagłówka sekcji (padding 96px desktop / 64px mobile + header), czyli nad siatką kart, na obu breakpointach.
- Rozmiar `ellipse min(1100px, 130%) 720px` — szersza niż kontener, więc poświata wychodzi poza boki siatki i sięga jej szczelin.
- Stopnie: `color-mix(accent 28%)` 0% → `var(--color-accent-brand-soft)` 50% → `transparent` 100%.
- `--pricing-ambient-strength`: dark `0.9` (szczyt ≈ 0.25), light `0.5` (szczyt ≈ 0.14).
- Budżet kontrastu (wyliczony): najsłabszy tekst sekcji `--color-fg-subtle` (`.pricing-ai-hint`) ma ≥ 4.5:1 dopóki efektywna alfa akcentu ≤ ~0.16 w light (0.15 → 4.61:1); w dark nawet 0.30 daje 6.28:1. Stąd limit light: `28% × strength ≤ 0.15`.

## Niezmienniki biznesowe
- Wygaszanie wyłącznie w `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`: `:has(.pricing-card:hover)::before { opacity: 0; transition: opacity 240ms ease-out 0s }`, powrót `opacity 400ms ease-out 120ms` (opóźnienie eliminuje mignięcie przy przejeździe między kartami).
- Poza tym blokiem brak `transition`/`animation` na `::before` (dotyk, reduced-motion → statyczne tło).
- `@media (forced-colors: active)` → `display: none`.
- `position: relative; isolation: isolate; z-index: -1; inset: 0; pointer-events: none; background-repeat: no-repeat`; bez `overflow: hidden` (brak regresji layoutu, sticky, focus ringów).
- Bez zmian: `usePricingGlow`, `.pricing-card::before`, `Pricing.tsx`, treści/ceny, przełącznik AI.

## Edge cases
- Mobile (karty w kolumnie): kotwica 200px nadal w strefie nagłówka; `min(…, 130%)` skaluje szerokość do viewportu.
- Bardzo wysoka sekcja (tabela porównania): gradient wygasa do `transparent` przed tabelą — tabela nie jest podświetlona.
- Light theme: szczyt nie może przekroczyć budżetu AA (patrz wyżej).

## Scenariusze QA (ręczne, dla człowieka — nie dla Developera)
1. Dark, desktop 1440px, bez hovera: wyraźna poświata za nagłówkiem i przełącznikiem, widoczna po bokach i w szczelinach kart.
2. Light, desktop: poświata widoczna, tekst nagłówka, hint i przełącznik czytelne.
3. Mobile 390px (dark i light): poświata widoczna nad pierwszą kartą, nie ucięta.
4. Hover na dowolnej karcie: tło gaśnie ~240ms, odblask karty podąża za kursorem.
5. Przejazd kursorem między kartami: tło nie miga; zjazd z siatki: tło wraca płynnie po ~120ms.
6. `prefers-reduced-motion: reduce` / dotyk: tło statyczne, bez wygaszania. `forced-colors`: brak odblasku.
