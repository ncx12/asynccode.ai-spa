# Plan: Usubtelnienie kratki tła (#speckit)

## Analiza (Code Graph + drabinka)
1. Potrzebne dla FR-001: tak — zmiana wyłącznie krycia linii.
2. Istniejący moduł do rozszerzenia: reguła `.section-speckit::before` w `src/styles/sections.css` (linie ~4440–4465), która już używa `var(--audit-grid-line)`.
3. Natywne API: `color-mix(in srgb, …)` — już użyte w tej samej regule dla kropek; brak nowej zależności.
4. Nowe pliki/tokeny: brak. Nie dodajemy tokenu globalnego.

## Zmiana
- `src/styles/sections.css`: w `.section-speckit::before` dwie linie `linear-gradient(var(--audit-grid-line) 1px, …)` zastąpić wariantem `color-mix(in srgb, var(--audit-grid-line) 50%, transparent)`.
- Hub/blast radius: `--audit-grid-line` jest współdzielony z `.section-audit` (sections.css ~l.1750) — nie modyfikujemy tokenu w `src/styles/tokens.css`, więc sekcja audit pozostaje bez zmian.
- Testy: `tests/sales-sections.test.tsx` — dopisać asercję na `color-mix(… var(--audit-grid-line) …50%`; istniejące asercje (`var(--audit-grid-line)`, brak `#`/`rgba(`, maska 180deg) pozostają ważne.

## Poza zakresem
Brak zmian w komponencie `TieredSpecKit.tsx`, kropkach, sweep, poświacie, tokenach motywu i innych sekcjach.
