# Zadania — wygaszenie kropek w sekcji 0-TO-PR WORKFLOW

## US1 (P1)

- [x] T001 [US1] [C:2] **Przypnij wygaszenie kropek do granic sekcji.** W `src/components/HowItWorks.tsx` dodaj dekoracyjny kontener `.how-backdrop-fade` wokół istniejącego tła i zachowaj referencję paralaksy na jego dziecku. W `src/styles/sections.css` dodaj wyłącznie lokalne reguły kontenera według `plan.md`, w tym maskę alfa na obu końcach, warstwowanie za treścią, brak przechwytywania wskaźnika oraz ukrycie w wymuszonych kolorach. Zachowaj przycinanie sekcji, rozszerzenie tła i obie maski pasm (FR-001–FR-003).
- [x] T002 [US1] [C:3] **Zabezpiecz kontrakt dekoracji testem regresji.** Po T001 rozszerz istniejące sprawdzenia w `tests/how-it-works.test.tsx`. Potwierdź dekoracyjny kontener pod `#how` z tłem w środku i treścią poza nim oraz lokalną regułę CSS z maską standardową i prefiksowaną, przezroczystymi końcami, pełnym kryciem wewnątrz, `inset: 0`, warstwowaniem za treścią i brakiem przechwytywania wskaźnika. Sprawdź ukrycie kontenera w wymuszonych kolorach i zachowaj asercje przycinania, pasm kropek oraz przesunięcia dziecka o ±112 px. Uruchom `npm test` i `npm run build` (FR-001–FR-003).
