### Co zostało naprawione i dodane

- Zaktualizowano testy w pliku `tests/multi-llm-cost-control.test.tsx` do nowej matrycy routingu ról dla Adaptive Cost Engine:
  - Oczekiwania dla funkcji `resolveRoleRoutes` i snapshoty zostały dostosowane do nowych zakresów pasm (1–4 / 5–8 / 9–10) i klas modelowych (w tym nowy wariant Designer: On-demand z odpowiednią notą dla Fast-Track).
- Testy przeszły poprawnie — potwierdzono, że karta „Model routing per role” prezentuje teraz "Designer: On-demand" dla tierów 1–4 oraz oddaje rzeczywisty routing SFaaS bez logicznych sprzeczności między artefaktami a trasowaniem ról.