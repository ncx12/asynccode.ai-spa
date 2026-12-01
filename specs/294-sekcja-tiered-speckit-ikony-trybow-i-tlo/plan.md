# Plan techniczny: Tiered SpecKit — ikony trybów i tło kart

## Reużycie z Code Graphu (Reuse-First)
- `src/components/icons/StrokeIcon.tsx` (HUB, 9 konsumentów) — reużyty bez zmian do rysowania 3 ikon trybów (`size={20}`, `aria-hidden="true"`, `stroke="currentColor"`).
- `src/constants/costControl.tsx` (`SPEC_TRACKS`, `SpecTrack` — HUB, 10 konsumentów) — wyłącznie odczyt, bez modyfikacji.
- `src/styles/tokens.css` — wyłącznie istniejące tokeny (`--hero-dots`, `--hero-dots-size`, `--hero-dots-blend`, `--color-accent-{success,info,brand}`, `--color-accent-{success,info,brand}-soft`), bez nowych wartości hardkodowanych i bez edycji pliku.

## Zakres zmian (3 pliki)
1. `src/components/TieredSpecKit.tsx`:
   - Dodać lokalny helper `renderTrackIcon(trackId: SpecTrack['id'])` zwracający `StrokeIcon` z 3 odrębnymi motywami SVG (`fast-track`: błyskawica, `lite`: warstwy/delta, `full-spec`: siatka 4 modułów).
   - W `.speckit-card-head` owinąć ikonę (`.speckit-card-icon`, `aria-hidden="true"`) i `<h3 className="speckit-card-title">{track.label}</h3>` w `.speckit-card-title-group`, utrzymując niezmieniony `textContent` elementu `h3`.
2. `src/styles/sections.css`:
   - Na `.speckit-card` dodać `position: relative; overflow: hidden; isolation: isolate;` oraz `position: relative; z-index: 1;` dla `.speckit-card > *`.
   - Zdefiniować lokalne zmienne `--speckit-accent` i `--speckit-accent-soft` per `[data-track='fast-track' | 'lite' | 'full-spec']` z istniejących tokenów akcentów i użyć ich dla `.speckit-card-icon`, `.speckit-scope` oraz poświaty.
   - Dodać statyczne warstwy `::before` (siatka `--hero-dots` + miękka ukośna fala przez `mask-image`, `mix-blend-mode: var(--hero-dots-blend)`) i `::after` (`radial-gradient` z `var(--speckit-accent-soft)`). Bez `animation`, bez zmian w `:hover`.
   - W istniejącym bloku `@media (forced-colors: active)` wyłączyć `.speckit-card::before, .speckit-card::after { display: none; }`.
3. `tests/sales-sections.test.tsx`:
   - Dodać zwięzły test w `describe('#speckit')` weryfikujący obecność unikalnej dekoracyjnej ikony `svg[aria-hidden="true"]` w każdej z 3 kart oraz statyczne reguły `--hero-dots` i `forced-colors: active` w `src/styles/sections.css`.

## Blast Radius & Weryfikacja
- Brak zmian w Hub Files (`StrokeIcon.tsx`, `costControl.tsx`, `tokens.css`) — zerowy promień rażenia na inne sekcje.
- Weryfikacja CLI: `npx vitest run tests/sales-sections.test.tsx tests/landing-page-ui.test.tsx`, `npm run typecheck` (lub `tsc --noEmit`) i `npm run build`.
