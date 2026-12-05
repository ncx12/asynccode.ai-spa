# Zadania: 392 Brand PNG 300×300

- [X] T001 [US1] [C:3] **Wygeneruj PNG LinkedIn 300×300 i zweryfikuj testem**: Wyrenderuj `public/assets/brand/asyncode-linkedin-300.png` z `public/assets/brand/asyncode-logo.svg` wg `plan.md` (białe tło, wycentrowane logo 216 px szer., bez nowych zależności, HTML wrapper tylko w katalogu tymczasowym poza repo). Dodaj `tests/brand-linkedin-png.test.ts`, który czyta plik przez `fs` i sprawdza: sygnatura PNG, nagłówek IHDR = 300×300, color type ∈ {0, 2} (bez kanału alfa), rozmiar pliku < 100 KB. Uruchom `npm test` i potwierdź brak regresji.
