# Podsumowanie T003

- Udokumentowano konfigurację GTM dla Vite w trybach development i production oraz zasady wdrożenia CSP.
- Dodano opcjonalną zmienną `VITE_GTM_CONTAINER_ID` w `.env.example` i przykład polityki CSP w `deploy/nginx/csp-google.conf`.
- Przykładowy hash CSP dotyczy bieżącego snippetu i kontenera GTM-PZK28L6G; należy go przeliczyć po zmianie snippetu lub ID.
- Testy wtyczki i pełna weryfikacja regresji pozostają w zadaniach T002 i T004.
