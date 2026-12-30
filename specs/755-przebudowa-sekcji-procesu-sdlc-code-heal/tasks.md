# Tasks — 755 Przebudowa sekcji procesu SDLC, Code Health, kosztów, dowodów i porównania

Referencje: `spec.md` (FR-001…FR-013, copy §6, inwarianty §7), `plan.md` (§3 projekt, §4 testy).

- [X] T001 [US1] [C:4] **Zamknięta pętla SDLC w `#how`**: W `src/constants/howItWorks.tsx` dodaj typy `HowLoopStepId` i `HowLoopStep` oraz stałą `HOW_SDLC_LOOP` (7 pozycji z spec §6). Podmień `HOW_PILLARS` na `parallel-delivery`, `multi-project` i `closed-loop` (rozszerz unię `id`). `HOW_STAGES` i `FACTORY_CONSTITUTION_PRINCIPLES` zostają bez zmian. W `src/components/HowItWorks.tsx` ustaw eyebrow `CLOSED-LOOP SDLC`, nowe H2 i lead (spec FR-002/§6). Między `ul.how-pillars` a stepperem/listą wyrenderuj `ol.how-loop[aria-label="Closed-loop SDLC"]` z `li.how-loop-step[data-step]` (`span.how-loop-num` aria-hidden, `strong.how-loop-label`, `span.how-loop-desc`, bez h4). Ostatni element dostaje `data-loops-back="true"` i ikonę `StrokeIcon`. Style `.how-loop*` dodaj do `src/styles/sections-flow.css` wyłącznie z tokenami: 1 kolumna na mobile, bez poziomego overflow. Zaktualizuj `tests/how-it-works.test.tsx` (eyebrow, H2, nowe asercje pętli i filarów wg plan §4) oraz H2 `#how` w `tests/landing-page-ui.test.tsx`. Weryfikacja: `npm run typecheck`, `npx vitest run tests/how-it-works.test.tsx tests/how-stepper.test.tsx`.
- [X] T002 [P] [US2] [C:4] **Blok Code Health w `#quality`**: Utwórz `src/constants/codeHealth.ts` (`CodeHealthItem`, `CODE_HEALTH_HEADING`, `CODE_HEALTH_LEAD`, `CODE_HEALTH_ITEMS`: 4 pozycje z spec §6, link `#telemetry` tylko w `run-evidence`) oraz `src/components/quality/CodeHealthPanel.tsx` (`article.code-health[aria-labelledby="code-health-heading"]`, H3, lead, `ul.code-health-list`, tytuły w `strong`, ikony `StrokeIcon` aria-hidden). W `src/components/QualityGate.tsx` wyrenderuj panel po `.quality-layout`, zmień eyebrow na `QUALITY GATE & CODE HEALTH` i lead (H2 bez zmian). Style `.code-health*` dodaj do `src/styles/sections-flow.css`. Zaktualizuj eyebrow w `tests/sales-sections.test.tsx`. Utwórz `tests/code-health.test.tsx` (stałe, render panelu, pozycja w `QualityGate`, brak `[style]` i h4 w panelu, link `#telemetry`). Weryfikacja: `npm run typecheck`, `npx vitest run tests/code-health.test.tsx tests/sales-sections.test.tsx tests/scroll-parallax.test.tsx`.
- [ ] T003 [US3] [C:3] **Spójna narracja: koszt, telemetria, proof, porównanie, CTA i brief**: Zastosuj copy ze spec §6 w następujących plikach:
  - `src/constants/costControl.tsx`: `CODE_GRAPH_POINTS`, 2 punkty,
  - `src/components/cost-control/ModeSelectionCard.tsx`: subhead `Scope signals`, h4 zostaje,
  - `src/components/AdaptiveCostEngine.tsx`: lead bez liczb,
  - `src/components/ProductVisuals.tsx`: lead,
  - `src/components/RealProof.tsx`: `.proof-credibility` z zachowanym `Asyncode builds Asyncode.`, liczby bez zmian,
  - `src/components/Comparison.tsx`: lead, nowy pierwszy wiersz `Closed-loop SDLC (intake → merge → next ticket)`, przemianowany wiersz Code Wiki → `Code Health context (Code Graph blast radius + Code Wiki)`, razem 13 wierszy,
  - `src/components/FinalCta.tsx`: H2 `Ready to close the loop on your next ticket?` i lead.

  `Pricing` zostaje bez zmian. Zaktualizuj `docs/landing-page-brief.md` (§4.5, §4.6, §4.10, §4.12) bez zmiany tabel nav i ID. Zaktualizuj asercje w `tests/landing-page-ui.test.tsx` (lista H2, lead i wiersze porównania, licznik h4 = 8 bez zmian).
- [ ] T004 [US3] [C:3] **Strażnik narracji i bramki regresji**: W `tests/code-health.test.tsx` dodaj test na `<App />`:
  - H2 w `main` są unikalne,
  - `multiple remotes from one place` (bez rozróżniania wielkości liter) występuje tylko w `#hero`/`#vscode`,
  - w `#how`…`#contact` nie ma fraz `debt scan`, `scheduled refactor`, `guaranteed`, `conflict-free`,
  - `#comparison` zawiera `Closed-loop SDLC`,
  - kolejność 12 sekcji jest bez zmian.

  Następnie uruchom `npm run typecheck`, `npm test` i `npm run build`. Wszystkie muszą przejść bez osłabiania istniejących globalnych asercji (`[style]`, h4 = 8, unikalne ID, paleta). Zależy od T001–T003.
