Wdrożyłem rozwiązanie dla zadania „Strona sprzedażowa: przeniesienie założeń systemu Asyncode (Tiered SpecKit, telemetria, Cross-Model Review) i tiery zgodne z dokumentem”:

### Co zostało naprawione i dodane

1. **Tiery zgodne z dokumentem, KV-Cache 78–94% i guardraile zakresu modeli** (`src/constants/costControl.tsx`, `src/components/cost-control/TierControl.tsx`, `src/components/cost-control/ModelRangeCard.tsx`, `src/components/MultiLlmCostControl.tsx`, `docs/landing-page-brief.md`)

   - Zaktualizowano `SPEC_TRACKS` do mapowania: Fast-Track (tiery 1–4, `1–4 files`), Spec Lite (tiery 5–8, `2–8 files`) oraz Full Spec (tiery 9–10, `9+ files`) z artefaktami i opisami zgodnymi ze specyfikacją, pozostawiając `ROLE_ROUTING_TABLE` bez zmian.
   - Ujednolicono zakres KV-Cache do `78–94%` (17 reguł `.cost-kv-fill[data-kv]` i pozycjonowanie `.cost-kv-band`) oraz usunięto wszelkie wystąpienia `85%+` / `85–90%` z `src/` i `docs/landing-page-brief.md`.
   - Rozszerzono `TierControl` o etykiety z zakresem plików, `aria-valuetext` oraz adnotację o demonstracyjnym charakterze suwaka; dodano kartę `ModelRangeCard` prezentującą skalę `minModel`–`maxModel` oraz 4 kluczowe mechanizmy Multi-LLM.

2. **Tokeny akcentów kolorystycznych dla Light i Dark (WCAG AA)** (`src/styles/tokens.css`, `src/styles/sections.css`)

   - Dodano semantyczne tokeny `--color-accent-brand`, `--color-accent-success`, `--color-accent-warning`, `--color-accent-info` oraz ich warianty `*-soft` w obu motywach (`:root` i `:root[data-theme='light']`) z udokumentowanym kontrastem ≥ 4.5:1.
   - Zastosowano akcenty w nowych i zaktualizowanych sekcjach wyłącznie przez tokeny CSS, zachowując pozakolorowe wyróżniki stanów aktywnych oraz respektowanie `prefers-reduced-motion`.

3. **Nowe sekcje sprzedażowe i przeprofilowany moduł telemetrii** (`src/components/TieredSpecKit.tsx`, `src/components/ReviewAudit.tsx`, `src/components/ProductVisuals.tsx`, `src/components/LiveAgentStream.tsx`, `src/components/Pricing.tsx`, `src/App.tsx`)

   - Dodano `#speckit` (3 tryby generowane z `SPEC_TRACKS`, zasady wyboru trybu i blok Code Graph & blast radius), `#review` (4-krokowa pętla Cross-Model Review z `awaiting_user_input`, Visual UI Audit i chipy DB z `*.asyncode.dev`) oraz `#live-stream` (3 punkty i statyczny, ilustracyjny log strumienia agentów).
   - Przeprofilowano `ProductVisuals` na `#telemetry` z 6 metrykami (bez wymyślonych wartości, z zakresem KV-Cache `78–94%`), 4 chipami przekrojów, 2 calloutami oraz kartą **Time Points** wyraźnie oznaczoną plakietką `Roadmap` i opisem dostępności.
   - Rozbudowano `#pricing` o blok modelu cenowego **Platform Fee + BYOK / Managed AI** i ujednolicono opisy planów Starter/Pro bez publikowania kwot.

4. **Nawigacja, copy pozycjonujące i pełna regresja testowa** (`src/constants/navigation.ts`, `src/components/Hero.tsx`, `src/components/Comparison.tsx`, `src/styles/sections.css`, `tests/landing-page-ui.test.tsx`, `tests/sales-sections.test.tsx`, `tests/multi-llm-cost-control.test.tsx`)

   - Ustawiono 7 kanonicznych linków `NAV_LINKS` (How it works, SpecKit, Review, Telemetry, Live stream, Comparison, Pricing) oraz rozszerzono kompaktowy media query topbara do `1024–1279px` wraz z dopasowaniem odstępów.
   - Zaktualizowano eyebrow i element architektury w `Hero` (`CONTROLLED, AUDITABLE SPEC-TO-PR FACTORY`, `Tiered SpecKit: Fast-Track · Spec Lite · Full Spec`) oraz 2 komórki `asyncode.ai` w tabeli `Comparison`.
   - Zaktualizowano pełny zestaw testów regresyjnych i dodano globalne strażniki w `tests/sales-sections.test.tsx`; potwierdzono przejście `npm run typecheck`, `npm test` (14 plików, 198 testów) oraz `npm run build`.
