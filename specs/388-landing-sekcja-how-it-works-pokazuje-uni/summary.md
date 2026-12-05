### Co zostało naprawione i dodane

- Dodano warstwę wyróżników (agent/gate/vs oneshot) do kontraktu każdego kroku HOW jako pole `edge` i zmapowano jej wyświetlanie w `StageContract` na wszystkie layouty (desktop tabs + mobile list), zgodnie z FR‑002.
- Wprowadzono filary (pillars) sekcji #how jako eksportowane stałe i typy (`HowPillar`, `HOW_PILLARS`) oraz wyrenderowano je poniżej nagłówka sekcji, z własnymi ikonami SVG i copy wg FR‑003.
- Nagłówek sekcji, eyebrow i lead zostały przepisane zgodnie z FR‑001, podkreślając architekturę multi‑model, team agentów i Factory Constitutions.
- Zastosowano nowe style `.how-edge*` i `.how-pillars`/`.how-pillar` (mobilne i desktop), bez overflow i nie wychodząc poza istniejące zmienne kolorystyczne.
- Sprawdzono testy, build oraz typowanie. Wszystkie elementy implementacji T001 znajdują się w kodzie źródłowym zgodnie ze specyfikacją.