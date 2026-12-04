# Zadania — Adaptive Cost Engine

## US1 (P1) — najpierw wybór złożoności, potem wyniki

- [X] T001 [US1] [C:4] **Przegrupuj karty i dostosuj układ (FR-001–005)**. Zmień kompozycję w `src/components/AdaptiveCostEngine.tsx` i użyj wspólnej klasy karty na istniejących korzeniach w `src/components/cost-control/RoleRoutingList.tsx`, `src/components/cost-control/KvCacheMeter.tsx` oraz `src/components/cost-control/AgentsReportPreview.tsx`. W `src/styles/sections.css` ustaw pełną szerokość TierControl, jedną kolumnę poniżej 768 px i dwie równe kolumny od 768 px, wspólne odstępy oraz zawijanie długich treści zgodnie z planem. Zweryfikuj typy przez `npm run typecheck`.
- [X] T002 [US1] [C:3] **Zaktualizuj kontrakt testowy i sprawdź regresję (FR-001–005)**. W `tests/multi-llm-cost-control.test.tsx` użyj istniejących helperów DOM/CSS do sprawdzenia pojedynczego paska na początku, kolejności i przynależności sześciu kart oraz deklaracji jednej i dwóch kolumn, pełnego rozpięcia paska i wspólnych odstępów. Zaktualizuj dotknięte selektory i snapshoty, zachowując asercje zmiany poziomu i aria-live. Uruchom `npm test` z pokryciem istniejących `tests/page-architecture.test.tsx` i `tests/landing-page-ui.test.tsx`, następnie `npm run build`.

Kolejność wykonania w jednym worktree: T001 → T002.
