Feature: Adaptive Cost Engine — spójny routing ról Architekt/Designer w Fast-Track (tiers 1–4)

Problem
- Karta „Model routing per role” pokazuje dla tierów 1–3: Architect = Skipped, Designer = Skipped; od tier 4 Architect = Mid-tier. Fast-Track (1–4) generuje jednak spec.md/plan.md, więc Architect nie może być „Skipped”. Opis trybu wskazuje również „no ui-spec unless a Designer is pinned”, co wymaga stanu opcjonalnego dla Designera zamiast „Skipped”.

Business Invariants / Edge Cases
- Fast-Track (1–4): Architect nie jest „Skipped” — ma klasę Lightweight z notą „concise spec & plan”.
- Fast-Track (1–4): Designer jest opcjonalny — nowa klasa modelu „On-demand” z notą „only if pinned” (etykieta wizualnie subtelna jak „Skipped”).
- Granice routingu wyrównane do zakresów trybów: 1–4 / 5–8 / 9–10 (zmieniamy progi 3→4 i 6→8 w tablicy reguł).
- Pozostałe role dopasowane do nowych granic: Developer 1–4 = Lightweight; Reviewer 1–4 = Mid-tier; Intake bez zmian.
- Brak zmian w artefaktach ścieżek (SpecTrack), aria-live i dostępności; styl „On-demand” dziedziczy przerywany obrys jak „Skipped”.

Concrete QA Scenarios
1) Tier 2 i 4 (Fast-Track):
   - Architect: Lightweight, note: "concise spec & plan"; Designer: On-demand, note: "only if pinned".
   - Developer: Lightweight; Reviewer: Mid-tier; Intake: Lightweight.
   - W sekcji podsumowania: "Architect: Lightweight", "Designer: On-demand", noty widoczne w wierszach.
2) Tier 5 (Spec Lite): Architect: Mid-tier; Designer: Mid-tier (note: "UI scope only"); Developer: Mid-tier; Reviewer: Flagship.
3) Tier 8 (Spec Lite górna granica): nadal Architect: Mid-tier; Designer: Mid-tier (note: "UI scope only"); Developer: Mid-tier; Reviewer: Flagship.
4) Tier 9–10 (Full Spec): Architect/Designer/Developer/Reviewer = Flagship; Intake = Lightweight. "Epic split" cue bez zmian.
5) Styl: .cost-model[data-model-class='On-demand'] ma przerywany obrys, tło transparentne, kolor subtelny; .cost-route[data-model-class='On-demand'] .cost-route-role w kolorze subtelnym.
6) Test resolveRoleRoutes aktualizowany: w pasmach 1–4 / 5–8 / 9–10 oczekiwane RoleRoute zgodne z powyższą matrycą; build i testy przechodzą.

[UI_SCOPE: MINOR]
