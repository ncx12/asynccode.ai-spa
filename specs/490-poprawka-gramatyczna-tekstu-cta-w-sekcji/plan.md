# Plan techniczny: Poprawka gramatyczna CTA w #hero

**Tryb**: Fast-Track (3 pliki, 1 zadanie).

## Analiza Code Graph
- Hub/źródło: `src/components/Hero.tsx` (`fn Hero()`, 96 linii — poniżej progu rozmiaru; zmiana tekstu, bez nowej odpowiedzialności).
- Link `PANEL_REGISTER_FREE_URL` z `src/constants/navigation.ts` — reużywany bez zmian (brak modyfikacji).
- Konsumenci frazy: wyłącznie testy `tests/landing-page-ui.test.tsx` (linia ~255) i `tests/login-dot-field.test.tsx` (linia ~266).
- Drabinka decyzyjna: edycja literału w istniejącym komponencie; brak nowych plików, abstrakcji ani zależności.

## Zmiany
1. `src/components/Hero.tsx`: literał w `<a className="cta-btn">` (linia 57) na `Start free and get $5 AI credits`.
2. `tests/landing-page-ui.test.tsx`: asercja `heroPrimaryCtas[0]?.textContent?.trim()` na nową frazę.
3. `tests/login-dot-field.test.tsx`: `expect(markup).toContain(...)` na nową frazę.

## Blast radius
- Brak zmian w `constants/navigation.ts` (importowany przez 7 plików) — wartość URL nietknięta.
- Brak zmian CSS: `.cta-btn` i `.hero-actions` zachowują reguły; wydłużenie tekstu o `and` weryfikuje ręczny checklist w `spec.md`.

## Weryfikacja (CLI)
- `npm run test` (pakiet testów), `npm run typecheck`, `npm run build`.
- `grep -rn "Start free get" src tests` — brak wyników.
