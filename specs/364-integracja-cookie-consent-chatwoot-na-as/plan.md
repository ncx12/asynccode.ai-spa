# Plan integracji zgody i Chatwoot

## Kontrakt przed → po

- `App` renderuje landing lub istniejący dokument prawny → wspólny punkt montowania zgód i czatu dla `/`, `/terms` i `/privacy`; zachowaj routing.
- Witryna statyczna bez czatu → po zgodzie bezpośredni GET z `credentials: 'omit'` do publicznego originu SFaaS z `VITE_SFAAS_ORIGIN`. SFaaS musi dopuścić origin `https://asyncode.ai`. Zweryfikuj adres, nazwy pól i publiczny kontrakt z wdrożeniem SFaaS przed implementacją mapowania. Konfiguracja musi dostarczyć wartości wymagane przez SDK (`baseUrl`, `websiteToken`); token witryny jest publicznym identyfikatorem SDK.
- Gdy fetch odrzuca się z przyczyn transportowych i nadal obowiązuje ta sama zgoda → jeden GET przez proxy. Wynik anulowany, HTTP spoza 2xx, błędny JSON lub wyłączona integracja kończą próbę bez inicjalizacji.

## Pliki i odpowiedzialności

- `src/App.tsx` (219 linii, 7 konsumentów w grafie), `App` → cienkie podpięcie wspólnej instancji hooka, bannera i efektu Chatwoot obok zawartości trasy; zachowaj `LandingPage`, `LegalPage` i `resolveRoute`. Regresja przez konsumentów w `tests/landing-page-ui.test.tsx` i `tests/legal-pages.test.tsx`.
- `src/hooks/useCookieConsent.ts`, `useCookieConsent` → stan `unset | accepted | rejected`, wersjonowany klucz `asyncode.chatwoot-consent.v1`, bezpieczny odczyt i zapis; synchronizacja innych kart przez zdarzenie `storage`.
- `src/components/CookieConsentBanner.tsx`, `CookieConsentBanner`, oraz `src/styles/cookie-consent.css` → dostępny region z akcjami i istniejącym linkiem `/privacy`, po decyzji trwały przycisk ustawień przy końcu strony. Użyj tokenów kolorów i fokusu projektu; przy zmianie widoku przenoś fokus do dostępnego elementu sterującego.
- `src/lib/chatwoot.ts`, `activateChatwoot` → zwraca funkcję dezaktywacji dla efektu React. Użyj `fetch`, `AbortController` i natywnego elementu `script`. Waliduj jawnie `enabled === true`, bezwzględny HTTPS dla URL instalacji i niepusty token; buduj adres SDK z zatwierdzonego URL. Ładuj skrypt raz, sprawdzaj aktualność zgody przed `chatwootSDK.run` i przy `chatwoot:ready`; deduplikuj inicjalizację także w StrictMode. Przy cofnięciu anuluj fetch, zamknij okno i ukryj launcher, również przy spóźnionej gotowości. Po ponownej zgodzie pokaż gotową instancję lub dokończ nową próbę.
- `server/chatwoot-config.mjs`, `createChatwootConfigHandler` → opcjonalny proces Node z natywnym HTTP i fetch. Hosting kieruje wyłącznie `/api/chatwoot/config` do procesu na tym samym originie, przed obsługą statycznego SPA. Upstream to stała ścieżka i `surface=marketing` względem serwerowego `SFAAS_ORIGIN`; przyjmuj tylko GET, bez przekazywania cookies lub auth, bez podążania za przekierowaniami. Przekaż status, Content-Type i body bez parsowania; stosuj timeout, `Cache-Control: no-store` i odpowiedź 502 przy awarii połączenia. `README.md` opisuje komendę startu, port i regułę routingu dla hostingu.
- `src/constants/legal.ts` (196 linii), `PRIVACY_POLICY` → popraw opis localStorage, cookies i cofnięcia zgody; istniejący renderer bez zmian. Regresja w `tests/legal-pages.test.tsx`.

## Reużycie i weryfikacja

- FR-001–006 pokrywają istniejący routing, renderer Privacy, tokeny, React i natywne API przeglądarki/Node. Nowe moduły ograniczają się do stanu, prezentacji, cyklu SDK i opcjonalnego endpointu. Brak nowych zależności; Vite nadal generuje statyczne wejścia.
- Użyj Vitest/jsdom oraz mocków fetch/SDK w `tests/chatwoot-consent.test.tsx`; użyj lokalnego mocka HTTP w `tests/chatwoot-config-proxy.test.ts`. Uruchom `npm test`, `npm run typecheck` i `npm run build`.
- Sprawdź komendy SDK w [dokumentacji Chatwoot](https://www.chatwoot.com/hc/user-guide/articles/1677587234-how-to-send-additional-user-information-to-chatwoot-using-sdk).
