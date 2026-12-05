# Quality Gate — świetlne odblaski z kropkami

## Problem

Sekcja Quality Gate ma zyskać subtelny akcent świetlny na granicy nagłówka i treści poniżej. Dekoracja ma podkreślać nagłówek i zachować czytelność tekstu oraz kart.

**US1 (P1)** Jako osoba przewijająca stronę chcę widzieć delikatne odblaski pod nagłówkiem Quality Gate, z ruchem dopasowanym do przewijania, urządzenia i moich preferencji.

## Wymagania i przypadki brzegowe

- **FR-001** W sekcji Quality Gate wyświetl dwa półprzezroczyste radialne odblaski z drobną siatką kropek. Ogranicz dekorację do obszaru pod nagłówkiem, poniżej warstwy treści.
- **FR-002** Przesuwaj dekorację subtelnie w pionie wraz z przewijaniem, wyłącznie gdy sekcja przecina viewport. Po wejściu do widoku oblicz przesunięcie z bieżącej pozycji, również po skoku do kotwicy i odtworzeniu pozycji przewinięcia. Kursor, dotyk i pochylenie urządzenia nie sterują dekoracją.
- **FR-003** Dekoracja bez udziału w przepływie dokumentu daje 0 dodatkowego CLS i nie powoduje poziomego przewijania. Ruch korzysta z transformacji, z celem około 60 fps na ekranie 60 Hz i bez powtarzalnych kosztów układu powodowanych przez dekorację.
- **FR-004** Przy `prefers-reduced-motion: reduce` pozostaw statyczne odblaski bez paralaksy, także po zmianie preferencji w trakcie sesji. Przy braku obsługi mechanizmu obserwacji widoczności lub odczytu preferencji pokaż wersję statyczną.
- **FR-005** W light i dark wzór jest widoczny, a kontrast tekstu pozostaje co najmniej 4,5:1 dla zwykłego i 3:1 dla dużego tekstu na tle objętym dekoracją. Dekoracja jest pomijana przez technologię asystującą, nie otrzymuje fokusu i przepuszcza zdarzenia wskaźnika.
- **FR-006** Poniżej 768 px wyświetl jeden odblask o mniejszej intensywności, z zachowaniem czytelności nagłówka i kart.

## Scenariusze QA do audytu wizualnego

1. Przy 1280 px w light i dark widać dwa odblaski ze wzorem kropek pod nagłówkiem, a tekst nad dekoracją spełnia progi kontrastu. Przy 767 px i 375 px widać jeden słabszy odblask, bez poziomego przewijania i zasłaniania treści. Przy 768 px wraca drugi.
2. Na ekranie 60 Hz przewiń tę samą trasę przez sekcję przed zmianą i po niej. W śladzie wydajności sprawdź 0 dodatkowego CLS i okolice 60 fps bez powtarzalnego spadku płynności przypisanego dekoracji. Po wejściu do sekcji przez kotwicę odblaski od razu odpowiadają pozycji przewinięcia.
3. W trakcie przewijania włącz ograniczenie ruchu. Odblaski pozostają widoczne i nieruchome. Wyłącz ograniczenie ruchu przy widocznej sekcji i sprawdź wznowienie ruchu od aktualnej pozycji. Ruch kursora przy nieruchomej stronie nie przesuwa dekoracji.
4. Przejdź klawiszem Tab przez kontrolki sekcji i sprawdź drzewo dostępności. Dekoracja nie dodaje przystanku fokusu ani własnego węzła dostępności.
