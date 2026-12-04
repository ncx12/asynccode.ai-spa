# Plan — Adaptive Cost Engine

## Kontrakt przed → po

- **FR-001–003 · `src/components/AdaptiveCostEngine.tsx` · `AdaptiveCostEngine` (88 linii)**. Suwak wewnątrz `.cost-plane-intake` i wspólna karta Routing/KV → `TierControl` jako pierwszy bezpośredni element `.cost-plane`, następnie `.cost-plane-intake` (Intake, Mode, Routing) i `.cost-plane-metrics` (KV, Report, Model Range).
- **FR-004 · `src/components/cost-control/RoleRoutingList.tsx`, `src/components/cost-control/KvCacheMeter.tsx`, `src/components/cost-control/AgentsReportPreview.tsx` (68, 42, 92 linie)**. Dodaj `.cost-card` do istniejących korzeni odpowiednio `.cost-routing`, `.cost-kv` i `.cost-report-block`. Wspólny styl nagłówka obejmuje już pozostałe karty, w tym `.cost-intake h3`.
- **FR-001–004 · `src/styles/sections.css` (4578 linii)**. Zmień miejscowo reguły `.cost-plane`, `.cost-plane-intake`, `.cost-plane-metrics`, `.cost-card`, `.cost-routing`, `.cost-kv` i `.cost-report-block`. Siatka przechodzi z układu 5:7 od 1024 px na jedną kolumnę domyślnie i dwie równe kolumny `minmax(0, 1fr)` od 768 px. Pasek zajmuje pierwszy rząd na pełną szerokość na obu układach. Użyj `--space-24` na odstępy siatki i stosów, a wysokości kart pozostaw zależne od zawartości. Usuń separator i dodatkowy górny padding KV związane z dawną wspólną kartą. Zachowaj wspólne tokeny kart i nagłówków, lokalne reguły zwijania, cele dotykowe i tryby dostępności. Dostosuj zawijanie wewnętrznych elementów przy wąskich kolumnach.
- **FR-005 · kontrakty**. Reużyj `TierControl` i jego `output`, `formatCostSummary`, `resolveTierProfile` oraz istniejące komponenty z dotychczasowymi propsami. Zachowaj atrybuty `data-tier` i `data-track` na `.cost-plane`, punkt wejścia w `src/App.tsx`, identyfikator sekcji, treść `.section-header` i końcową listę mechanizmów.

## Reużycie i regresja

- FR wymagają wyłącznie kompozycji prezentacji. Istniejące komponenty, tokeny i natywne CSS Grid/Flex wystarczają. W dużym arkuszu zmień wyłącznie istniejący blok tej sekcji i jego reguły responsywne.
- W `tests/multi-llm-cost-control.test.tsx` sprawdź kolejność DOM, pełną szerokość paska, grupy kart i deklaracje układu od 768 px. Zaktualizuj asercję 1024 px/5:7 oraz selektory i snapshoty dotknięte zmianą. Zachowaj pokrycie wartości suwaka, aktualizacji wyników i komunikatu aria-live.
- Sprawdź konsumenta sekcji przez `tests/page-architecture.test.tsx` i `tests/landing-page-ui.test.tsx`. Bramki końcowe to `npm test`, `npm run typecheck` i `npm run build`.
