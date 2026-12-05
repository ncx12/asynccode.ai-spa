# Plan: Pionowy avatar LinkedIn 300×300

## Analiza (Code Graph + pliki źródłowe)
- Źródła: `public/assets/brand/asyncode-mark.svg` (viewBox 0 0 81.97 100) i `public/assets/brand/asyncode-logo.svg` (wordmark: bbox x 108.08–552.78, y 10.71–87.94; „asyncode” `#0D0F14`, „.ai” `#8A8F99`).
- Code Graph: brak modułów kodu aplikacji importujących grafikę; brak Hub Files w zasięgu. Blast radius: zero.
- Reuse: ścieżki znaku i napisu kopiowane 1:1 z plików źródłowych (bez przerysowywania, bez nowych zależności).

## Decyzje projektowe
- Pliki wynikowe: 2 pliki assetów + 1 test (3 pliki, tryb Fast-Track).
- Znak: `<g transform="translate(81 42.54) scale(1.683542)">` — szer. 138 px, wys. 168.35 px.
- Napis: `<g transform="translate(53.41 231.76) scale(0.292327)">` — szer. 130 px, wys. ~22.6 px, bbox y 234.89–257.47.
- Odstęp znak–napis: 234.89 − 210.89 = 24 px (8%). Pionowy środek bloku: (42.54 + 257.47)/2 = 150.
- Najdalszy narożnik bbox od środka: ~127.7 px ≤ 132 px (margines ≥12% promienia).
- Renderowanie PNG: headless Chromium (zainstalowany w cache Playwright) lub inny renderer; wynik konwertowany do RGB bez alfa.

## Weryfikacja (automatyczna, w ramach T001)
- Test odczytuje nagłówek PNG (IHDR: 300×300, color type 2 = RGB), sprawdza brak chunku `tRNS`.
- Test sprawdza obecność `viewBox="0 0 300 300"`, białego prostokąta tła, braku `<text>`, kolorów `#0D0F14`, `#2F5BFF`, `#8A8F99`.
- Test sprawdza z PNG: bbox niebiałych pikseli wyśrodkowany (±1 px) i zawarty w kole r=132.

## Ryzyka
- Różnice antyaliasingu SVG vs PNG — tolerancja progu koloru, nie wymóg bit-w-bit.
