# Komunikacja możliwości projektowych na landing page

## Problem

Landing page przedstawia rolę Designera i artefakt `ui-spec.md`, ale nie pokazuje wprost, że asyncode.ai tworzy design systemy i złożone, responsywne layouty.

**US1 (P1)** — Jako osoba oceniająca asyncode.ai chcę poznać zakres możliwości projektowych, zobaczyć, jak są opisywane i kontrolowane w procesie, oraz znaleźć przykład ich wykorzystania.

## Wymagania i granice zakresu

- **FR-001 — Hero.** Dodaj na końcu istniejącej listy wartości „Design systems & complex layouts”.
- **FR-002 — 0-TO-PR WORKFLOW.** W etapie 02 opis wskazuje, że dla zadań UI Designer opisuje w `ui-spec.md` tokeny, wielokrotnego użytku komponenty i responsywne layouty. Część kontraktu opisująca działanie Factory wskazuje, że Designer dokumentuje reguły tokenów, komponentów i layoutów dla różnych rozmiarów ekranu. Zachowaj obecny zakres odpowiedzialności Architecta i listę artefaktów.
- **FR-003 — Quality Gate.** Dodaj „Design system consistency” jako piąty punkt listy kontroli audytu wizualnego.
- **FR-004 — RealProof.** W istniejącej wzmiance o ticketach po review uwzględnij design system i layout tej strony. Zachowaj dotychczasowe przykłady Hero, Pricing i stron prawnych.
- **FR-005 — Comparison.** Dodaj jako czwartą kartę „Design system / UI kit”. Opis karty przedstawia tokeny, biblioteki komponentów i motywy light/dark jako podstawę złożonych, responsywnych layoutów. Karta korzysta z obecnego formatu i stylu kart.
- **FR-006 — Spójność.** Każda z pięciu sekcji wnosi odrębny komunikat po angielsku. Zachowaj kolejność sekcji, istniejące style, breakpointy i animacje. Pricing i pozostałe sekcje są poza zakresem edycji.

## Scenariusze akceptacyjne

1. Na landing page w Hero jest dodatkowa pozycja, etap 02 pokazuje rozszerzony opis i kontrakt Designera, a Quality Gate zachowuje dotychczasowe cztery kontrole i wyświetla nową piątą.
2. RealProof wymienia design system i layout tej strony w kontekście ticketów po review. Comparison zachowuje trzy dotychczasowe karty i pokazuje czwartą, której opis obejmuje tokeny, biblioteki komponentów i oba motywy. Pięć sekcji nie powiela pełnych zdań.
3. Audyt wizualny porównuje wersję przed i po zmianie na telefonie (np. 390 px) i desktopie (np. 1440 px), w motywach light i dark. Nowe teksty są w całości czytelne, elementy nie nachodzą na siebie, a strona nie zyskuje poziomego przewijania. Etap 02 pokazuje uzupełniony kontrakt zarówno w desktopowym stepperze, jak i mobilnej liście. Naturalne zawijanie i wzrost wysokości sekcji są dopuszczalne.
4. Pakiety `landing-page-ui`, `how-it-works`, `sales-sections` i `real-proof` przechodzą z asercjami odpowiadającymi nowej treści i liczbie elementów.
