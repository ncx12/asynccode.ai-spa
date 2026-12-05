Wdrożyłem rozwiązanie dla zadania „Adaptive Cost Engine: spójny routing ról Architekt/Designer w trybie Fast-Track”:

### Co zostało naprawione i dodane

1. **Routing ról i typy modeli** (`src/constants/costControl.tsx`)

   - Rozszerzono typ `ModelClass` o wariant `'On-demand'` przy zachowaniu pozostałych klas i kontraktów (`RoleRoute`, `TierProfile`, `resolveRoleRoutes`, `resolveTierProfile`).
   - Zaktualizowano `ROLE_ROUTING_TABLE` tak, aby granice pasm routingu pokrywały się z zakresami trybów `1–4` (Fast-Track), `5–8` (Spec Lite) oraz `9–10` (Full Spec).
   - Ustawiono spójny routing dla wszystkich ról: `Architect` (`1–4`: `Lightweight` z notą `concise spec & plan`, `5–8`: `Mid-tier`, `9–10`: `Flagship`), `Designer` (`1–4`: `On-demand` z notą `only if pinned`, `5–8`: `Mid-tier` z notą `UI scope only`, `9–10`: `Flagship`), `Developer` (`1–4`: `Lightweight`, `5–8`: `Mid-tier`, `9–10`: `Flagship`), `Reviewer` (`1–4`: `Mid-tier`, `5–10`: `Flagship`) oraz `Intake` bez zmian (`1–10`: `Lightweight`).
