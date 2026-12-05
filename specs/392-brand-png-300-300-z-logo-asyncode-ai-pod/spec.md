# Feature 392: Brand PNG 300×300 z logo asyncode.ai (LinkedIn)

## Cel
Gotowy obraz PNG 300×300 px z logo asyncode.ai (wersja standardowa, kolorowa) do użycia jako avatar/logo firmy na LinkedIn.

## Wymagania funkcjonalne
- FR-001: Plik `public/assets/brand/asyncode-linkedin-300.png` ma dokładnie 300×300 px, format PNG, rozmiar poniżej 100 KB.
- FR-002: Źródło grafiki: `public/assets/brand/asyncode-logo.svg` (znak asyncode-mark + napis „asyncode.ai”). Kolory bez zmian: `#0D0F14`, `#2F5BFF`, `#8A8F99` z pliku źródłowego.
- FR-003: Tło białe (`#FFFFFF`), nieprzezroczyste — PNG bez kanału alfa.
- FR-004: Kompozycja wyśrodkowana, bezpieczny margines ~12% (36 px) z każdej strony; logo mieści się w obszarze ok. 216 × 39 px.
- FR-005: Logo rasteryzowane w natywnej rozdzielczości 1:1 (bez skalowania bitmapy), tak aby krawędzie były ostre.
- FR-006: Brak zmian w UI strony, komponentach React, routingu i pozostałych zasobach `public/assets/brand/`.

## Poza zakresem
- Wariant `asyncode-logo-color.svg` (jasne kolory pod ciemne tło) — niezgodny z wymaganiem kolorów standardowych.
- Zmiany w `src/components/icons/LinkedIn.tsx` i `src/components/Footer.tsx`.

## Kryteria akceptacji
- Automatyczne (test w tasks.md): wymiary 300×300, sygnatura PNG, typ koloru bez alfa, rozmiar < 100 KB.
- Checklista QA dla człowieka (poza pipeline Developera):
  - [ ] Po przycięciu do koła (podgląd avatara LinkedIn) żaden element logo nie jest ucięty.
  - [ ] Kolory wizualnie zgodne z `asyncode-logo.svg` (#0D0F14 mark/tekst, #2F5BFF pionowa kreska).
  - [ ] Napis „asyncode.ai” czytelny w pełnym rozmiarze 300 px.

[UI_SCOPE: MAJOR]
