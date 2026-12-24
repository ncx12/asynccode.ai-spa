# Spec: Udział w procesie inżynierskim (multiple remotes) w nagłówku hero

## Problem
Nagłówek H1 sekcji hero (`#hero-heading` na `/`) opisuje przepływ ticket → uruchomiony proces, ale nie mówi odwiedzającemu, że jego rola (PO/inżynier) jest częścią procesu obejmującego wiele zdalnych repozytoriów. Zgłoszenie z nakładki preview wskazuje ten nagłówek jako miejsce do zmiany.

## Rozwiązanie
Dodanie trzeciej linii do H1 (istniejący wzorzec `span.hero-title-line`, `display: block`):
`You'll be part of the engineering process across multiple remotes.`

## Wymagania
- FR-001: H1 `#hero-heading` w `src/components/Hero.tsx` zawiera frazę „You'll be part of the engineering process across multiple remotes.” jako osobną linię `hero-title-line`.
- FR-002: Istniejące dwie linie H1 („Add a ticket.” / „Watch the entire engineering flow run live.”) pozostają bez zmian.
- FR-003: Lead, CTA, arch strip, etykieta `.hero-eyebrow` i wizualizacja pozostają bez zmian.
- FR-004: Test `tests/landing-page-ui.test.tsx` sprawdzający dokładny tekst H1 jest zaktualizowany; pozostałe asercje `toContain` nadal przechodzą.
- FR-005: Brak nowych plików, zmian CSS i zależności.

## Poza zakresem
- Zmiana etykiety `.hero-eyebrow` (już zawiera „ONE ENGINEER, MULTIPLE REMOTE PROJECTS” z zadania 624 — ewentualna deduplikacja to osobna decyzja produktowa).
- Przeniesienie zadania do ról Architect/Designer na modelu Opus 5.5 — to routing procesu, nie treść UI.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- [ ] Na `/` przy 1229×595 (DPR 2) H1 mieści się w hero bez obcięcia i bez nakładania się na lead.
- [ ] Na wąskim telefonie trzecia linia zawija się w obrębie kontenera.

## Uwagi
Brak DB, RBAC, nowych ekranów. Domyślny wariant copy przyjęty autonomicznie (patrz plan.md).
