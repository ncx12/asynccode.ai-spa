# Plan implementacji — Adaptive Cost Engine

**Gałąź** `341-adaptive-cost-engine-suwak-i-jego-trzy-e`  
**Specyfikacja** `spec.md`

## Kontekst techniczny i analiza Code Graph

Sekcja działa w React i TypeScript, uruchamianych przez Vite. `src/App.tsx` osadza `AdaptiveCostEngine` na stronie głównej, a `src/main.tsx` ładuje wspólne arkusze CSS. Zachować wejście i kotwicę `#cost-control` oraz powiązanie z nagłówkiem sekcji. Vitest i jsdom służą do testów komponentów oraz kontraktów CSS.

| Moduł | Rozmiar i odpowiedzialność | Projekt |
| --- | --- | --- |
| `src/constants/costControl.tsx` | 300 linii, 9 konsumentów według grafu | Współdzielony resolver i typy. Bez zmian w progach, formułach ani eksportach. Zachować pełny zestaw testów danych. |
| `src/components/AdaptiveCostEngine.tsx` | 86 linii, 2 konsumentów | Jeden stan poziomu oraz jeden profil dla suwaka, panelu i raportu. Kompozycja z trzema wynikami i dwoma rozwinięciami. |
| `src/components/cost-control/` | Komponenty od 34 do 112 linii | Uprościć `TierControl`, `RoleRoutingList` i `KvCacheMeter`. Użyć `AgentsReportPreview` i istniejących kart mechanizmów w szczegółach. |
| `src/styles/sections.css` i `src/styles/sections-flow.css` | 4597 i 427 linii | Zlokalizowane style demonstracji w nowym `src/styles/cost-engine.css`, importowanym przez komponent sekcji. Usunąć zastąpione reguły dotyczące wyłącznie sekcji, pozostawić wspólne tokeny i style używane przez raport lub inne sekcje. |
| `tests/multi-llm-cost-control.test.tsx`, `tests/landing-page-ui.test.tsx` | Bezpośredni test komponentu i test wejścia przez stronę | Zastąpić asercje sześciu kart i dawnego układu. Zachować pokrycie resolvera, mechanizmów, kotwicy i pozostałych sekcji. |

## Projekt i drabinka decyzji

1. **FR-001 i FR-002.** Użyć bieżących typów `ComplexityTier` i `TierProfile`, funkcji `clampTier`, `resolveTierProfile` oraz natywnego `input[type=range]`. Własność stanu pozostaje w sekcji. `TierControl` pozostaje kontrolowany, zachowuje etykietę, liczbową wartość z trybem w `aria-valuetext` oraz jeden krótki, powiązany z suwakiem komunikat `aria-live="polite"`. Tryb wyrenderować w panelu z `profile.track.label`. Lista ról zachowuje kolejność `profile.routes` i widoczne nazwy klas, także `Skipped`. Tryb oraz wiersze dzielą stabilne miejsca niezależnie od stanu.
2. **FR-003.** `KvCacheMeter` wykorzystuje `inputSavingsPct` jako procentowy ekwiwalent wejścia bez cache. Resolver liczy tę wartość z odsetka trafień i relacji stawek 0,1. Proponowana etykieta to **Input-token savings** z krótkim dopiskiem **Uncached-token equivalent**. Pełne objaśnienie założenia umieścić w szczegółach mechanizmów. Zachować rozróżnienie między tą wartością a `kvCachePct`, który można pokazać jako osobno podpisany odsetek trafień.
3. **FR-005.** Za panelem użyć dwóch natywnych `details/summary` z etykietami **Full Agents Report** i **How it works**, domyślnie zamkniętych. Pierwszy używa `AgentsReportPreview` z bieżącym profilem, drugi istniejących `IntakeAssistantCard`, `ModeSelectionCard`, `ModelRangeCard` i `COST_CONTROL_MECHANISMS`. Objaśnienia trybów pochodzą z `SPEC_TRACKS`. Warunkowe notatki routingu i limity pętli należą do szczegółów. Redagować powtórzenia w nagłówkach i opisach w obrębie sekcji.
4. **FR-004.** CSS Grid z jedną kolumną bazowo i dwiema od 768 px. Kolejność DOM to suwak, wyniki, szczegóły. Stosować istniejące tokeny, stabilne kolumny i wysokości wierszy uwzględniające najdłuższe etykiety, cyfry tabelaryczne tam, gdzie zapobiegają zmianie szerokości, i elastyczne łamanie treści. Zachować obszar dotykowy min. 44 px, widoczny fokus, obsługę wymuszonych kolorów i ograniczonego ruchu. Osobny arkusz ma jedną odpowiedzialność i chroni wspólny arkusz przed dalszym wzrostem.
5. **FR-006.** Użyć istniejących testów Vitest dla logiki, semantyki, aktualizacji DOM i reguł CSS. Weryfikację rzeczywistej geometrii i cztery zrzuty wykonać w etapie `visual_ui_review` zgodnie z kryteriami w specyfikacji. Projekt nie wymaga zależności przeglądarkowej w pakiecie aplikacji.

## Kontrakt danych i regresja

`TierControl` przyjmuje bieżący poziom i tryb oraz zgłasza poziom po normalizacji. Rodzic oblicza profil na podstawie tego poziomu i przekazuje jego wartości do komponentów prezentacji. Rozwinięcia mają lokalną, natywną interakcję i nie są montowane ponownie przy zmianie poziomu. Dane żyją wyłącznie w sesji komponentu. Zakres obejmuje istniejącą stronę, bez nowych tras, API, persystencji ani zmian w schemacie.

Testy zachowują przypadki graniczne i wszystkie role, sprawdzają dostępny suwak, kolejność sekcji, domyślne zamknięcie szczegółów i raport reagujący na zmianę poziomu. Testy CSS sprawdzają nowy arkusz i współdzielone reguły, które pozostają używane. Przejście przez stronę główną weryfikuje kotwicę oraz część kontraktu treści. Bramki z katalogu głównego to `npm run typecheck`, `npm test` i `npm run build`.

## Kontrola zgodności z konstytucją

Przed i po projekcie obowiązują izolacja worktree, jedna definicja reguł profilu, podział odpowiedzialności między kompozycją, prezentacją i stylem oraz weryfikacja CLI przypisana do zadań. Współdzielone arkusze są objęte testami regresji po przeniesieniu reguł. Wnioski z analizy, kontrakt danych i kroki walidacji znajdują się w tym planie, bez powielania w osobnych dokumentach.
