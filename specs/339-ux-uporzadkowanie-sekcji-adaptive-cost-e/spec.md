# Adaptive Cost Engine — uporządkowanie sekcji

## Problem

Suwak złożoności znajduje się między kartami, a routing ról i metryka KV cache dzielą jedną kartę. Użytkownik powinien od razu znaleźć regulator i móc prześledzić decyzje procesu niezależnie od metryk.

## US1 (P1) — najpierw wybór złożoności, potem wyniki

- **FR-001** Bezpośrednio pod nagłówkiem sekcji pokaż jeden pełnoszerokościowy pasek TierControl z istniejącym, aktualizowanym podsumowaniem. Pasek otwiera blok treści i przewija się razem z sekcją.
- **FR-002** Od 768 px pokaż dwie kolumny. Lewa zawiera kolejno Intake Assistant, Mode Selection i Role Routing. Prawa zawiera kolejno KV Cache, Agents Report i Model Range. Każdy element występuje raz.
- **FR-003** Poniżej 768 px pokaż jedną kolumnę w kolejności TierControl → Intake → Mode → Routing → KV Cache → Agents Report → Model Range. Kolejność czytania odpowiada kolejności na ekranie.
- **FR-004** Zastosuj spójny wygląd nagłówków kart, równe odstępy między kartami i wspólną górną krawędź kolumn. Karty mogą mieć naturalną wysokość, gdy wyrównanie tworzyłoby nadmierne puste miejsce. Treść mieści się w kartach również tuż przy zmianie układu.
- **FR-005** Zachowaj teksty nagłówka, kart i końcowej listy mechanizmów oraz działanie suwaka, w tym dostępność klawiaturową i komunikat podsumowania.

## Niezmienniki i przypadki brzegowe

- Suwak otwiera się na poziomie 5, ma zakres 1–10 i krok 1. Zmiana poziomu nadal aktualizuje Intake, aktywny tryb, routing, KV cache, raport i podsumowanie według dotychczasowych reguł.
- Podsumowanie pozostaje jednym komunikatem powiązanym z suwakiem i ogłaszanym przez czytnik ekranu. Lista mechanizmów zaczyna się po bloku kart.
- Długie etykiety routingu, fragmenty raportu i nazwy trybów pozostają czytelne bez poziomego przepełnienia.

## Scenariusze QA

- **QA-01 (FR-001–003)** Przy 320 i 767 px sprawdź kolejność siedmiu elementów i jedną kolumnę. Przy 768 i 1280 px sprawdź pełną szerokość paska, skład i kolejność obu kolumn.
- **QA-02 (FR-004)** Przy tych samych szerokościach sprawdź odstępy, wygląd nagłówków, brak poziomego przewijania sekcji i czytelność najdłuższych tekstów przy poziomie 10.
- **QA-03 (FR-005)** Po wejściu na stronę sprawdź poziom 5. Ustaw kolejno 1, 4, 7 i 10, w tym przy użyciu klawiatury, i porównaj powiązane wyniki z dotychczasowymi. Sprawdź powiązanie etykiety, wartości i podsumowania z suwakiem oraz zachowanie treści sekcji.
