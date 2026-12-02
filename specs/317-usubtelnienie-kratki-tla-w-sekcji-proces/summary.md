Wdrożyłem rozwiązanie dla zadania „Usubtelnienie kratki tła w sekcji 'Process sized to the change'”:

### Co zostało naprawione i dodane

1. **Subtelniejsza kratka tła w sekcji `#speckit`** (`src/styles/sections.css`, `tests/sales-sections.test.tsx`)

   - W regule `.section-speckit::before` w `src/styles/sections.css` zastąpiono obie linie `linear-gradient(var(--audit-grid-line) 1px, transparent 1px)` oraz `linear-gradient(90deg, var(--audit-grid-line) 1px, transparent 1px)` wariantem `color-mix(in srgb, var(--audit-grid-line) 50%, transparent)`, obniżając krycie linii kratki bez zmiany globalnego tokenu `--audit-grid-line` w `src/styles/tokens.css` ani sekcji `.section-audit`.

   - W `tests/sales-sections.test.tsx` (test `adds a full-height grid backdrop with top/bottom fade and reduced-motion-safe light sweep on .section-speckit`) dodano asercję sprawdzającą obecność `color-mix(in srgb, var(--audit-grid-line) 50%, transparent)` w regule `.section-speckit::before`.

   - Zweryfikowano testami `npx vitest run tests/sales-sections.test.tsx tests/landing-page-ui.test.tsx` (30/30 testów zaliczonych).
