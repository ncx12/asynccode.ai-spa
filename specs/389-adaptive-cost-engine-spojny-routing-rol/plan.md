Zmiany kontraktów i plików (delta w istniejącej sekcji Cost Engine)

Pliki do edycji
- src/constants/costControl.tsx
  - ModelClass: dodać wariant "On-demand".
  - ROLE_ROUTING_TABLE: zmienić progi pasm (1–4 / 5–8 / 9–10) i reguły dla Architect/Designer:
    • Architect: [4, 'Lightweight', 'concise spec & plan'] → dla 5–8 'Mid-tier', 9–10 'Flagship'.
    • Designer: [4, 'On-demand', 'only if pinned'], 5–8 'Mid-tier' (zachować note 'UI scope only'), 9–10 'Flagship'.
    • Developer: 1–4 'Lightweight', 5–8 'Mid-tier', 9–10 'Flagship'.
    • Reviewer: 1–4 'Mid-tier', 5–10 'Flagship'.
- src/styles/cost-engine.css
  - Dodać reguły wizualne dla .cost-model[data-model-class='On-demand'] oraz tonować etykietę roli przy On-demand analogicznie do Skipped.
- tests/multi-llm-cost-control.test.tsx
  - Zaktualizować oczekiwane RoleRoute w describe('resolveRoleRoutes') do nowych pasm 1–4 / 5–8 / 9–10 i nowych klas.

Kontrakt Before → After
- Before: ModelClass: 'Lightweight' | 'Mid-tier' | 'Flagship' | 'Skipped'; tabele reguł z progami 3/6/8/10; Designer w 1–3 = Skipped; Architect 1–3 = Skipped.
- After: ModelClass rozszerzony o 'On-demand'; Routing bands: 1–4 / 5–8 / 9–10; Architect 1–4 = Lightweight (note), Designer 1–4 = On-demand (note), bez sprzeczności z artefaktami Fast-Track.

Uwagi dot. promienia rażenia
- Zmiana centralnego modułu costControl wpływa na RoleRoutingList i testy; brak zmian API komponentów. CSS lokalny — brak regresji w innych sekcjach.
