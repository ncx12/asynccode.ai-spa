# Plan techniczny: Dodanie zrzutu ekranu do sekcji `#telemetry`

## Analiza Code Graph i drabinka reużycia
- **Moduł docelowy**: `src/components/ProductVisuals.tsx` (`usedBy: 2` — `src/App.tsx`, `tests/sales-sections.test.tsx`). Brak wpływu na Hub Files (`Blast Radius`: lokalny, 1 komponent UI + 1 arkusz stylów + 1 plik testowy).
- **Reużycie istniejących stylów (poziom 2 drabinki)**: W `src/styles/sections.css` (linie 2772–2788) istnieją już gotowe klasy dla grafiki w `#telemetry`: `.visuals-figure`, `.visuals-frame`, `.visuals-img`. Nie tworzymy nowych wrapperów, komponentów ani zależności.
- **Konwencja zasobów**: Statyczne obrazy w projekcie leżą w `public/assets/img/` (jak `public/assets/img/board.png` w `src/components/Hero.tsx`).

## Pliki do dodania / modyfikacji (Before → After)
1. **`public/assets/img/telemetry-decisions.png`** *(nowy plik)*
   - Kopia binarnego pliku `.sfaas-attachments/zrzut-ekranu-1.png` (2588×1774 PNG).
2. **`src/components/ProductVisuals.tsx`** *(edycja `ProductVisuals()`)*
   - *Before*: `<header className="section-header">...</header>` bezpośrednio przed `<ul className="telemetry-grid">`.
   - *After*: Pomiędzy `<header>` a `<ul className="telemetry-grid">` dodany blok:
     ```tsx
     <figure
       className="visuals-figure"
       aria-label="Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai"
     >
       <div className="visuals-frame">
         <img
           src="/assets/img/telemetry-decisions.png"
           alt="Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai"
           width={2588}
           height={1774}
           className="visuals-img"
           loading="lazy"
           decoding="async"
         />
       </div>
     </figure>
     ```
3. **`src/styles/sections.css`** *(edycja `.visuals-figure`, linia ~2772)*
   - *Before*: `.visuals-figure { width: 100%; }`
   - *After*: `.visuals-figure { width: 100%; margin-bottom: var(--space-24); }` (spójne z rytmem `var(--space-24)` pozostałych bloków w `#telemetry`).
4. **`tests/sales-sections.test.tsx`** *(rozszerzenie `describe('#telemetry')`)*
   - *After*: Nowy test weryfikujący istnienie pliku `public/assets/img/telemetry-decisions.png`, renderowanie `figure.visuals-figure` z `aria-label`, `img.visuals-img` z `src`, `alt`, `width`, `height`, `loading="lazy"`, `decoding="async"` oraz brak `<figcaption>` i tekstu wewnątrz figury; zachowanie istniejących asercji (`board.png`, brak `[style]`, brak `h4–h6`).

## Weryfikacja CLI
- `npm run typecheck` (`tsc --noEmit`)
- `npm test` (`vitest run`)
- `npm run build` (`tsc --noEmit && vite build`)
