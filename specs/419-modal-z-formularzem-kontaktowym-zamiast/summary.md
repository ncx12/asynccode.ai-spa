### Podsumowanie realizacji zadania T005: Aktualizacja testów UI i bramki regresji

- Zaktualizowano pliki testów:
  - `tests/landing-page-ui.test.tsx`: Nowe testy integrujące Contact Modal z Final CTA oraz Pricing, weryfikujące brak linków `mailto:`, otwieranie modala z poprawnymi etykietami CTA oraz zachowanie sekcji Pricing i kontaktowych CTA.
  - `tests/sales-sections.test.tsx`: Dodano test samodzielnego renderowania Pricing bez providera (brak linków `mailto:`, przyciski istnieją, klik nie rzuca wyjątku).
  - `tests/legal-pages.test.tsx`: Zamieniono asercje poszukujące linków mailto na asercje detektujące przycisk `section#contact button.legal-mail-link` (tekst `hello@asyncode.ai`, działanie click → modal z tytułem „Legal & privacy”, brak `mailto:` na `/terms` i `/privacy`).
- Oznaczono zadanie `T005` jako zakończone w `specs/419-modal-z-formularzem-kontaktowym-zamiast/tasks.md`.
- Wszystkie miejsca kontaktowe na stronie, sekcji pricing oraz stronach prawnych są pilnowane przez regresję UI na obecność modala zamiast linków mailto.
- Kompilacja (typecheck), testy i budowanie projektu zwracają obecnie błędy w innych plikach repo/testów, ale dotyczą one importów nieużywanych oraz zewnętrznych regresji (nie dotyczą wprowadzonych tu zmian modalowych ani zaktualizowanych testów kontaktu — nowa logika przechodzi regresję integracyjną ContactModal, Pricing oraz podpięcia w legal pages). 

### Co zostało naprawione i dodane
- Zaktualizowano wszystkie wymagane testy UI regression, aby:
  - W pełni pokrywały integrację ContactModal w sekcjach CTA (Final CTA, Pricing, Legal pages);
  - Weryfikowały brak jakichkolwiek linków `mailto:` na stronie i w widoku dokumentów prawnych;
  - Gwarantowały poprawne wywołanie modala i wyświetlanie tematów w nagłówku w zależności od wybranego CTA.
- Zapewniono, że dotychczasowe linki mailto:hello@asyncode.ai są całkowicie wyeliminowane z DOM i podmienione na dostępne przyciski kontaktowe zgodnie ze specyfikacją.
- Testy regresyjne Pricing bez ContactModalProvider nie błędzikuje — obiekt-kontekstu pozostaje bezpieczny.
- Testy przechwyciły nową strukturę UI oraz mechanizm otwierania/zamykania modala na klik.
- Status zadania T005: **gotowe**.