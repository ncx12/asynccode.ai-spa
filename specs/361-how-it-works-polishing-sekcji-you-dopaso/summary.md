Wdrożyłem rozwiązanie dla zadania „How It Works: polishing sekcji „You” + dopasowanie wysokości panelu bez scrolla”:

### Co zostało naprawione i dodane

1. **Etykieta „You” w `StageContract` (`src/components/how-it-works/StageContract.tsx`, `src/styles/sections-flow.css`)**

   - Dodano wewnętrzny `span.how-contract-actor-badge` w `dt[data-actor="you"]` z dekoracyjną ikoną użytkownika z `StrokeIcon`, zachowując semantykę listy definicji `dl/dt/dd` oraz dostępny tekst `You`.

   - Dodano style etykiety (subtelne tło `--color-accent-soft`, obramowanie `--color-border-hover`, zaokrąglenie `9999px`, padding i wyrównanie linii `align-items: start` oraz `line-height: 1.5` dla opisów `.how-contract-desc`), zachowując dotychczasowy kolor sukcesu dla `APPROVED`.
