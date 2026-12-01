Wdrożyłem rozwiązanie dla zadania „Strona sprzedażowa: przeniesienie założeń systemu Asyncode (Tiered SpecKit, telemetria, Cross-Model Review) i tiery zgodne z dokumentem”:

### Co zostało naprawione i dodane

1. **Dane tierów SpecKit i zakresu KV-Cache (T001)** (`src/constants/costControl.tsx`)

   - Dodano typy `SpecTrackLabel` (`Fast-Track`, `Spec Lite`, `Full Spec`) oraz `SpecTrackFileScope` (`1–4 files`, `2–8 files`, `9+ files`) i rozszerzono interfejs `SpecTrack` o pola `fileScope` oraz `scopeExamples`.
   - Zaktualizowano `SPEC_TRACKS` zgodnie z FR-010: Fast-Track (tiery 1–4, 1–4 pliki, artefakty `spec.md`, `plan.md`, `tasks.md`), Spec Lite (tiery 5–8, 2–8 plików, `spec.md`, `tasks.md`), Full Spec (tiery 9–10, 9+ plików, `spec.md`, `plan.md`, `tasks.md`, `ui-spec.md`) wraz ze zaktualizowanymi opisami i podsumowaniami.
   - Zmieniono stałe `KV_CACHE_MIN_PCT` / `KV_CACHE_MAX_PCT` z `85–90%` na `78–94%`, zachowując istniejącą formułę liniową i tabelę routingu `ROLE_ROUTING_TABLE` bez zmian.
   - Uzupełniono opis mechanizmu `10-LEVEL COMPLEXITY SCALE` o mapowanie tierów 1–4 / 5–8 / 9–10 na tryby Fast-Track / Spec Lite / Full Spec.

2. **Suwak złożoności, adnotacja ilustracyjna i style KV-Cache (T001)** (`src/components/cost-control/TierControl.tsx`, `src/styles/sections.css`)

   - Zaktualizowano etykiety pasm `.cost-band` do formatu `<label> · <fileScope>`, wiersze `.cost-track` o zakres `Tiers a–b · <fileScope>` oraz atrybut `aria-valuetext` na `Tier N of 10 — <label> (<fileScope>)`.
   - Dodano adnotację `.cost-annotation` bezpośrednio pod pasmami suwaka z informacją o ilustracyjnym charakterze demo i doborze trybu przez klasyfikator, eskalacji Architekta oraz ręcznym nadpisaniu.
   - Zastąpiono reguły `.cost-kv-fill[data-kv]` 17 regułami dla wartości `78–94`, przesunięto `.cost-kv-band` na `inset-inline-start: 78%; inline-size: 16%` oraz dostosowano responsywne zawijanie `.cost-bands` i `.cost-track-range` na ekranach mobilnych (`<= 639px`).

3. **Dokumentacja briefu i testy jednostkowe (T001)** (`docs/landing-page-brief.md`, `tests/multi-llm-cost-control.test.tsx`)

   - Zaktualizowano sekcję 4B briefu o nowe tiery, zakresy plików, przedział KV-Cache `78–94%` oraz oszczędności `≈ −70% to −85%` (usunięto wszystkie wystąpienia `85–90%`).
   - Zaktualizowano testy w `tests/multi-llm-cost-control.test.tsx` (16/16 testów przechodzi): granice tierów, krzywa KV `78–94%`, podsumowania, `aria-valuetext`, adnotacja oraz reguły CSS dla 17 wartości `data-kv` i przesunięcia pasma; asercje tabeli routingu pozostały niezmienione.

4. **Karta limitów zakresu modeli `ModelRangeCard` w sekcji Multi-LLM (T002)** (`src/components/cost-control/ModelRangeCard.tsx`, `src/components/MultiLlmCostControl.tsx`, `src/styles/sections.css`, `tests/multi-llm-cost-control.test.tsx`)

   - Utworzono statyczny komponent `ModelRangeCard` z nagłówkiem H3 `Model range guardrails`, 3-stopniową skalą `<ol className="model-scale">` bazującą na typie `ModelClass` (`Lightweight` → `Mid-tier` → `Flagship`) z markerami granic `data-bound="min"` (`<code>minModel</code>`) i `data-bound="max"` (`<code>maxModel</code>`), opisem zasad limitów oraz listą 4 faktów (`ul.model-facts`) o dostawcach (Anthropic · OpenAI · Google), hybrydzie CLI-first z fallbackiem HTTP API, warm-batchingu i odporności na limity/wycofane aliasy.
   - Osadzono `<ModelRangeCard />` w `MultiLlmCostControl.tsx` wewnątrz `.cost-plane-metrics` bezpośrednio po `<AgentsReportPreview />`.
   - Dodano responsywne style `.cost-range-guard`, `.model-scale`, `.model-bound` i `.model-facts` w `src/styles/sections.css` (tokeny `--color-accent-brand` z fallbackiem `--brand-primary` do czasu T003, przejście do układu jednokolumnowego poniżej 640 px bez poziomego przepełnienia przy 320 px).
   - Rozszerzono `tests/multi-llm-cost-control.test.tsx` o test renderowania i struktury `ModelRangeCard` (17/17 testów przechodzi; brak błędów TypeScript w zmodyfikowanych plikach).

5. **Semantyczne tokeny akcentów dla trybów Dark i Light oraz reguła `.roadmap-badge` (T003)** (`src/styles/tokens.css`, `src/styles/sections.css`)

   - Zdefiniowano tokeny `--color-accent-brand`, `--color-accent-success`, `--color-accent-warning`, `--color-accent-info` oraz ich półprzezroczyste warianty tła `*-soft` w obu blokach motywów (`:root` dla Dark oraz `:root[data-theme='light']` dla Light) zgodnie z wartościami FR-024, wraz z komentarzami dokumentującymi zweryfikowane współczynniki kontrastu WCAG AA (≥ 4.5:1).
   - Zastosowano tokeny akcentów w `src/styles/sections.css` dla `.cost-band[data-active='true']`, `.cost-track[data-active='true'] .cost-track-marker`, `.cost-kv-fill` oraz markerów granic w `ModelRangeCard` (`.model-scale-step[data-bound] .model-scale-node`, `.model-bound`), usuwając tymczasowe fallbacki `--brand-primary` / `--color-bg-card` z T002 i zachowując niekolorowe oznaczenia stanu aktywnego (obramowanie, pogrubienie, tekst `visually-hidden`).
   - Dodano reużywalną regułę `.roadmap-badge` (tekst `--color-accent-warning` na tle `--color-accent-warning-soft`, obramowanie 1px, `--radius-pill`, font mono `--text-xs`, uppercase) gotową do wykorzystania w T005.
   - Zweryfikowano kontrakt CSS i komponentów kosztowych testem `npx vitest run tests/multi-llm-cost-control.test.tsx` (17/17 testów przechodzi).

6. **Sekcja Tiered SpecKit `#speckit` (T004)** (`src/components/TieredSpecKit.tsx`, `src/App.tsx`, `src/styles/sections.css`, `tests/sales-sections.test.tsx`)

   - Utworzono komponent `TieredSpecKit` (`section#speckit`, `section-speckit section-pad section-fade`, `aria-labelledby="speckit-heading"`, eyebrow `TIERED SPECKIT`, nagłówek H2 i lead zgodne z FR-006).
   - Wygenerowano 3 karty trybów `.speckit-card[data-track]` bezpośrednio z `SPEC_TRACKS` bez duplikacji danych (H3 z etykietą trybu, plakietka `.speckit-scope` z zakresem plików, przykłady zmian `scopeExamples`, tokeny artefaktów jako `<code>` oraz podsumowanie `summary`).
   - Dodano blok „How the mode is chosen” (`ul.speckit-modes`: `Auto classifier`, `Step 0 Escape Hatch`, `Manual override`) oraz blok „Code Graph & blast radius” (`.speckit-graph` z 3 punktami i ikonami `StrokeIcon`), zachowując hierarchię nagłówków bez `h4–h6` i bez inline `style`.
   - Osadzono `<TieredSpecKit />` w `src/App.tsx` pomiędzy `<HowItWorks />` a `<MultiLlmCostControl />`.
   - Dodano responsywne style `#speckit` w `src/styles/sections.css` (1 kolumna poniżej 1024 px, 3 kolumny od 1024 px, akcenty plakietek zakresu przez tokeny `success` / `info` / `brand`, `overflow-wrap: anywhere` na tokenach `<code>` oraz transition wyłącznie w `@media (prefers-reduced-motion: no-preference)`).
   - Utworzono zestaw testów `tests/sales-sections.test.tsx` dla `#speckit` (3/3 testy przechodzą; brak błędów TypeScript w zmodyfikowanych i dodanych plikach).

7. **Sekcje Cross-Model Review & Visual UI Audit (`#review`) oraz Controlled Telemetry (`#telemetry`) (T005)** (`src/components/ReviewAudit.tsx`, `src/components/ProductVisuals.tsx`, `src/App.tsx`, `src/styles/sections.css`, `tests/sales-sections.test.tsx`, `tests/landing-page-ui.test.tsx`)

   - Utworzono komponent `ReviewAudit` (`section#review`, eyebrow `CROSS-MODEL REVIEW & VISUAL AUDIT`, H2 zgodnie z FR-015): 4-krokowa pętla `ol.review-loop` z numeracją `01–04` w akcencie (`different LLM family`, eskalacja, `<code>awaiting_user_input</code>` po 2 nieudanych pętlach), notatka `.review-verdict` („Cross-Model Verdict”), lista `.audit-checklist` (Layout, Responsiveness, Light / Dark themes, Console errors) oraz blok `.preview-envs` z 4 chipami `.db-chip` (MySQL, PostgreSQL, SQLite, MongoDB) i podglądem per branch na `<code>*.asyncode.dev</code>`.
   - Przebudowano `ProductVisuals` na sekcję `#telemetry` (`aria-labelledby="telemetry-heading"`, eyebrow `CONTROLLED TELEMETRY`, zachowany H2): usunięto `<figure>` z `board.png`, dodano siatkę 6 metryk `.telemetry-metric` (bez przykładowych wartości, z `78–94%` dla KV-Cache i `<code>fix_review_issues</code>`), 4 chipy przekrojów (`per role`, `per stage`, `per model`, `per agent`), ograniczono `SHOWCASE_CALLOUTS` do 2 kart (`Lifecycle Timeline`, `Token & Cost Ledger`), dodano kartę `.telemetry-roadmap` („Time Points”) z plakietką `.roadmap-badge` („Roadmap”) i ukrytym opisem dostępności `aria-describedby` oraz zachowano notkę „Asyncode builds Asyncode.”.
   - Osadzono `<ReviewAudit />` w `src/App.tsx` po `<MultiLlmCostControl />` i bezpośrednio przed `<ProductVisuals />`, a referencje `#showcase` w `src/styles/sections.css` i `tests/landing-page-ui.test.tsx` zaktualizowano pod `#telemetry`.
   - Dodano responsywne style `#review` i `#telemetry` w `src/styles/sections.css` oparte wyłącznie na tokenach motywu (zero twardych wartości hex, `overflow-wrap: anywhere` na `<code>`, transition wyłącznie w `@media (prefers-reduced-motion: no-preference)`, przerywane obramowanie karty Roadmap).
   - Rozszerzono `tests/sales-sections.test.tsx` o testy dla `#review` i `#telemetry` (9/9 testów przechodzi; brak błędów TypeScript w zmodyfikowanych i dodanych plikach).

8. **Sekcja Live Agent Stream (`#live-stream`) oraz model cenowy Platform Fee + BYOK / Managed AI (T006)** (`src/components/LiveAgentStream.tsx`, `src/components/Pricing.tsx`, `src/App.tsx`, `src/styles/sections.css`, `tests/sales-sections.test.tsx`)

   - Utworzono komponent `LiveAgentStream` (`section#live-stream`, `section-live-stream section-pad section-fade`, `aria-labelledby="live-stream-heading"`, eyebrow `LIVE AGENT STREAM`, H2 „Watch agents work—and step in mid-flight.”): 3 punkty funkcjonalne (`ul.stream-points` z `<code>awaiting_user_input</code>`) oraz statyczny, ilustracyjny podgląd strumienia (`<figure className="how-window stream-window">` z `<figcaption>Illustrative stream</figcaption>` i `<ol className="stream-log">` o 6 liniach z etykietami `.stream-role[data-role]`, linią wskazówki „You → Developer: reuse the existing validator”, bez timestampów, kosztów ani elementów interaktywnych).
   - Osadzono `<LiveAgentStream />` w `src/App.tsx` bezpośrednio po `<ProductVisuals />` i przed `<Comparison />`.
   - Rozbudowano `src/components/Pricing.tsx` o tablicę `PRICING_MODEL` (`Platform Fee`, `BYOK`, `Managed AI`) renderowaną jako `<ul className="pricing-model" aria-label="Pricing model">` nad `.pricing-grid`, zaktualizowano lead oraz punkty w planach Starter („Cost, token and KV-Cache telemetry per step”) i Pro („Tiered SpecKit with minModel–maxModel routing”), zachowując ceny `Price TBA` / `Custom`.
   - Dodano responsywne style `#live-stream` oraz `.pricing-model` w `src/styles/sections.css` (kolory ról przez tokeny `--color-accent-info` / `--color-accent-brand`, układ 2-kolumnowy dla `#live-stream` od 1024 px, siatka 3-kolumnowa `.pricing-model` od 768 px, `overflow-wrap: anywhere`, przejścia wyłącznie wewnątrz `@media (prefers-reduced-motion: no-preference)`).
   - Rozszerzono `tests/sales-sections.test.tsx` o testy dla `#live-stream` i `#pricing` (13/13 testów przechodzi; brak błędów TypeScript w zmodyfikowanych i dodanych plikach).
