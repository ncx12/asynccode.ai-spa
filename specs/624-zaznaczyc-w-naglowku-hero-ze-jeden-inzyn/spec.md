# Spec: Zaznaczenie w hero, że jeden inżynier obsługuje wiele zdalnych projektów

## Problem
Sekcja hero na stronie głównej (`/`) nie komunikuje, że jeden inżynier może obsługiwać wiele zdalnych projektów (GitHub/GitLab) jednocześnie. Zgłoszenie z nakładki preview wskazuje lead (`p.hero-lead`) jako miejsce problemu.

## Rozwiązanie (wybrane: opcja A)
Opcja A (domyślna): dopisanie frazy do etykiety `.hero-eyebrow` nad nagłówkiem H1, bez zmiany długości leadu i bez nowych elementów.
Nowy tekst etykiety: `AUTONOMOUS SPEC-TO-PR SOFTWARE FACTORY · ONE ENGINEER, MULTIPLE REMOTE PROJECTS · WEB + VS CODE + MCP`.

## Wymagania
- FR-001: Etykieta `.hero-eyebrow` w `src/components/Hero.tsx` zawiera frazę „ONE ENGINEER, MULTIPLE REMOTE PROJECTS”.
- FR-002: Pozostałe elementy hero (H1, lead, CTA, arch strip, wizualizacja) pozostają bez zmian.
- FR-003: Test `tests/landing-page-ui.test.tsx` oczekujący dawnego tekstu etykiety jest zaktualizowany.
- FR-004: Etykieta zawija się poprawnie na wąskich ekranach (styl `overflow-wrap: anywhere` już istnieje w `src/styles/sections.css`; bez zmian CSS).

## Poza zakresem
- Zmiany lead/H1, nowe sekcje, zmiany CSS i animacji.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- [ ] Na `/` przy szerokości 1229 px i na telefonie etykieta nie wychodzi poza kontener.

## Uwagi
Pokrywa się z zakresem Fast-Track (2 pliki). Brak migracji, RBAC, nowych ekranów.
