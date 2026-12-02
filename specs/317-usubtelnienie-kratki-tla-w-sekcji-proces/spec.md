# Spec: Usubtelnienie kratki tła w sekcji „Process sized to the change”

## Kontekst
Sekcja `#speckit` (komponent `src/components/TieredSpecKit.tsx`, klasa `.section-speckit`) ma pełnoekranowe tło: kropki, linię kratki oraz poświatę. Linie kratki są zbyt widoczne i konkurują z treścią.

## Cel
Linie kratki w tle sekcji `#speckit` mają być wyraźnie mniej kontrastowe (subtelniejsze), przy zachowaniu pozostałych warstw tła, układu i treści.

## Wymagania
- FR-001: Linie kratki (`.section-speckit::before`) używają przezroczystości obniżonej względem tokenu `--audit-grid-line` (ok. 50% jego krycia), w trybie jasnym i ciemnym.
- FR-002: Token `--audit-grid-line` NIE jest zmieniany globalnie (współdzielony z sekcją audit, `src/styles/sections.css` ~l.1750).
- FR-003: Kropki tła (`--hero-dot-field-*`), warstwa sweep (`.speckit-grid-sweep`), poświata (`.section-speckit::after`), układ, typografia i kolory kart pozostają bez zmian.
- FR-004: Brak zmian w JSX/treści komponentu `TieredSpecKit.tsx`.
- FR-005: Testy `tests/sales-sections.test.tsx` pozostają zielone i pilnują nowej reguły krycia.

## Poza zakresem
Zmiany kolorów kropek, animacji sweep, innych sekcji oraz tokenów motywu.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- Porównać sekcję „Process sized to the change” w trybie jasnym i ciemnym: kratka ma być ledwie widoczna, ale czytelna struktura nadal wyczuwalna.
- Sprawdzić, że sekcja Audit Pipeline (kratka w tle) wygląda jak przed zmianą.
- Sprawdzić tekst i karty w sekcji pod kątem czytelności na mobile i desktop.
