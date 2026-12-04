# Specyfikacja: Dodanie zasady YAGNI do sekcji DRY/KISS w Factory Constitutions

- **Branch**: `342-dodanie-zasady-yagni-do-sekcji-dry-kiss`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem i cel
Panel „Battle-tested Factory Constitutions — start building immediately” w sekcji `#how` (`src/components/HowItWorks.tsx`) prezentuje listę kluczowych zasad z centralnej stałej `FACTORY_CONSTITUTION_PRINCIPLES` (`src/constants/howItWorks.tsx`): `SOLID`, `DRY`, `KISS`, `Zero Placeholder Policy`, `Regression tests`, `.specify/memory/constitution.md`. Brakuje wśród nich zasady **YAGNI**. Celem jest dodanie zasady `YAGNI` w dokładnie takim samym formacie chipa jak `SOLID`, `DRY` i `KISS` (zgodnie z doprecyzowaniem użytkownika), bezpośrednio obok `DRY` i `KISS`, w jednym centralnym źródle prawdy.

## Wymagania i niezmienniki biznesowe
- **FR-001 (Centralne źródło danych)**: W `FACTORY_CONSTITUTION_PRINCIPLES` (`src/constants/howItWorks.tsx`) zostaje dodany wpis `{ id: 'yagni', label: 'YAGNI' }` bezpośrednio po `{ id: 'kiss', label: 'KISS' }`, bez duplikowania listy w JSX ani dodawania osobnych opisów/tooltipów.
- **FR-002 (Spójna prezentacja jak SOLID/DRY/KISS)**: Zasada `YAGNI` renderuje się jako standardowy chip `li.how-constitutions-chip` z ikoną `StrokeIcon` (`aria-hidden="true"`) i `<span>YAGNI</span>` (bez znacznika `<code>`, zarezerwowanego dla `.specify/memory/constitution.md`), dokładnie tak samo jak `SOLID`, `DRY` i `KISS`.
- **FR-003 (Trwałość i oba tryby layoutu)**: Zasada jest daną statyczną w `FACTORY_CONSTITUTION_PRINCIPLES`, więc pozostaje widoczna po przeładowaniu strony i renderuje się identycznie w obu trybach layoutu sekcji `#how` (`tabs` na desktopie i `list` na mobile / reduced-motion).

## Scenariusze QA (weryfikacja automatyczna i ręczna)
1. **Widoczność i kolejność (desktop i mobile)**: W `#how` wewnątrz `article.how-constitutions > ul.how-constitutions-principles` widocznych jest 7 chipów w kolejności: `SOLID`, `DRY`, `KISS`, `YAGNI`, `Zero Placeholder Policy`, `Regression tests`, `.specify/memory/constitution.md` — zarówno w trybie `tabs`, jak i `list`.
2. **Trwałość po przeładowaniu**: Ponowny render aplikacji / przeładowanie strony zachowuje chip `YAGNI` na liście zasad (brak ulotnego stanu klienta).
3. **Spójność semantyczna i wizualna**: Chip `YAGNI` ma ikonę SVG z `aria-hidden="true"`, etykietę w `<span>` (nie w `<code>`) oraz dziedziczy istniejące style `.how-constitutions-chip` bez łamania układu.
