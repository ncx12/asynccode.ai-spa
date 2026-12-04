# Kontrakt UI/UX — Adaptive Cost Engine

Kontrakt konkretyzuje FR-001–FR-006 i SC-001–SC-004 z `spec.md` oraz zadania T001–T006 z `tasks.md`. Obejmuje sekcję `#cost-control` na stronie głównej i jej nazwę dostępną z nagłówka H2.

## Kompozycja i angielskie copy

Nagłówek sekcji **Adaptive Cost Engine** poprzedza jedno krótkie zdanie **Move the slider to see how ticket complexity changes the workflow.** Bezpośrednio po wprowadzeniu następuje demonstracja. Suwak jest główną akcją. Panel wyników jest informacyjny, a dwa rozwinięcia mają drugorzędną hierarchię.

| Blok | Desktop od 768 px | Telefon poniżej 768 px |
| --- | --- | --- |
| Regulacja | Lewa kolumna. Widoczna etykieta **Complexity Tier**, odczyt **5 / 10** dla poziomu początkowego, tor i podpisane krańce **1** oraz **10**. | Pierwszy blok, przez całą dostępną szerokość. |
| Wyniki | Prawa kolumna wyrównana do górnej krawędzi regulacji. Jedna powierzchnia z trzema grupami opisanymi niżej. | Bezpośrednio pod suwakiem, przez całą dostępną szerokość. |
| Szczegóły | Pod obiema kolumnami, w kolejności **Full Agents Report**, **How it works**. | Pod całym panelem wyników, w tej samej kolejności. |

Kolejność DOM jest wspólna dla obu układów. Każda grupa panelu ma widoczną etykietę i jest oddzielona odstępem lub subtelną linią.

| Grupa | Widoczna treść |
| --- | --- |
| **Process mode** | Aktualne `profile.track.label`. Zakresy plików, przykłady i artefakty trybów trafiają do szczegółów. |
| **Model routing** | Pięć wierszy w kolejności Intake, Architect, Designer, Developer, Reviewer. Nazwa roli po lewej, klasa po prawej. Użyj pełnych etykiet **Lightweight**, **Mid-tier**, **Flagship** i **Skipped**. Status **Skipped** ma takie samo miejsce w układzie jak klasa modelu i pozostaje czytelny jako tekst. Warunkowe notatki są dostępne w szczegółach. |
| **Input-token savings** | Wartość `profile.inputSavingsPct` w procentach z dopiskiem **Uncached-token equivalent**. Odsetek trafień `profile.kvCachePct` jest podpisany **KV cache hit rate** w raporcie. |

**How it works** wyjaśnia znaczenie metryki krótkim tekstem **This estimate compares cached input with the same input processed without a cache. Cached input is priced at 10% of the uncached rate in this example. Token counts stay the same.** Oszczędność jest ilustracyjnym ekwiwalentem wejścia bez cache, wyrażonym wyłącznie w procentach. Oba rozwinięcia to niezależne, domyślnie zamknięte `details/summary`. Raport korzysta z bieżącego profilu, zachowuje stan otwarcia po zmianie poziomu i pokazuje pominięte role. **How it works** grupuje objaśnienia Intake, trybów, klas i routingu oraz mechanizmów cache i limitów pętli. Etykieta rozwinięcia wystarcza jako tytuł jego treści.

## System wizualny i stabilność

- Zachowaj wzorzec `.container` i `.section-header`, neutralną paletę z `docs/landing-page-brief.md` oraz konwencje `.cost-card`, `.cost-heading`, `.cost-range` i okna raportu z `src/styles/sections.css`. Użyj `--color-bg-card`, `--color-border`, `--color-fg`, `--color-fg-muted` oraz `--radius-lg` z `src/styles/tokens.css`. Zastosuj obrys 1 px i wspólne tokeny obu motywów. Wykorzystaj kontrast toru i uchwytu suwaka jako główny akcent.
- Użyj `--space-24` między kolumnami i przed szczegółami, `--space-16` między suwakiem a wynikami na telefonie oraz wewnątrz panelu na telefonie, `--space-24` wewnątrz panelu na desktopie i `--space-8` jako rytmu wierszy. Wyrównaj etykiety i wartości do wspólnych osi. Użyj istniejącej skali nagłówków, `--text-small` dla wierszy, `tabular-nums` dla poziomu i procentów oraz `--font-mono` dla nazw artefaktów.
- Kolumny siatki i wiersze ról mają elastyczne tory z `min-width: 0`. Przewidź miejsce na **Fast-Track**, **Lightweight**, **10 / 10** i pięć wierszy niezależnie od poziomu. Na węższych szerokościach treści mogą się zawijać, a długie nazwy artefaktów mogą łamać wiersz. Pełne nazwy ról, klasy i metryka pozostają widoczne.
- Przy stałym rozmiarze okna i stanie rozwinięć aktualizacja poziomu zachowuje granice panelu, położenie toru oraz początek szczegółów. Uchwyt podąża za wartością. Zmiana wyników nie przesuwa dokumentu ani nie animuje jego geometrii. Zawartość otwartych szczegółów może rosnąć w dół.

## Interakcja, dostępność i stany

Natywny `input[type="range"]` ma powiązaną etykietę, zakres 1–10, krok 1 i wartość początkową 5. Obsługuje dotyk, mysz, strzałki, Home i End. Zachowuje fokus podczas aktualizacji. Pole dotyku ma co najmniej 44 px wysokości. Kolejność Tab to suwak, **Full Agents Report**, **How it works**. Enter i Spacja przełączają rozwinięcia z fokusem na `summary`. W obu motywach zachowaj widoczny `:focus-visible`, kontrast tekstu co najmniej 4,5:1 i kontrast istotnych elementów suwaka oraz wskaźnika fokusu co najmniej 3:1. Uwzględnij `forced-colors` i `prefers-reduced-motion`. Dekoracyjne ikony rozwinięć są ukryte przed czytnikiem ekranu.

`aria-valuetext` podaje poziom i tryb, np. **Tier 5 of 10, Spec Lite**. Jeden powiązany region `aria-live="polite"` podsumowuje bieżący poziom, tryb, klasy lub status wszystkich ról i oszczędność wraz z jej jednostką. Pełny panel pozostaje dostępny w kolejności dokumentu. Kolejne grupy wyników i raport nie tworzą dodatkowych regionów live.

| Stan | Zachowanie |
| --- | --- |
| Loading / Pending | Profil jest lokalny i synchroniczny. Suwak pozostaje dostępny przy zmianie, a rozwinięcia otwierają gotową treść. |
| Empty | Każdy poziom ma komplet trzech wyników i raport. Pominięte role zajmują własne wiersze z tekstem **Skipped**. Zamknięte szczegóły są stanem początkowym rozwinięcia. |
| Error / Validation | Natywne ograniczenia i `clampTier` normalizują wartość przed aktualizacją. Ułamki są zaokrąglane, wartości spoza zakresu trafiają na właściwy kraniec, a `NaN` przywraca poziom 5. Lokalny przepływ nie wymaga komunikatu o błędzie sieci ani ponowienia. |
| Populated / Overflow | Suwak, trzy wyniki i raport korzystają z jednego `resolveTierProfile` z `src/constants/costControl.tsx`. Aktualizacja następuje razem z ruchem suwaka. Raport i objaśnienia zawijają długie treści i rosną pionowo, bez poziomego przewijania sekcji. |

## Odbiór w przeglądarce

1. Przy 1440×900 i 390×844 px CSS oraz skali 100% zwiń szczegóły i ustaw górną krawędź demonstracji tuż pod stałym nagłówkiem. Suwak, odczyt poziomu, tryb, wszystkie pięć wierszy i procent z dopiskiem mieszczą się jednocześnie w widocznym obszarze. Bez dalszego przewijania, zasłonięcia przez nagłówek ani poziomego przepełnienia. Sprawdź oba motywy i przejście układu na 767/768 px.
2. Przejdź przez wszystkie poziomy, porównując teksty z profilem i obserwując tor, granice panelu i początek szczegółów przy tym samym przewinięciu. Sprawdź progi trybów 4→5 i 8→9 oraz niezależne zmiany routingu 3→4 i 6→7. Na starcie poziom 5 pokazuje **Spec Lite** i **77%**. Sprawdź Tab, strzałki, Home i End oraz aktualizację otwartego raportu.
3. Zapisz cztery zrzuty elementu `#cost-control` w jednym motywie, przy zamkniętych szczegółach i porównywalnym kadrowaniu. Zrzut dokumentuje samą sekcję. Widoczność w oknie potwierdź osobno w kroku 1, ponieważ zrzut całego elementu może objąć obszar poza oknem.

| Rozmiar okna | Poziom | Tryb | Intake / Architect / Designer / Developer / Reviewer | Oszczędność |
| --- | --- | --- | --- | --- |
| 1440×900 i 390×844, po jednym zrzucie | 1 | Fast-Track | Lightweight / Skipped / Skipped / Lightweight / Mid-tier | 70% |
| 1440×900 i 390×844, po jednym zrzucie | 10 | Full Spec | Lightweight / Flagship / Flagship / Flagship / Flagship | 85% |
