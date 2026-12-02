# Spec (lite): Pricing — świetlny odblask w tle sekcji, wygaszany po najechaniu na plan

## Problem
Sekcja `#pricing` (`src/components/Pricing.tsx`, style w `src/styles/sections.css`) ma tylko płaskie tło
`--color-bg-soft`. Odblask istnieje wyłącznie na kartach (FR #313: `.section-pricing .pricing-card::before`
+ `usePricingGlow`). Chcemy miękkiego ambientowego światła w tle sekcji, które „przechodzi” na kartę:
gaśnie płynnie, gdy kursor jest nad dowolnym planem, i wraca po opuszczeniu siatki.

## Wymagania
- FR-001: `.section-pricing::before` renderuje radialny gradient na bazie `--color-accent-brand` /
  `--color-accent-brand-soft`, pod treścią (`z-index: -1` w izolowanym kontekście sekcji),
  `pointer-events: none`, bez zmiany layoutu (`position: absolute; inset: 0`).
- FR-002: Intensywność sterowana tokenem `--pricing-ambient-strength`: dark `0.55`, light `0.4`
  (spójnie z bazowym `--pricing-glow-strength` kart).
- FR-003: Tylko przy `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`
  (ta sama kwerenda co `PRICING_GLOW_MEDIA_QUERY`): gdy `.pricing-card:hover` w sekcji → opacity tła `0`
  z płynnym przejściem; po opuszczeniu kart tło wraca płynnie.
- FR-004: Brak migotania przy przejeździe przez 24px przerwę (`gap`) między kartami: powrót tła ma
  opóźnienie (`transition-delay` ≈ 120ms) dłuższe niż typowe przejście przez gap; wygaszanie bez opóźnienia.
- FR-005: Dotyk / brak precyzyjnego hovera / `prefers-reduced-motion: reduce`: tło statyczne
  (widoczne, bez `transition`, bez reguły wygaszania). `forced-colors: active`: pseudo-element ukryty.
- FR-006: Logika `usePricingGlow` i `.pricing-card::before` bez zmian (brak duplikacji odblasku karty).

## Niezmienniki / przypadki brzegowe
- Brak nowego JS/stanu React — zachowanie czysto CSS (`:has()` + `:hover`), zero nowych zależności.
- Sekcja nie dostaje `overflow: hidden` (gradient mieści się w `inset: 0`), aby nie psuć
  ewentualnych elementów sticky/scroll w tabeli porównania.
- `section-fade` (opacity/transform wejścia sekcji) nadal działa — pseudo-element dziedziczy je z hosta.
- Kontrast tekstu: alfa gradientu niska (akcent ≤ ~18% w centrum × strength), tekst pozostaje nad tłem.
- Przeglądarki bez `:has()`: tło po prostu zostaje widoczne (degradacja łagodna, brak błędu).
- Przełącznik BYOK/Managed AI, treści i ceny — poza zakresem, bez zmian.

## Scenariusze QA (ręczne, dla człowieka — nie dla Developera)
1. Dark i light: bez hovera w tle Pricing widać miękki odblask; tekst czytelny.
2. Najazd na dowolny z 4 planów → tło płynnie gaśnie; odblask karty podąża za kursorem jak dotąd.
3. Zjazd kursora z siatki (na nagłówek/pasek AI) → tło płynnie wraca, bez skoku.
4. Powolny i szybki przejazd Starter → Team → … → Enterprise → tło nie mruga.
5. Emulacja dotyku (DevTools) oraz `prefers-reduced-motion: reduce` → tło statyczne, bez animacji,
   układ i kontrast bez zmian; `forced-colors` → brak odblasku tła.

## Kryteria akceptacji (mapowanie)
AC1→FR-001/002, AC2→FR-003/006, AC3→FR-003, AC4→FR-004, AC5→FR-005, AC6→T002.
