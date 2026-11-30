Wdrożyłem rozwiązanie dla zadania „HeroDotField: Płynna modulacja koloru kropek w zależności od wysokości fałdy + ciemniejsze kropki w jasnym motywie”:

### Co zostało naprawione i dodane

1. **Tokeny kolorystyczne modulacji fali i przyciemnienie kropek w motywie jasnym** (`src/styles/tokens.css`)

   - W selektorze `:root` (motyw `dark`) zachowano bez zmian bazowe tokeny `--hero-dot-field-color: #ffffff;` oraz `--hero-dot-field-alpha: 0.2;` i dodano tokeny szczytu fałdy `--hero-dot-field-crest-color: #ffffff;` oraz `--hero-dot-field-crest-alpha: 0.46;`.

   - W selektorze `:root[data-theme='light']` (motyw `light`) zwiększono kontrast bazowych kropek aktualizując `--hero-dot-field-alpha` z `0.14` na `0.26` (przy zachowaniu `--hero-dot-field-color: #000`), dodano tokeny grzbietu `--hero-dot-field-crest-color: #71717a;` i `--hero-dot-field-crest-alpha: 0.16;` oraz zaktualizowano statyczny wzór fallbacku `--hero-dots` z `fill-opacity='0.12'` na `fill-opacity='0.2'`, wykorzystując wyłącznie kolory z kanonicznej palety `tokensHexPalette`.
