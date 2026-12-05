# Plan techniczny: 392 Brand PNG 300×300

## Code Graph (wejście)
- `src/components/icons/LinkedIn.tsx` (`LinkedInIcon`, używany przez `Footer.tsx`) — tylko kontekst; bez zmian.
- Brak Hub Files do modyfikacji; zmiana dotyczy wyłącznie zasobu statycznego i jednego testu.

## Drabinka decyzyjna
1. Potrzebne dla FR-001..006: jeden plik PNG + test weryfikujący.
2. Reuse: istniejący `public/assets/brand/asyncode-logo.svg` (nie tworzymy nowej grafiki).
3. Natywne API: rasteryzacja headless Chromium (już zainstalowany w `~/.cache/ms-playwright/chromium-1255`).
4. Brak nowych zależności (`sharp`, `cairosvg`, `PIL` nieobecne — nie dodajemy); `package.json` bez zmian.
5. Nowy kod: tylko `tests/brand-linkedin-png.test.ts` (vitest).

## Geometria (canvas 300×300)
- Obszar logo: szer. 216 px (300 − 2×36), wys. 216 / 5.5518 ≈ 39 px; pozycja x = 42, y ≈ 130.5 (wyśrodkowanie).
- Tło: `#FFFFFF`, pełne krycie.
- Okrąg: promień 150 px; najdalszy narożnik logo ≈ √(108² + 19.5²) ≈ 110 px → zapas ok. 40 px od krawędzi koła.

## Rasteryzacja
- Tymczasowy HTML poza repozytorium: body 300×300, `margin:0`, białe tło, `<img src="…/asyncode-logo.svg" width="216">` wyśrodkowany absolutnie.
- Render: `chrome --headless --screenshot=<out>.png --window-size=300,300 --force-device-scale-factor=1` z białym tłem.
- Wynik zapisać jako `public/assets/brand/asyncode-linkedin-300.png`.

## Wpływ (blast radius)
- Brak importów zmienianych; konsumenci `LinkedInIcon` nietknięci.
- Regresja: istniejący `npm test` (vitest run) musi przejść bez zmian w pozostałych testach.
