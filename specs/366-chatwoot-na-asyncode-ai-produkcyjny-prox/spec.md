# Specyfikacja funkcji — Chatwoot na asyncode.ai

**Gałąź** 366-chatwoot-na-asyncode-ai-produkcyjny-prox  
**Status** Gotowa do implementacji

## Scenariusze użytkownika i akceptacja

### US1 — Uruchomienie czatu po zgodzie (P1)

Odwiedzający asyncode.ai akceptuje cookies czatu i otrzymuje działający bąbelek, gdy integracja jest aktywna.

1. Po kliknięciu „Accept chat cookies” przy zdrowym upstreamie i działającym SDK bąbelek pojawia się w czasie krótszym niż 3 s. Konfiguracja pochodzi z GET `/api/chatwoot/config` z odpowiedzią 200 JSON, a SDK ładuje się z otrzymanego `baseUrl`. Konsola nie raportuje błędu CORS, a żądanie konfiguracji nie zwraca 404.
2. Do chwili zgody, po odrzuceniu i po cofnięciu zgody bąbelek pozostaje ukryty. Cofnięcie zgody podczas uruchamiania uniemożliwia pokazanie bąbelka przez spóźnioną odpowiedź lub zdarzenie gotowości SDK.
3. Przy awarii upstreamu, przekroczeniu limitu czasu, wyłączonej integracji lub niepoprawnej konfiguracji czat pozostaje ukryty bez nieobsłużonych wyjątków. Test niezależny od produkcji może symulować te odpowiedzi.

## Wymagania funkcjonalne

- **FR-001** Produkcja udostępnia GET `/api/chatwoot/config` pod originem asyncode.ai. Proxy pobiera publiczną konfigurację marketingową z `https://panel.asyncode.ai`, bez przekazywania cookies i autoryzacji. Zachowuje status, niezmienione bajty treści po dekodowaniu transportowym i właściwe nagłówki odpowiedzi. Przy błędzie transportu, odczytu lub przekroczeniu limitu upstreamu zwraca 502. Odpowiedzi proxy są niecache'owalne.
- **FR-002** Klient po zgodzie pobiera konfigurację najpierw z same-origin, bez cookies i z `no-store`. Bezpośredni endpoint SFaaS jest jednokrotnym fallbackiem wyłącznie, gdy proxy jest niedostępne. Odpowiedź proxy oznaczająca awarię upstreamu albo wyłączoną lub niepoprawną integrację kończy próbę. Cofnięcie zgody anuluje próbę, a pobieranie konfiguracji podlega limitom czasu.
- **FR-003** Tylko w trybie deweloperskim klient może emitować krótkie komunikaty diagnostyczne o etapie i wyniku pobierania. Logi pomijają wartości konfiguracji, tokeny, treść odpowiedzi i surowe wyjątki.
- **FR-004** Aktualny mechanizm zgody, wygląd i zachowanie przy `prefers-reduced-motion` pozostają bez zmian. Obecność atrybutu `data-chatwoot-visible` na `html` odpowiada widoczności bąbelka, również po cofnięciu zgody.

## Dane i założenia

- Publiczna konfiguracja aktywnego czatu zawiera `enabled: true`, bezpieczny adres HTTPS `baseUrl` i niepusty publiczny `websiteToken`. Obowiązuje istniejąca walidacja klienta.
- Próg 3 s dotyczy pomiaru od kliknięcia do widoczności bąbelka przy zdrowych usługach i stabilnym połączeniu. Obejmuje gotowość SDK.

## Kryteria sukcesu

- **SC-001** Świeża sesja na asyncode.ai z aktywną integracją przechodzi scenariusz 1. Pomiar rozpoczyna się przy kliknięciu, kończy wraz z widocznością bąbelka.
- **SC-002** W symulacjach awarii upstreamu i opóźnionej odpowiedzi po cofnięciu zgody nie pojawia się ani bąbelek, ani atrybut widoczności. Brak nieobsłużonych wyjątków.
- **SC-003** Przepływ zgody i stan widoczności działają również przy włączonej preferencji ograniczonego ruchu.

## Odbiór wizualny

- W świeżej sesji na produkcji potwierdzić SC-001, 200 JSON na trasie same-origin i załadowanie `/packs/js/sdk.js` z `baseUrl`. Sprawdzić konsolę pod kątem CORS i wyjątków.
- Powtórzyć przy `prefers-reduced-motion: reduce`. Sprawdzić stan `data-chatwoot-visible` przed zgodą, po gotowości i po cofnięciu zgody.
