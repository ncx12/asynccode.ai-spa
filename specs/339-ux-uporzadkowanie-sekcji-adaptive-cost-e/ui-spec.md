# Kontrakt UI/UX — Adaptive Cost Engine

Kontrakt obejmuje FR-001–005 z `spec.md` oraz zadania T001–T002 z `tasks.md`. Wzorzec wizualny wyznaczają `docs/landing-page-brief.md`, `src/styles/tokens.css` i istniejące style sekcji w `src/styles/sections.css`.

## Hierarchia i układ (FR-001–004)

W `src/components/AdaptiveCostEngine.tsx` zachowaj `#cost-control`, jego powiązanie z nagłówkiem i istniejący `.section-header` z tym samym eyebrow, H2 i leadem. Bezpośrednio pod nagłówkiem zaczyna się `.cost-plane`. Jej pierwszy element, `TierControl`, zajmuje całą dostępną szerokość kontenera na każdym ekranie i przewija się razem z sekcją. Suwak jest głównym akcentem interaktywnym. Pod nim, w obrębie tego samego paska, pozostaje jedno krótkie podsumowanie aktualnego poziomu, trybu, KV cache i statusu Architect.

| Pozycja | Poniżej 768 px | Od 768 px |
| --- | --- | --- |
| Pierwszy rząd | TierControl | TierControl przez obie kolumny |
| Grupa procesu | IntakeAssistantCard → ModeSelectionCard → RoleRoutingList | Lewa kolumna w tej samej kolejności |
| Grupa metryk | KvCacheMeter → AgentsReportPreview → ModelRangeCard | Prawa kolumna w tej samej kolejności |
| Po bloku kart | Istniejąca lista mechanizmów | Istniejąca lista mechanizmów |

Każdy komponent występuje raz. DOM ma tę samą kolejność co układ jednokolumnowy. Na desktopie kolejność czytania biegnie przez całą lewą kolumnę, a następnie prawą. Routing, KV cache i raport otrzymują własne powierzchnie kart przez `.cost-card` na istniejących korzeniach. Usuń separator i dodatkowy górny padding KV związane z dawną wspólną kartą routingu i metryki.

Zastosuj jedną kolumnę o elastycznej szerokości poniżej 768 px i dwie równe kolumny `minmax(0, 1fr)` od 768 px. Wyrównaj górne krawędzie pierwszych kart obu kolumn. Użyj `--space-24` między paskiem a kartami, między kolumnami i między kolejnymi kartami. Karty rosną wraz z treścią. Wspólna górna krawędź porządkuje układ także wtedy, gdy naturalne wysokości kart różnią się.

## Wygląd i treść (FR-004–005)

- Zachowaj tę samą powierzchnię, obrys, promień i padding z `.cost-card`, w tym mobilny padding `--space-20` w dotychczasowym zakresie. Użyj istniejących tokenów powierzchni, tekstu, obramowania i cienia w Light Mode i Dark Mode. Wyróżnij suwak przez szerokość, pozycję i istniejące oznaczenia aktywnego poziomu. Pozostałe akcenty zachowują funkcję informacyjną.
- Zachowaj wspólny styl H3 z `.cost-heading` i `.cost-intake h3`, a podnagłówki wewnątrz kart pozostaw na poziomie H4, gdzie występują. Stosuj istniejącą skalę typograficzną, font mono dla nazw artefaktów i `tabular-nums` dla poziomów, procentów i wartości porównawczych. Ikony i wewnętrzne okno raportu zachowują obecną stylistykę.
- Zachowaj angielską treść nagłówka, kart i listy mechanizmów. Pasek zachowuje etykietę „Complexity Tier”, opis, odczyt poziomu, podziałkę 1–10, pasma trybów, „Illustrative demo.” i listę Spec tracks z przykładami oraz artefaktami. Użyj istniejącego `formatCostSummary`.
- Przy wąskich kolumnach pozwól zawijać się etykietom, odznakom, nazwom plików i treści raportu. Przełącz układy wewnętrzne routingu i raportu na pionowe, gdy potrzebują więcej miejsca. Elementy siatki i flex muszą móc się zwężać (`min-width: 0`). Długie ciągi mogą łamać wiersz (`overflow-wrap: anywhere`). Zachowaj czytelność pełnych wartości oraz brak poziomego przewijania sekcji przy 768 px i na mobile.

## Interakcja, stany i dostępność (FR-005)

| Stan | Zachowanie |
| --- | --- |
| Loading / Pending | Demo używa lokalnego profilu i renderuje wynik synchronicznie przy wejściu oraz zmianie poziomu. Suwak pozostaje dostępny do kolejnego ruchu. |
| Empty | Każdy obsługiwany poziom ma komplet danych. Pominięta rola pozostaje widoczna z istniejącym „Skipped” i odpowiednią informacją w raporcie. |
| Error / Validation | Natywny zakres 1–10 z krokiem 1 i istniejące `clampTier` ograniczają wartości. Wejście spoza zakresu jest ograniczane do granicy, ułamki zaokrąglane, a `NaN` prowadzi do poziomu 5. |
| Populated / Overflow | Na starcie poziom 5. Zmiana natychmiast aktualizuje Intake, aktywny tryb, routing, KV cache, raport i podsumowanie z tego samego profilu. Reguły Mode Selection, skala Model Range i lista mechanizmów zachowują istniejącą treść. Listy i raport rosną pionowo, a treść zawija się zgodnie z regułami układu. |

Suwak pozostaje natywnym `input[type="range"]` z powiązanym `label`, opisem przez `aria-describedby` i `aria-valuetext` zawierającym poziom, tryb i zakres plików. Zachowaj cel dotykowy 44 px, obsługę dotykiem, myszą i klawiaturą (Tab, strzałki, Home i End) oraz stan `:focus-visible`. Zmiana poziomu utrzymuje fokus na suwaku. Jedno `output` powiązane z wejściem przez `htmlFor` i z `aria-live="polite"` ogłasza aktualne podsumowanie.

Aktywny poziom i tryb pozostają rozpoznawalne także przez tekst i istniejące wyróżnienie typograficzne. Grafika miernika KV uzupełnia widoczną wartość procentową, a dekoracyjne ikony pozostają ukryte przed czytnikiem ekranu. Sprawdź kontrast tekstu, suwaka i fokusu w obu motywach. Zachowaj istniejące reguły `forced-colors` oraz ograniczenie animacji zgodne z `prefers-reduced-motion`.

## Odbiór

| Scenariusz | Kryteria |
| --- | --- |
| QA-01 · Układ | W przeglądarce sprawdź desktop 1440×900 i mobile 390×844 w obu motywach. Sprawdź też szerokości 320, 767, 768 i 1280 px. Pasek jest pojedynczy i pełnoszerokościowy, karty zaczynają się pod nim, a ich liczba, grupowanie i kolejność odpowiadają tabeli układu. Lista mechanizmów zaczyna się po obu grupach. |
| QA-02 · Czytelność | Na tych samych szerokościach sprawdź wspólną oś nagłówków, równy rytm odstępów, kontrast i brak poziomego przepełnienia lub nakładania. Na poziomie 10 sprawdź zwłaszcza routing, notatki, okno raportu i nazwy modeli, również tuż po przejściu na dwie kolumny. |
| QA-03 · Regresja | Zweryfikuj poziom domyślny 5 i przejścia na 1, 4, 7 oraz 10. Sprawdź skrajne położenia, fokus, obsługę klawiaturą i dotykiem oraz zgodność wszystkich powiązanych wyników z profilem. Sprawdź etykietę, opis, odczyt wartości i pojedyncze ogłoszenie podsumowania. |

W `tests/multi-llm-cost-control.test.tsx` zaktualizuj dotknięte selektory i asercję siatki 5:7 od 1024 px. Pokryj nową kolejność DOM, pełną szerokość paska, przynależność kart i próg 768 px. Zachowaj asercje zachowania suwaka i pojedynczego `aria-live`. Zaktualizuj snapshoty, jeśli obejmują zmieniony układ. Bramki wdrożenia to `npm test`, `npm run typecheck` i `npm run build`.
