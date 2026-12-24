Wdrożyłem rozwiązanie dla zadania „Zamiana długich pauz na myślnik w nagłówku sekcji AI assistant”:

### Co zostało naprawione i dodane
1. **Zamiana długich pauz (U+2014) na myślnik (`-`)** (`src/**`, `index.html`, `public/assets/brand/asyncode-loader.svg`)
   - Zastąpiono wszystkie wystąpienia znaku `—` (U+2014) zwykłym myślnikiem `-` w komponentach UI (w tym `#ai-assistant-heading` w `src/components/AiAssistantShowcase.tsx`), stałych, bibliotekach, stylach CSS, `index.html` oraz `public/assets/brand/asyncode-loader.svg`.
   - Zachowano pozostałe znaki specjalne (en dash `–`, `Δ`, strzałki, box-drawing).
2. **Aktualizacja testów** (`tests/landing-page-ui.test.tsx`, `tests/sales-sections.test.tsx`, `tests/legal-pages.test.tsx`, `tests/real-proof.test.tsx`, `tests/how-it-works.test.tsx`, `tests/scroll-parallax.test.tsx`, `tests/hero-dot-field.test.tsx`, `tests/hero-pointer-follower.test.ts`)
   - Zaktualizowano asercje tekstowe w testach, aby odpowiadały nowym literałom z `-` (oraz użyto `'\u2014'` w asercji negatywnej w `tests/landing-page-ui.test.tsx`).
   - Zweryfikowano brak wystąpień `—` w `src`, `tests`, `index.html` i `public/assets/brand/asyncode-loader.svg` oraz potwierdzono przejście wszystkich 8 powiązanych plików testowych.
