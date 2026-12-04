Wdrożyłem rozwiązanie dla zadania „Dodanie zasady YAGNI do sekcji DRY/KISS w Factory Constitutions”:

### Co zostało naprawione i dodane

1. **Centralna lista zasad Factory Constitutions** (`src/constants/howItWorks.tsx`)

   - Dodano wpis `{ id: 'yagni', label: 'YAGNI' }` do tablicy `FACTORY_CONSTITUTION_PRINCIPLES` bezpośrednio po `{ id: 'kiss', label: 'KISS' }`, w tym samym formacie co `SOLID`, `DRY` i `KISS` (bez modyfikacji `src/components/HowItWorks.tsx` ani arkuszy stylów).

2. **Testy regresyjne** (`tests/how-it-works.test.tsx`)

   - Dodano `'YAGNI'` do `EXPECTED_PRINCIPLES` bezpośrednio po `'KISS'` w bloku `HowItWorks Factory Constitutions panel (#337 T004)` oraz zaktualizowano asercję liczby unikalnych identyfikatorów `FACTORY_CONSTITUTION_PRINCIPLES` z `6` na `7`.
