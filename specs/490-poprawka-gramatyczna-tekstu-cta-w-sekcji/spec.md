# Specyfikacja: Poprawka gramatyczna tekstu CTA w #hero — „Start free and get $5 AI credits”

**Branch**: `490-poprawka-gramatyczna-tekstu-cta-w-sekcji`
**Źródło**: poprawka etykiety wprowadzonej w FR #90 (`ecd5801`).

## Cel
Główny przycisk CTA w sekcji `#hero` ma poprawną gramatycznie etykietę: `Start free and get $5 AI credits`.

## Wymagania funkcjonalne
- **FR-001 (Etykieta CTA)**: W `src/components/Hero.tsx` tekst głównego przycisku `.cta-btn` zmienia się z `Start free get $5 AI credits` na `Start free and get $5 AI credits`.
- **FR-002 (Zachowanie)**: Adres `PANEL_REGISTER_FREE_URL`, klasy i style przycisku, dopisek `No credit card required`, przycisk `Explore VS Code Extension`, link `Book a live demo` oraz pozostałe elementy `#hero` pozostają bez zmian.
- **FR-003 (Testy)**: Asercje weryfikujące dokładną treść tego CTA w `tests/landing-page-ui.test.tsx` i `tests/login-dot-field.test.tsx` są zaktualizowane do nowej frazy.
- **FR-004 (Brak pozostałości)**: Fraza `Start free get $5 AI credits` nie występuje nigdzie w kodzie projektu (`src/`, `tests/`).

## Kryteria akceptacji
1. Główny przycisk CTA w `#hero` ma tekst dokładnie `Start free and get $5 AI credits`.
2. `grep -rn "Start free get \$5 AI credits"` w katalogu projektu (poza `specs/` historycznym) nie zwraca wyników.
3. Pakiet testów, `typecheck` i `build` przechodzą bez błędów.

## Poza zakresem
- Zmiany stylów CSS, układu lub reguł zawijania tekstu — przycisk wykorzystuje istniejące style; wydłużenie etykiety o słowo `and` nie wymaga modyfikacji CSS.
- Zmiany innych CTA (`FinalCta`, `Pricing`, topbar).

## Checklista ręcznego QA (dla człowieka, poza pipeline'em)
- [ ] Desktop (≥1024px): przycisk `Start free and get $5 AI credits` mieści się w jednej linii lub zawija się estetycznie, bez nachodzenia na `Explore VS Code Extension`.
- [ ] Mobile (375px): przycisk zachowuje pełną szerokość/wyrównanie `.hero-actions`, tekst jest czytelny w obu motywach (Light/Dark).
- [ ] Link `Start free…` prowadzi do `https://panel.asyncode.ai/en/register?plan=free`.
