# Zgoda na Chatwoot na asyncode.ai

## Problem

Odwiedzający mogą uruchomić opcjonalny czat po świadomym wyborze. Witryna potrzebuje trwałej zgody i możliwości jej cofnięcia, a konfigurację czatu dostarcza SFaaS.

## Reguły i przypadki brzegowe

- **US1 (P1)** — Jako odwiedzający mogę zaakceptować lub odrzucić czat, a następnie zmienić decyzję.
- **FR-001** — Na stronach marketingowych, w tym Terms i Privacy, nowy odwiedzający widzi lekki, niemodalny banner z równorzędnymi opcjami „Accept chat cookies” i „Reject chat cookies” oraz odnośnikiem do Privacy. Natywne przyciski działają klawiaturą, mają widoczny fokus i mieszczą się na telefonie.
- **FR-002** — Zapisz obie decyzje w localStorage. Brak lub błędna wartość oznaczają brak zgody. Przy niedostępnym zapisie decyzja obowiązuje w bieżącej karcie do przeładowania. Po wyborze link lub przycisk „Cookie settings” umożliwia ponowne otwarcie bannera i zmianę decyzji.
- **US2 (P1)** — Jako odwiedzający mogę użyć czatu po zgodzie także przy niedostępnym CORS.
- **FR-003** — Przed zgodą, po odmowie i po cofnięciu nie rozpoczynaj żądań konfiguracji ani inicjalizacji Chatwoot. Po zgodzie wykonaj cross-origin GET do SFaaS pod `/api/integrations/chatwoot/config?surface=marketing` i uruchom widget wyłącznie przy poprawnej konfiguracji z `enabled === true`. Asyncode.ai nie przechowuje prywatnych sekretów Chatwoot.
- **FR-004** — Cofnięcie zgody zamyka czat i usuwa dostęp do launchera. Spóźnione odpowiedzi konfiguracji, ładowania skryptu lub sygnału gotowości nie mogą pokazać ani ponownie zainicjować widgetu. Kolejna akceptacja przywraca czat bez duplikatów.
- **FR-005** — Gdy bezpośrednie pobranie konfiguracji kończy się błędem transportu (w tym CORS), aplikacja raz próbuje same-origin GET `/api/chatwoot/config`. Proxy przekazuje status, typ treści i treść odpowiedzi SFaaS bez zmiany payloadu. Wyłączony widget, odpowiedź HTTP z błędem lub niepoprawne dane pozostawiają czat wyłączony.
- **US3 (P2)** — Jako odwiedzający mogę przeczytać w Privacy, kiedy czat używa cookies i jak cofnąć zgodę.
- **FR-006** — Sekcja „Local storage and cookies” opisuje lokalny zapis decyzji, przeznaczenie cookies czatu, wczytanie po zgodzie i dostęp do „Cookie settings”. Zweryfikuj nazwy i przeznaczenie cookies dla używanego wdrożenia Chatwoot przed aktualizacją tekstu.

## Scenariusze QA

1. Czysta sesja na `/` lub bezpośrednio na `/privacy` → banner widoczny, zero żądań do konfiguracji, SDK i Chatwoot. Odmowa i przeładowanie → nadal zero żądań, dostępne ustawienia.
2. Akceptacja → jedno pobranie konfiguracji, przy `enabled: true` jeden skrypt i jedna inicjalizacja. Przeładowanie odtwarza zgodę. `enabled: false` i niepoprawny payload nie uruchamiają SDK.
3. Otwarty czat → cofnięcie zgody zamyka okno i ukrywa launcher. Cofnięcie podczas fetchu lub przed gotowością SDK daje ten sam efekt. Ponowna zgoda przywraca jeden widget.
4. Symulacja CORS → jedno wywołanie proxy, przekazana odpowiedź aktywuje widget tylko przy prawidłowych danych. Awaria obu ścieżek pozostawia działającą stronę bez czatu.
5. Audyt wizualny → telefon i desktop, obsługa klawiaturą, brak zasłoniętych istotnych treści, uruchomienie czatu i wysłanie wiadomości po zgodzie. Privacy zawiera zaktualizowany opis, a ustawienia zgody są dostępne na trasach prawnych.
