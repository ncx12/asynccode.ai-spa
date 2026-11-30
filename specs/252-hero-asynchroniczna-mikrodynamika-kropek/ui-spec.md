# Kontrakt UI/UX: Hero — asynchroniczna mikrodynamika kropek

**Gałąź funkcjonalna**: `252-hero-asynchroniczna-mikrodynamika-kropek`  
**Rola**: UI/UX Designer (`design_ui`)  
**Status**: Kontrakt dla etapu implementacji  
**Powiązane artefakty**: [spec.md](./spec.md), [plan.md](./plan.md), [tasks.md](./tasks.md), [ui-spec.md dla #250](../250-hero-animowana-siatka-kropek-nad-gradien/ui-spec.md), [ui-spec.md dla #251](../251-hero-paralaksa-i-subtelne-3d-dla-siatki/ui-spec.md)

## 1. System wizualny i zakres

Zachować istniejący kierunek asyncode.ai: ciemne tło Hero, białą typografię, niebieskie poświaty marki, subtelną siatkę kropek oraz duży board marki. Wykorzystywać wyłącznie tokeny z `src/styles/tokens.css` i style sekcji z `src/styles/sections.css`; nie dodawać zależności UI, nowych akcentów kolorystycznych ani widocznych kontrolek.

Canvas jest cienką warstwą dekoracyjną nad gradientem. Nie zmienia struktury treści, kolejności CTA, geometrii `.hero-grid`, copy, grafiki, podpisu ani zachowania istniejącego tilt obrazu. Kropki nie są treścią ani wskaźnikiem stanu produktu.

## 2. Kompozycja, warstwy i styl

Warstwy Hero pozostają w izolowanym kontekście sekcji i są ograniczone przez jej istniejące `overflow: hidden`:

```text
section#hero.section-hero.has-gradient (isolation: isolate)
├── ::before                 gradient i szum; bez zmian
├── canvas.hero-dot-field    aktywna mikrodynamika; dekoracyjny overlay
├── ::after                  dotychczasowy CSS fallback; widoczny gdy canvas nieaktywny
└── .container.hero-grid     tekst, CTA i board; bez zmian
```

Canvas w stanie aktywnym zajmuje sekcję bez wpływu na rozmiar layoutu (`position:absolute; inset:0`), jest pod treścią i nad gradientem, nie przechwytuje wskaźnika (`pointer-events:none`) i jest ukryty przed technologiami asystującymi. Zachować maskę górną 96px, dzięki której kropki łagodnie pojawiają się poniżej górnej krawędzi. Aktywacja canvasu wygasza istniejącą warstwę `::after`, aby uniknąć podwójnej siatki; w trybie fallback `::after` działa jak dotąd.

Wygląd punktów pochodzi z istniejącego wzoru i tokenów: kolor biały, bazowy promień 1.25px, alfa 0.2, odstęp domyślnie 24px (`--hero-dots-size`). Gęstość i rozmiar mogą być dostrojone przez nowe custom properties z kontraktu technicznego, ale wizualna gęstość ma pozostać zbliżona do obecnego kafla. Nie zwiększać kontrastu ani jasności całej siatki.

## 3. Hierarchia i treść

Jedynym Primary CTA pozostaje `See it on your backlog`; `Explore the pipeline` zachowuje styl drugorzędny. Nie dodawać etykiet, legend, tooltipów ani sterowania animacją. Tło pozostaje wtórne wobec tekstu i planszy marki; pulsy nie mogą zwracać uwagi bardziej niż nagłówek lub główne CTA.

Nie dodawać semantyki ani fokusu do kropek i canvasu. Wskaźnik nad Hero może sterować istniejącym tiltem planszy oraz subtelną paralaksą pola, ale pole nie może wzmacniać ani dublować obrotu mockupu.

## 4. Kontrakt zachowania i cztery stany

| Stan | Oczekiwane zachowanie |
| --- | --- |
| **Loading / pierwsze malowanie** | Treść i CSS fallback są widoczne od razu. Canvas nie rezerwuje dodatkowej przestrzeni, nie powoduje CLS i nie wymaga żądań sieciowych. Po poprawnej inicjalizacji warstwa canvas przejmuje rolę kropek, a fallback CSS zostaje ukryty bez widocznego błysku lub podwójnego wzoru. |
| **Empty / reduced motion** | Przy `prefers-reduced-motion: reduce` brak mikroruchu, impulsów i paralaksy kursora canvasu; pozostaje statyczne, niskokontrastowe tło zgodne z istniejącą regułą CSS (lub sam statyczny fallback). Nie wyświetla się komunikat pustego stanu — efekt jest dekoracją, a nie listą danych. |
| **Error / fallback** | Jeśli Canvas 2D, `matchMedia`, `IntersectionObserver` lub wymagane warunki aktywacji są niedostępne, canvas pozostaje nieaktywny, a istniejąca warstwa `::after` zachowuje dotychczasowy dryf. Treść Hero pozostaje widoczna i interaktywna; brak błędu nie może zmienić layoutu. |
| **Populated / overflow** | Na obsługiwanym desktopie nieregularne mikroruchy i pulsy wybranych punktów są widoczne na tle powolnego dryfu. Zdarzenia rozkładają się losowo, bez synchronizacji całej siatki i bez migotania. Przy dużej powierzchni gęstość jest ograniczana limitem punktów przez zwiększenie odstępu, zamiast zagęszczania lub przepełniania obszaru. |

Aktywacja canvasu jest ograniczona do dokładnego media query współdzielonego z `useHeroTilt`: `(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`, oraz wymaga dostępnego `IntersectionObserver` i kontekstu 2D. Na mobile, tabletach, urządzeniach coarse pointer i przy reduced motion działa dotychczasowa warstwa CSS bez mikrodynamiki canvasu.

## 5. Ruch i parametry wizualne

- **Globalny dryf**: powolny wektor sinusoidalny o amplitudzie do 8px, z okresem 28–56s zsynchronizowanym z istniejącym dryfem CSS. Ma wzmacniać poczucie ciągłości, nie wyglądać jak przesuwanie całej sekcji.
- **Mikroruch punktów**: niezależny, płynny ruch z relaksacją, ograniczony do ±6px na oś. Nie zmienia bazowej regularności siatki na tyle, by wzór wyglądał chaotycznie.
- **Impulsy**: średnio około 1.2 losowego zdarzenia na sekundę łącznie (zakres projektu 0.5–2/s). Każdy impuls trwa 180–300ms, łagodnie rozjaśnia pojedynczą kropkę maksymalnie o 40% i zwiększa promień maksymalnie o 0.5px. Zdarzenia mogą być pomijane przy zapełnionej puli; nie należy ich kumulować w późniejszy błysk.
- **Paralaksa kursora pola**: ten sam obszar i warunek aktywacji co tilt Hero. Maksymalnie ±4.5px, z miękkim wygaszaniem do zera po opuszczeniu sekcji. Ruch dot-field nie zmienia transformacji ani parametrów mockupu.
- **Rytm animacji**: płynny, dyskretny i niesynchroniczny. Zakazane są strobowanie, nagłe skoki alfa, pływanie całej kompozycji oraz ruch, który utrudnia czytanie.

## 6. Wydajność, degradacja i stabilność

Animacja działa najwyżej w 60 FPS, z ograniczeniem DPR do 2, limitem 4000 punktów i rysowaniem grupowym. Pętla nie tworzy nowych obiektów ani tablic na klatkę. Przestaje planować klatki, gdy Hero jest poza viewportem lub dokument jest w tle; po powrocie wznawia się bez skoku czasu lub serii zaległych impulsów. Zmiana preferencji ruchu natychmiast wyłącza aktywne efekty i przywraca CSS fallback.

Wymiary canvasu odpowiadają rozmiarowi CSS sekcji i nie wpływają na jej wysokość. Obsługa braku `ResizeObserver` powinna zachować poprawny rozmiar przez dostępny mechanizm bazowy albo bezpiecznie pozostawić fallback. Błąd inicjalizacji nie może ukryć tła CSS. Nie animować właściwości layoutu, gradientu ani elementów treści.

## 7. Responsywność, dostępność i czytelność

Zweryfikować co najmniej widoki 1440×900, 1024px, 768px, 390×844 i 375px. Pole zawsze pokrywa Hero, nie wystaje poza sekcję i nie powoduje poziomego scrolla. CTA, tekst i board zachowują obecny układ oraz czytelność; dekoracja nie może pogorszyć kontrastu tekstu.

Canvas musi mieć `aria-hidden="true"`, nie może być fokusowalny ani odbierać zdarzeń. Nie dodawać obsługi klawiatury ani nowych przystanków fokusu. Reduced motion ma pierwszeństwo przed wszystkimi ustawieniami viewportu i wskaźnika: brak animacji canvasu i brak paralaksy kursora. Istniejąca treść i fokus CTA pozostają bez zmian.

## 8. Kryteria odbioru wizualnego

Kontrakt jest spełniony, gdy:

- na desktopie widoczne są subtelne, niezależne ruchy i sporadyczne pulsy pojedynczych kropek, a istniejący spokojny dryf tła nadal jest czytelny;
- efekt buduje wrażenie asynchroniczności bez szumu wizualnego i nie konkuruje z treścią ani boardem;
- przy reduced motion i na mobile nie ma mikrodynamiki ani paralaksy canvasu, a fallback pozostaje spójny z dotychczasowym Hero;
- poza viewportem i w tle animacja jest zatrzymana, zaś po powrocie nie pojawia się widoczny skok;
- overlay nie wpływa na layout, kliknięcia, fokus, czytelność ani przewijanie strony;
- brak Canvas/IO/API prowadzi do płynnego fallbacku CSS bez pustego tła.

Wizualny przegląd powinien ocenić intensywność i rozkład impulsów w widoku 1440×900, neutralność w 390×844 oraz przejście aktywna warstwa ↔ fallback. Pomiar FPS, CPU, Lighthouse, CLS i kontrola listenerów należą do QA implementacji, nie do widocznego interfejsu.
