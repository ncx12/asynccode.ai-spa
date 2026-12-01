Wdrożyłem rozwiązanie dla zadania „Paralaksa wszystkich kropek w hero + maskowanie gradientem i paralaksa dla tła „kratek” w sekcji 3”:

### Co zostało naprawione i dodane

1. **Hero: jedna warstwa kropek i wygaszenie u dołu (T001)** (`src/styles/sections.css`, `tests/hero-dot-field.test.tsx`)

   - Rozszerzono maskę `.section-hero .hero-dot-field` (`mask-image` i `-webkit-mask-image`) o dolne wygaszenie w pasie `--section-blend-height` (`transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%`)

   - Dodano regułę `.section-hero[data-dot-field='active'] .hero-section-blend::after { display: none; }`, dzięki czemu przy aktywnym canvasie nie nakłada się statyczna warstwa kropek CSS (zachowano fallback bez `data-dot-field`)

   - Zmieniono maskę `.section-shift::before` na `linear-gradient(180deg, transparent 0%, #000000 50%, transparent 100%)`, eliminując twardą krawędź na styku hero i sekcji 2

   - Zaktualizowano asercję maski `.hero-dot-field` oraz dodano asercje dla `.section-hero[data-dot-field='active'] .hero-section-blend::after` i `.section-shift::before` w `tests/hero-dot-field.test.tsx`
