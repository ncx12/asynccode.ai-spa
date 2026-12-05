# Problem
Na karcie “Model routing per role” tryb Fast-Track (tiery 1–4) pokazuje Architekta jako “Skipped” (1–3) oraz brak spójności z artefaktami (spec.md/plan.md). Designer ma twarde “Skipped” (1–3), mimo że opis trybu mówi “no ui-spec unless a Designer is pinned”. Granice routingu są niespójne (obecnie przełamania przy 3/6/8 zamiast 4/8/10).

# Business Invariants / Edge Cases
- Fast-Track (1–4) generuje spec.md i plan.md, więc Architekt nie może być „Skipped”; powinien mieć klasę zgodną z lekkim udziałem (Lightweight) i notę „concise spec & plan”.
- Designer w Fast-Track jest opcjonalny: „On-demand” z notą „only if pinned”.
- Granice routingu dla ról pokrywają się z trybami: 1–4 / 5–8 / 9–10. Intake bez zmian.
- Uwaga „UI scope only” dla Designera obowiązuje w 5–8; dla 9–10 znika.
- Nowa etykieta modelu „On-demand” ma styl jak „Skipped” (przerywany obrys), bez wygaszania roli; zgodna z forced-colors (dziedziczenie z istniejących reguł, bez nowych animacji).

# Concrete QA Scenarios
1) resolveRoleRoutes: dla tierów 1–4 zwraca kolejno (Intake Lightweight), (Architect Lightweight + note "concise spec & plan"), (Designer On-demand + note "only if pinned"), (Developer Lightweight), (Reviewer Mid-tier).
2) resolveRoleRoutes: dla 5–8 zwraca (Intake Lightweight), (Architect Mid-tier), (Designer Mid-tier + note "UI scope only"), (Developer Mid-tier), (Reviewer Flagship).
3) resolveRoleRoutes: dla 9–10 zwraca wszystkie role = Flagship, poza Intake = Lightweight; brak noty „UI scope only”.
4) UI: w RoleRoutingList dla tier 2 i 4 nie ma już Architekta „Skipped”. Designer ma „On-demand” + „only if pinned”.
5) CSS: .cost-model[data-model-class='On-demand'] ma przerywany obrys jak „Skipped”; forced-colors dalej działają (bez nowych wyjątków).
6) Test e2e sekcji (multi-llm-cost-control.test.tsx) przechodzi: domyślny tier 5 nadal pokazuje „UI scope only”; po ustawieniu tier 10 — fraza znika.

[UI_SCOPE: MINOR]
