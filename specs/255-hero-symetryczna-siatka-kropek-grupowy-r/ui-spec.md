# Kontrakt UI/UX: Hero — symetryczna siatka kropek + grupowy ruch falowy

**Gałąź funkcjonalna**: `255-hero-symetryczna-siatka-kropek-grupowy-r`
**Rola**: UI/UX Designer (`design_ui`)
**Status**: Kontrakt dla etapu implementacji i `visual_ui_review`
**Powiązane artefakty**: [spec.md](./spec.md), [plan.md](./plan.md), [tasks.md](./tasks.md), [ui-spec.md dla #251](../251-hero-paralaksa-i-subtelne-3d-dla-siatki/ui-spec.md), [ui-spec.md dla #252](../252-hero-asynchroniczna-mikrodynamika-kropek/ui-spec.md)

## 1. Intencja wizualna

Obecne tło Hero (#252) komunikuje „asynchroniczność” szumem: losowy jitter siatki, niezależny mikroruch każdej kropki, losowe impulsy jasności i globalny dryf. Daje to wrażenie niepokoju zamiast precyzji. Nowy kierunek to **porządek + koherentny przepływ**:

- **Porządek** — idealnie regularna, wycentrowana siatka, identyczna przy każdym wejściu na stronę.
- **Przepływ** — jedna, powolna fala biegnąca ukośnie **z prawego-górnego rogu ku lewemu-dolnemu (NE→SW)**, widoczna jako przesuwające się pasma lekkiego zagęszczenia i rozrzedzenia siatki.
- **Charakter** — prosty, nowoczesny, „premium”: tło ma oddychać, nie migotać. Ruch ma być odczytany w ciągu 1–2 sekund obserwacji, a następnie zejść na dalszy plan za nagłówkiem i CTA.

Fala jest **jedyną** dynamiką pola w trybie `ENABLE_WAVE = true`. Impulsy jasności, mikroruch OU i globalny dryf są w tym trybie wyłączone — nie mogą się nakładać na falę.

## 2. Zakres i system wizualny (Design System First)

Zmiany wizualne dotyczą wyłącznie geometrii i ruchu kropek w `canvas.hero-dot-field`. Bez zmian pozostają:

- tokeny `src/styles/tokens.css`: `--hero-dot-field-color`, `--hero-dot-field-alpha`, `--hero-dot-field-radius`, `--hero-dot-field-gap` (= `--hero-dots-size`, 24px) — zarówno w Dark, jak i Light Mode;
- style `src/styles/sections.css`: pozycjonowanie canvasu, maska górna 96px, wygaszanie `::after` przy `data-dot-field="active"`, reguły reduced motion;
- struktura, copy, CTA (`See it on your backlog` jako jedyny Primary CTA, `Explore the pipeline` jako Secondary), board marki i tilt z `src/hooks/useHeroTilt.ts`.

Nie dodawać nowych kolorów, gradientów, poświat, cieni, nowych custom properties, kontrolek ani legend. Parametry fali to stałe w kodzie (`WAVE_DEFAULTS`), nie tokeny CSS.

Warstwy sekcji — bez zmian względem #252:

```text
section#hero.section-hero.has-gradient (isolation: isolate)
├── ::before                 gradient i szum; bez zmian
├── canvas.hero-dot-field    siatka + fala + paralaksa; dekoracyjny overlay (aria-hidden)
├── ::after                  statyczny / dryfujący fallback CSS; wygaszony, gdy canvas aktywny
└── .container.hero-grid     tekst, CTA, board; bez zmian
```

## 3. Geometria siatki

| Właściwość | Wymaganie wizualne |
| --- | --- |
| Rozstaw | Stały w obu osiach, równy tokenowi `--hero-dot-field-gap` (24px), przyciągnięty do pikseli urządzenia (`round(gap·dpr)/dpr`). Kropki mają w buforze identyczne odległości — brak moiré i „pływającej” ostrości przy DPR 1, 1.5 i 2. |
| Wygląd kropki | Bez zmian: promień 1.25px, kolor i alfa z tokenów motywu (Dark: biały 0.2, Light: czarny 0.14). Wszystkie kropki mają tę samą jasność i rozmiar — fala nie moduluje alfy ani promienia. |
| Centrowanie | Środek siatki = środek sekcji Hero (tolerancja ≤ 0.5/dpr px). Układ jest lustrzanie symetryczny względem osi pionowej i poziomej sekcji: lewy i prawy margines kropek są równe, podobnie górny i dolny. |
| Pokrycie krawędzi | Siatka wychodzi poza sekcję o ≥ 1.5 komórki z każdej strony, aby przy maks. amplitudzie (10px) i maks. paralaksie (4.5px) na żadnej krawędzi nie pojawił się pusty pas. Nadmiar jest przycinany przez `overflow: hidden` sekcji. |
| Determinizm | Ten sam viewport, gap i DPR → identyczny układ przy każdym mountcie i odświeżeniu. Brak losowego przesunięcia pojedynczych kropek. |
| Limit gęstości | Gdy liczba kropek przekroczyłaby 4000, rośnie rozstaw (jak dotychczas), a siatka pozostaje wycentrowana i regularna. Nigdy nie zagęszczać ani nie obcinać asymetrycznie. |

## 4. Ruch: fala biegnąca

### 4.1. Model wizualny

Fala jest **podłużna**: każda kropka oscyluje wzdłuż osi kierunku fali (nie prostopadle), a faza zależy od jej położenia. Efekt widoczny dla użytkownika to szerokie, miękkie pasma zagęszczenia siatki, ułożone ukośnie i przesuwające się płynnie ku lewemu-dolnemu narożnikowi. Siatka nie zmienia jasności — kierunek jest czytelny wyłącznie dzięki ruchowi i lokalnej gęstości.

### 4.2. Parametry domyślne (do potwierdzenia w review)

| Parametr | Wartość domyślna | Zakres akceptowalny wizualnie | Uzasadnienie |
| --- | --- | --- | --- |
| `amplitudePx` | **8** | 6–10, twardo ≤ 10 i ≤ 0.45·gap | Przemieszczenie kropki ≤ ⅓ rozstawu: siatka pozostaje rozpoznawalna, kropki się nie mijają. |
| `wavelengthPx` | **280** | 220–320 | ~11–12 komórek na długość fali; na 1440px widoczne ~5 pasm — wystarczająco, by odczytać kierunek, bez efektu „falującej tkaniny”. |
| `speedRadPerSec` | **1.5** | 1.2–1.8 | Okres ≈ 4.2s, prędkość grzbietu ≈ 67px/s, szczytowa prędkość kropki ≈ 12px/s — spokojny, „oddychający” rytm. |
| `directionDeg` | **35** | 25–45 | Wektor falowy ku NE, grzbiety biegną ku SW. Ukos łagodniejszy niż 45° harmonizuje z poziomym układem treści Hero. |
| `phaseOffset` | **0** | dowolny | Brak wpływu wizualnego poza przesunięciem startu. |

**Niezmiennik czytelności**: iloczyn `amplitudePx · 2π / wavelengthPx` ≤ 0.25 (dla wartości domyślnych ≈ 0.18). Gwarantuje to, że lokalne zagęszczenie siatki mieści się w ±25% rozstawu — pasma są wyczuwalne, ale siatka nigdy nie wygląda na zdeformowaną ani nie tworzy zlewających się par kropek. Kombinacje przekraczające ten próg (np. 10px / 160px) są wizualnie odrzucane, nawet jeśli mieszczą się w technicznych clampach.

> **Uwaga dla implementacji**: `spec.md` i `tasks.md` różnią się nazewnictwem (`devicePixelRatio`/`wavePhase` vs `dpr`/`waveTime`/`phaseSin`/`phaseCos`) i zakresami clampów (amplituda ≤ 10 vs ≤ min(12, 0.45·gap); wavelength [160, 480] vs [120, 640]; DPR [1, 2] vs [1, 4]). Wybór nazw należy do implementacji, ale clamp amplitudy musi łącznie spełniać **≤ 10px i ≤ 0.45·gap**, a DPR używany do snappingu musi być tym samym (≤ 2) co skala bufora w `syncSize()`.

### 4.3. Jakość ruchu

- **Koherencja**: kropki o tej samej fazie przestrzennej poruszają się identycznie; żadna kropka nie odstaje od fali.
- **Ciągłość**: brak skoku na pierwszej klatce (offsety policzone dla t = 0 przed pierwszym rysowaniem), brak skoku po powrocie z karty w tle lub ponownym wejściu Hero w viewport (dt ograniczone do 0.1s), brak resetu fazy po zmianie motywu.
- **Resize / zmiana DPR**: siatka jest ponownie wycentrowana, a faza fali zachowana — fala płynie dalej bez cofnięcia. Przestawienie pozycji kropek przy samym resize jest akceptowalne (akcja inicjowana przez użytkownika), ale bez białego/pustego błysku canvasu.
- **Zakazane**: migotanie alfy, strobowanie, nierówny krok klatek, „pływanie” całej kompozycji jako bloku (to rola paralaksy, nie fali), jakikolwiek losowy element.

## 5. Paralaksa i współdziałanie z tiltem

- Paralaksa jest **globalnym offsetem rysowania** dodawanym do lokalnych pozycji fali: wszystkie kropki przesuwają się o ten sam wektor, maks. ±4.5px na oś (`HERO_TILT_MAX_DEG · PARALLAX_PX_PER_DEG`), z wygładzaniem ~180ms i miękkim powrotem do zera po opuszczeniu sekcji.
- Kursor nie zmienia fazy, kierunku ani amplitudy fali. Użytkownik poruszający myszą widzi siatkę lekko „podążającą” za kursorem, przy czym pasma fali biegną dalej niezakłócone.
- Tilt boardu (`--hero-tilt-x/y`, ±3°) pozostaje bez zmian; pole kropek nie dubluje ani nie wzmacnia obrotu boardu.
- Brak artefaktów: brak rozdwojenia kropek, smużenia ani szarpnięć przy szybkim ruchu kursora i przy wejściu/wyjściu kursora z sekcji.

## 6. Kontrakt czterech stanów

Efekt jest dekoracją, nie danymi — stany interpretujemy jako stany warstwy tła.

| Stan | Oczekiwane zachowanie |
| --- | --- |
| **Loading / pierwsze malowanie** | Treść Hero i fallback CSS `::after` są widoczne od razu; canvas nie rezerwuje miejsca i nie wywołuje CLS ani żądań sieciowych. Po inicjalizacji canvas rysuje siatkę już w pozycji fali dla t = 0 i dopiero wtedy wygasza `::after` — bez klatki z podwójną siatką i bez klatki z pustym tłem. |
| **Empty / reduced motion** | Przy `prefers-reduced-motion: reduce` canvas nie jest aktywowany (`display: none`, brak rAF, brak fali i brak paralaksy pola). Widoczny jest statyczny, regularny wzór CSS `::after` (`animation: none`, `opacity: 0.4`). Zgodnie z polityką #252 **nie** pozostawiamy paralaksy w tym trybie. Brak komunikatu pustego stanu. |
| **Error / fallback** | Brak Canvas 2D, `matchMedia` lub `IntersectionObserver` → canvas nieaktywny, fallback `::after` działa jak dotąd (dryf CSS na desktopie). Treść i CTA w pełni interaktywne; awaria nie może ukryć tła ani zmienić layoutu. |
| **Populated / overflow** | Desktop ≥ 1024px z precyzyjnym wskaźnikiem: pełna siatka, fala i paralaksa. Duże viewporty (np. 2560×1440, 3840×2160) — siatka wycentrowana, rozstaw rośnie przez limit 4000 punktów, krawędzie pokryte; fala ma tę samą prędkość w px/s niezależnie od rozdzielczości. Poza viewportem lub w karcie w tle — animacja wstrzymana. |

## 7. Responsywność

| Viewport | Zachowanie |
| --- | --- |
| **1440×900** (referencja) | Canvas aktywny: siatka 24px wycentrowana, widoczne ~5 ukośnych pasm fali. Podstawowy widok do oceny kierunku i intensywności. |
| **1024–1366px** | Canvas aktywny; centrowanie i symetria marginesów zachowane; liczba widocznych pasm proporcjonalnie mniejsza (~4). |
| **≥ 1920px** | Canvas aktywny; brak pustych pasów przy krawędziach; ewentualnie większy rozstaw przez limit gęstości. |
| **768px, 390×844, 375px**, urządzenia dotykowe | Canvas nieaktywny (media query `HERO_TILT_MEDIA_QUERY`). Widoczny dotychczasowy fallback CSS — bez zmian w tej funkcji. Brak poziomego scrolla, brak wpływu na układ CTA. |

Obserwacja (poza zakresem): kafel fallbacku CSS jest zakotwiczony w lewym-górnym rogu, a jego dryf biegnie ku SE, więc nie jest wycentrowany ani zgodny z kierunkiem fali. Ponieważ oba tryby nigdy nie są widoczne jednocześnie, nie blokuje to odbioru; ewentualne ujednolicenie fallbacku to kandydat na osobny FR.

## 8. Dostępność i czytelność

- Canvas: `aria-hidden="true"`, `pointer-events: none`, brak fokusu i brak obsługi klawiatury — bez zmian.
- Reduced motion ma pierwszeństwo nad viewportem i wskaźnikiem; zmiana preferencji w trakcie sesji natychmiast dezaktywuje canvas i czyści bufor.
- Kontrast tekstu Hero nie może się pogorszyć: fala nie zmienia alfy ani promienia, więc jasność tła jest stała w czasie. Siatka nie może przyciągać wzroku bardziej niż nagłówek lub Primary CTA.
- Ruch jest wolny (okres ≈ 4s, prędkość kropki ≤ ~15px/s), łagodny i nie stanowi zagrożenia dla osób wrażliwych na ruch (brak błysków, brak szybkiego przesuwu dużych płaszczyzn).
- Brak nowego copy — nie dodawać etykiet, tooltipów ani tekstów alternatywnych dla dekoracji.

## 9. Wydajność i stabilność obrazu

- Cel 60 FPS na desktopie przy liczbie kropek nie większej niż obecnie (± 1 kolumna/wiersz zapasu, limit 4000).
- Jedno `beginPath` + jedno `fill` na klatkę dla całej siatki; ≤ 1 wywołanie trygonometryczne na kropkę (faza przestrzenna prekomputowana); zero alokacji w `tick`/`draw`/`stepDots`.
- DPR bufora ≤ 2; snapping rozstawu i początku siatki do pikseli urządzenia eliminuje migotanie i nierówną ostrość.
- Feature flag `ENABLE_WAVE` (stała w kodzie, bez UI): `false` przywraca dokładnie dotychczasowe zachowanie #252 — do porównania A/B w review.

## 10. Kryteria odbioru wizualnego (`visual_ui_review`)

Kontrakt jest spełniony, gdy:

1. W 1440×900 kropki tworzą idealnie regularną siatkę; marginesy lewy/prawy oraz górny/dolny są równe (z uwzględnieniem maski górnej 96px).
2. Po przeładowaniu strony układ siatki jest identyczny.
3. W ciągu ~2s obserwacji można jednoznacznie wskazać kierunek ruchu: ukośnie z prawego-górnego ku lewemu-dolnemu narożnikowi.
4. Ruch jest jednolity i płynny — brak kropek poruszających się niezależnie, brak pulsów jasności, brak globalnego „pływania” kompozycji.
5. Siatka pozostaje czytelna w każdej fazie fali: kropki nie zlewają się w pary, nie pojawiają się puste pasy przy krawędziach.
6. Ruch kursora daje subtelny, jednolity offset całej siatki (≤ 4.5px) bez przerywania fali; tilt boardu działa jak dotąd.
7. Przełączenie motywu (Dark ↔ Light) natychmiast zmienia kolor/alfę kropek bez resetu fali i bez błysku.
8. Reduced motion: brak canvasu i ruchu, widoczny statyczny wzór CSS; 390×844: fallback bez zmian, brak poziomego scrolla.
9. Brak migotania przy DPR 1 i 2; brak skoku po powrocie z karty w tle i po resize okna.
10. Hierarchia Hero bez zmian: nagłówek i `See it on your backlog` pozostają najsilniejszymi akcentami; tło jest wyraźnie wtórne.

Raport `visual_ui_review` kończy się sekcjami `#### Podsumowanie`, `#### Punkty`, `#### Szczegółowa analiza` oraz linią `VERDICT: APPROVED` lub `VERDICT: CHANGES_REQUESTED`. Pomiar FPS, alokacji, liczby rAF/IO i Lighthouse należy do QA implementacji, nie do oceny wizualnej.
