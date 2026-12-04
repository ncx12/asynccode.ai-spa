# Specyfikacja funkcji — Adaptive Cost Engine: suwak i jego trzy efekty w jednym widoku

**Gałąź** `341-adaptive-cost-engine-suwak-i-jego-trzy-e`  
**Status** Gotowa do implementacji

## Scenariusze użytkownika i odbiór

### US1 — Porównuję wpływ poziomu złożoności (P1)

Jako odwiedzający stronę chcę widzieć suwak i trzy wyniki razem, żeby móc porównać ustawienia bez przewijania do kolejnych kart.

1. Po wejściu do sekcji suwak pokazuje poziom 5, a obok lub pod nim widać tryb Spec Lite, klasy wszystkich pięciu ról oraz oszczędność wejścia z KV cache.
2. Po zmianie na poziom 1 widzę Fast-Track oraz status `Skipped` dla Architect i Designer. Na poziomie 10 widzę Full Spec oraz `Flagship` dla tych dwóch ról. Każdy z tych poziomów pokazuje właściwy wynik cache.
3. Z fokusem na suwaku mogę zmienić wartość strzałkami oraz przejść do skrajnych wartości klawiszami Home i End. Fokus pozostaje na suwaku, a czytnik ekranu ma dostęp do aktualnej wartości i jej skutków.

### US2 — Otwieram szczegóły na żądanie (P2)

Jako osoba zainteresowana uzasadnieniem wyników chcę otworzyć raport lub opis mechanizmów po zapoznaniu się z wynikami.

1. Po załadowaniu widzę opcje rozwinięcia raportu i mechanizmów poniżej demonstracji. Obie są początkowo zwinięte.
2. Mogę otwierać i zamykać każdą opcję klawiaturą. Raport pokazuje aktualny profil także po zmianie poziomu w trakcie jego wyświetlania.

## Wymagania funkcjonalne

- **FR-001** Suwak przyjmuje całkowite poziomy 1–10 z krokiem 1 i wartością początkową 5. Zachowuje widoczną etykietę, fokus, obsługę wskaźnikiem i klawiaturą oraz dostępny opis aktualnej wartości i aktualizacji.
- **FR-002** Jeden panel pokazuje aktualny tryb procesu, klasy modeli dla Intake, Architect, Designer, Developer i Reviewer oraz procentową oszczędność z KV cache. Tryb, klasy i procent pochodzą z tego samego profilu dla wybranego poziomu. Reguły profilu pozostają bez zmian, włącznie z progami 4/5 i 8/9 oraz niezależnymi progami routingu. Pominięte role mają widoczną etykietę `Skipped`.
- **FR-003** Oszczędność jest ilustracyjnym ekwiwalentem tokenów wejściowych względem wejścia bez cache, opartym na istniejącym modelu, w którym odczyt z cache ma 10% kosztu bazowego. Wskaźnik ma postać procentu bez kwoty ani symbolu waluty. Pokazany odsetek trafień do cache ma własną etykietę.
- **FR-004** Na desktopie panel wyników stoi obok suwaka. Na telefonie następuje bezpośrednio po suwaku, w tej samej kolejności odczytu, bez treści objaśniającej pomiędzy nimi. Zmiana poziomu zachowuje pozycję kontrolki i granice głównego panelu oraz położenie początku szczegółów przy stałym rozmiarze okna.
- **FR-005** Sekcja używa krótkiego angielskiego copy. Raport odpowiada aktualnemu poziomowi. Objaśnienia mechanizmów, w tym szczegóły trybów i routingu, są dostępne po rozwinięciu poniżej wyników.
- **FR-006** Odbiór obejmuje cztery zrzuty samej sekcji dla dwóch poziomów przy każdym z rozmiarów okna 1440×900 i 390×844.

## Kryteria sukcesu

- **SC-001** Przy obu wymiarach okna, po przewinięciu górnej krawędzi bloku demonstracji pod stały nagłówek strony, cały suwak i wszystkie trzy wyniki mieszczą się jednocześnie w widocznym obszarze bez dalszego przewijania i bez poziomego przepełnienia.
- **SC-002** Na każdym z dziesięciu poziomów widoczne etykiety i oszczędność zgadzają się z profilem. Na krańcach wynik wynosi odpowiednio 70% i 85% w ekwiwalencie wejścia bez cache. Zmiana poziomu przy tym samym rozmiarze okna i stanie szczegółów zachowuje układ z FR-004.
- **SC-003** Jedna kontrolka i obie opcje szczegółów są dostępne w naturalnej kolejności klawiatury. Raport odzwierciedla poziom i pominięte role.
- **SC-004** Cztery zrzuty pozwalają porównać układ, treść i stan suwaka między poziomami 1 i 10 przy obu wymiarach okna.

## Odbiór wizualny

W etapie `visual_ui_review` ustaw okno na 1440×900 lub 390×844 pikseli CSS przy skali 100%. Zwiń oba szczegóły i ustaw początek demonstracji tuż pod stałym nagłówkiem. Sprawdź rzeczywistą widoczność suwaka, trybu, wszystkich wierszy ról i procentu w oknie, również gdy cała sekcja jest wyższa od okna. Przełącz poziomy 1–10 przy stałym przewinięciu i sprawdź stabilność układu, także przy dłuższych etykietach. Zapisz po dwa zrzuty elementu sekcji w każdym rozmiarze, z zamkniętymi szczegółami i widocznym wynikiem dla odpowiednio 1 i 10. Zrzut całej sekcji dokumentuje układ, a osobna kontrola okna potwierdza widoczność bez przewijania.

## Założenia i przypadki brzegowe

- Demonstracja używa modelu ilustracyjnego. Ekwiwalent tokenów przy stawce bez cache opisuje efekt tańszego odczytu przy tej samej liczbie tokenów żądania.
- Poziomy 1 i 10 do zrzutów pokazują odmienne tryby, przejście z ról pominiętych do aktywnych i skrajne wartości metryki.
- Najdłuższe etykiety trybu i klasy oraz warunkowe adnotacje routingu muszą mieścić się także na telefonie. Adnotacje należą do szczegółów.
