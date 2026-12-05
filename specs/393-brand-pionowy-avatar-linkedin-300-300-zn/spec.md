# Spec: Pionowy avatar LinkedIn 300×300 (znak nad napisem)

## Cel
Dodać do repozytorium grafikę avatara LinkedIn: znak `asyncode` na górze, pod nim napis „asyncode.ai”. Wynik: źródłowy SVG oraz PNG 300×300 px.

## Wymagania
- FR-001: Plik `public/assets/brand/asyncode-linkedin-stacked-300.svg`, `viewBox="0 0 300 300"`, z pełnoprostokątnym białym tłem (`#FFFFFF`).
- FR-002: Znak pochodzi z `public/assets/brand/asyncode-mark.svg` (kolory `#0D0F14` i akcent `#2F5BFF` bez zmian).
- FR-003: Napis „asyncode.ai” jako ścieżki (bez `<text>` i bez zależności od czcionek), glify skopiowane z `public/assets/brand/asyncode-logo.svg`: „asyncode” w `#0D0F14`, „.ai” w `#8A8F99` (jak w pliku źródłowym).
- FR-004: Znak zajmuje 46% szerokości płótna (138 px z 300 px); w zakresie 45–50%.
- FR-005: Napis ma szerokość 130 px (43%); odstęp między dolną krawędzią znaku a górną krawędzią napisu wynosi 24 px (8% wysokości).
- FR-006: Kompozycja wyśrodkowana poziomo i pionowo (środek bbox ±1 px od 150,150).
- FR-007: Cała kompozycja mieści się w kole o promieniu 132 px (150 px − 12% promienia), czyli każdy piksel niebiało-nie-biały leży w promieniu ≤ 132 px od środka.
- FR-008: Plik `public/assets/brand/asyncode-linkedin-stacked-300.png` wyrenderowany z SVG: dokładnie 300×300 px, typ RGB (bez kanału alfa), białe tło, bez rozmycia (ostry).
- FR-009: SVG i PNG są wizualnie identyczne (różnica pikseli po renderowaniu SVG w tej samej skali ≈ 0 na poziomie tolerancji antyaliasingu).

## Poza zakresem
- Zmiany w istniejących plikach w `public/assets/brand/`.
- Podpięcie avatara w kodzie (np. `src/components/Footer.tsx`, `src/components/icons/LinkedIn.tsx`) oraz pliki z FR #70.

## Ręczna checklista dla człowieka (nie jest zadaniem Developera)
- Otworzyć PNG i SVG w przeglądarce i porównać wygląd.
- Wgrać PNG jako avatar na LinkedIn i sprawdzić podgląd w kole.

[UI_SCOPE: MAJOR]
