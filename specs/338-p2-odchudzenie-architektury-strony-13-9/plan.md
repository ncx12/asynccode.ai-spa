# Implementation Plan: P2 — 13 → 9 bloków, Topbar 5 pozycji, „Start in 2 minutes”

**Branch**: `338-p2-odchudzenie-architektury-strony-13-9` | **Spec**: `specs/338-p2-odchudzenie-architektury-strony-13-9/spec.md`

## Kontekst techniczny

React 18 + Vite + TypeScript, statyczny SPA; testy Vitest (jsdom) w `tests/`; style globalne w `src/styles/*.css` importowane w `src/main.tsx`. Brak nowych zależności.

## Drabinka decyzyjna (Reuse-First)

| Potrzeba | Decyzja |
|----------|---------|
| Kontrakt etapu You/Factory/Artifacts | Rozszerzenie `HowStage` w `src/constants/howItWorks.tsx` o pole `contract` + jeden mały komponent `src/components/how-it-works/StageContract.tsx` użyty w `HowStepper` i `HowStageList` (2 konsumentów → uzasadniony). `USP`/`AuditRail`/`AUDIT_PIPELINE_STEPS` usunięte — ich treść pokrywa się z etapami (`spec/plan/tasks`, `APPROVED`, `*.asyncode.dev`, cost log trafiają do `Artifacts`). |
| Quality Gate & Live Control | Nowy `src/components/QualityGate.tsx` — przeniesienie danych i markup'u z `ReviewAudit.tsx` i `LiveAgentStream.tsx` (te same klasy `.review-*`, `.audit-checklist*`, `.db-chips`, `.stream-*`, `.how-window`) + nowy krok bramki deterministycznej. Bez dodatkowych pod-komponentów (Rule of Three). |
| Adaptive Cost Engine | `MultiLlmCostControl.tsx` przemianowany na `src/components/AdaptiveCostEngine.tsx` (zachowany `formatCostSummary`, `cost-control/*` bez zmian). `MODE_SELECTION_RULES` + `CODE_GRAPH_POINTS` przeniesione do `src/constants/costControl.tsx` i renderowane w nowym `src/components/cost-control/ModeSelectionCard.tsx` (wzorzec istniejących kart `cost-card`). Karty `.speckit-card` usunięte — `TierControl` już prezentuje 3 tryby z artefaktami; dokładamy tylko `scopeExamples` do `.cost-track`. |
| Proof | Nowy prosty `src/components/RealProof.tsx` (statyczne dane w pliku). |
| Who It's For | `USE_CASE_CARDS` przeniesione do `Comparison.tsx` (plik ~130 linii) jako blok `.use-cases` pod tabelą; `UseCases.tsx` usunięty. |
| Nawigacja grupowa | `NavLinkItem` += `sectionIds: readonly string[]`; App liczy `NAV_SECTION_IDS = NAV_LINKS.flatMap(l => l.sectionIds)` i aktywny link = ten, którego `sectionIds` zawiera `activeSectionId`. `useActiveSection`/`resolveActiveSection` bez zmian (kolejność `flatMap` = kolejność dokumentu). |
| Start in 2 minutes | Dane `START_STEPS` + markup w `FinalCta.tsx` (jedyny konsument), `PANEL_REGISTER_URL` reużyty. |
| Style | Nowy `src/styles/sections-flow.css` (import w `src/main.tsx` po `sections.css`) dla: `.how-contract`, `.section-quality`/`.quality-*`, `.cost-modes*`, `.telemetry-analyst`, `.section-proof`/`.proof-*`, `.use-cases*`, `.start-steps*`. `sections.css` (5330 linii, filar 8) — wyłącznie usuwanie martwych reguł + przemianowanie selektorów sekcji (`.section-multi-llm` → `.section-cost-engine`, jeśli reguła sekcyjna istnieje). |

## Mapa zmian plików

**Zmienione**
- `src/constants/navigation.ts` — 5 `NAV_LINKS` z `sectionIds`.
- `src/App.tsx` — importy, kolejność `<main>`, aktywność linków po `sectionIds`.
- `src/constants/howItWorks.tsx` — `HowStageContract { you; factory; artifacts: readonly string[] }`, pole `contract` w 4 etapach.
- `src/components/HowItWorks.tsx` — eyebrow/H2/lead (Factory Constitutions).
- `src/components/how-it-works/HowStepper.tsx`, `HowStageList.tsx` — render `<StageContract>`.
- `src/constants/costControl.tsx` — `MODE_SELECTION_RULES`, `CODE_GRAPH_POINTS`.
- `src/components/cost-control/TierControl.tsx` — `scopeExamples` w `.cost-track`.
- `src/components/ProductVisuals.tsx` — karta `AI Telemetry Analyst`; usunięty `.showcase-credibility`.
- `src/components/Comparison.tsx` — blok Who It's For.
- `src/components/FinalCta.tsx` — pasek Start in 2 minutes.
- `src/lib/parallax.ts` — usunięcie `AUDIT_GRID_SCROLL_PARALLAX_PX` i aktualizacja komentarza.
- `src/main.tsx` — import `sections-flow.css`.
- `src/styles/sections.css` — usunięcie martwych reguł.

**Nowe**: `src/components/how-it-works/StageContract.tsx`, `src/components/QualityGate.tsx`, `src/components/AdaptiveCostEngine.tsx`, `src/components/cost-control/ModeSelectionCard.tsx`, `src/components/RealProof.tsx`, `src/styles/sections-flow.css`, `tests/page-architecture.test.tsx`.

**Usunięte**: `src/components/USP.tsx`, `src/components/audit-pipeline/` (AuditRail, AuditStep, AuditArtifactChip), `src/constants/auditPipeline.tsx`, `src/components/TieredSpecKit.tsx`, `src/components/MultiLlmCostControl.tsx`, `src/components/ReviewAudit.tsx`, `src/components/LiveAgentStream.tsx`, `src/components/UseCases.tsx`, `tests/audit-pipeline.test.tsx`.

## Blast radius & regresja

- `navigation.ts` (HUB, 8 konsumentów): `Hero`, `Pricing`, `FinalCta` używają tylko URL-i — bez zmian; `Footer` renderuje `link.label/href` — działa z nowym polem; `LegalPage` → `Footer` z prefiksem `/`.
- `costControl.tsx` (10 konsumentów): tylko dodanie eksportów — bez łamania.
- `howItWorks.tsx` (8 konsumentów, w tym `HeroProductWindow` przez `HOW_ROLES`): dodanie wymaganego pola `contract` — typecheck wychwyci braki.
- Testy do aktualizacji: `tests/landing-page-ui.test.tsx` (kolejność sekcji, H2, nav), `tests/topbar-navigation.test.tsx` (7 → 5 linków, 7 obserwowanych sekcji, grupowe podświetlanie), `tests/sales-sections.test.tsx` (usunąć `#speckit`/`#live-stream`, przenieść asercje review/stream/speckit-rules na `QualityGate`/`AdaptiveCostEngine`, credibility → `#proof`), `tests/multi-llm-cost-control.test.tsx` (import `AdaptiveCostEngine`, `section#cost-control`), `tests/how-it-works.test.tsx` + `tests/how-stepper.test.tsx` (kontrakt etapu, nowe H2), `tests/scroll-parallax.test.tsx` (usunąć zależność od `AUDIT_GRID_SCROLL_PARALLAX_PX`), `tests/legal-pages.test.tsx` (NAV_LINKS z prefiksem `/` — powinien przejść bez zmian).
- CSS-contract testy czytające `sections.css` dla usuniętych selektorów (`.speckit-card::before`, `.section-speckit`, `.audit-*`) — usunąć razem z regułami; testy topbaru (AC-2..AC-6) nienaruszone.

## Układ i dostępność (dla Developera)

- `#quality`: `.quality-layout` grid `1fr` → `@media (min-width:1024px)` `minmax(0,1.1fr) minmax(0,1fr)`; lewa `ol.quality-gate` z numerami `01–03` `aria-hidden`.
- `.how-contract`: `dl` z siatką `auto 1fr`; `dt` mono eyebrow (`You`, `Factory`, `Artifacts`), artefakty jako `<code>`; używa tokenów `--color-fg-muted`, `--color-border`.
- `.start-steps`: flex-wrap; `ol` 3 kolumny ≥1024 px; przycisk `cta-btn` `width:100%` < 1024 px.
- Wszystkie kolory wyłącznie z tokenów (`tokens.css`) — automatyczna zgodność Dark/Light; `@media (prefers-reduced-motion: reduce)` i `@media (forced-colors: active)` dla nowych bloków.
- H2 sekcji; H3 podbloków; H4 tylko dla kart ICP i kroków wewnątrz H3 (Quality Gate kroki = H3 bezpośrednio pod H2).

## Weryfikacja

`npm test`, `npm run typecheck`, `npm run build` — zielone; nowy `tests/page-architecture.test.tsx` jest głównym strażnikiem 9-blokowej architektury, zero martwych kotwic i braku usuniętych plików (`existsSync` == false).
