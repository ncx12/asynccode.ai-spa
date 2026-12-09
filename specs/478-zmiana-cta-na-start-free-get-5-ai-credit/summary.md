# Podsumowanie

- Zmieniono komunikaty CTA i pricing na kredyty AI; zachowano zapisy dotyczące weryfikacji GitHub.
- Dodano informację o braku wymogu karty pod CTA oraz wskazano GitHub i GitLab w leadzie hero.
- Zaktualizowano testy regresyjne, w tym kontrolę położenia dopisku i braku mylących fraz.

## Weryfikacja

- `npm test -- --reporter=dot`: 30 zestawów, 425 testów zaliczonych (jsdom emituje ostrzeżenia dotyczące canvas).
- `npm run typecheck`: zaliczony.
- `npm run build`: zaliczony.
