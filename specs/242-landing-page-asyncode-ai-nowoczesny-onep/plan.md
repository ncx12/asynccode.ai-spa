# Plan — Landing page asyncode.ai (React SPA, statyczny one‑pager)

Feature branch: 242-landing-page-asyncode-ai-nowoczesny-onep
Status: Proposed (SPECIFY)
Autor: Agent Architekt

1) Strategia implementacji
- Podejście minimal‑deps: React 18 + Vite + TypeScript, brak routera i frameworków UI. Styl w CSS z tokenami.
- Komponentyzacja sekcji (Hero, USP, HowItWorks, ProductVisuals, LiveChatFab, Footer) + prosty top‑bar w Hero.
- Reuse‑First: brak istniejącego kodu (puste repo) — tworzymy od zera zgodnie z Code Graph = brak hubów.
- Assety kopiowane do public/assets/brand i public/assets/img według mapowania w spec.md.
- Smooth scroll CSS, microinteractions w CSS (transition, hover). Bez JS bibliotek.

2) Struktura projektu i pliki (do utworzenia przez Developera w etapie implement)
- package.json — skrypty dev/build/preview.
- vite.config.ts — podstawowa konfiguracja Vite + ścieżki publiczne.
- tsconfig.json — podstawowy target ESNext, JSX: react-jsx.
- index.html — meta, og, root #app.
- public/assets/brand/* (SVG) i public/assets/img/asyncode-logo-board.png — skopiowane z .sfaas-attachments/.
- src/main.tsx — bootstrap React.
- src/App.tsx — layout sekcji.
- src/styles/tokens.css — kolory/typografia.
- src/styles/globals.css — reset, base, scroll-behavior: smooth.
- src/styles/sections.css — utilsy i layout sekcji.
- src/components/Hero.tsx — hero + top‑bar nav.
- src/components/USP.tsx — lista USP.
- src/components/HowItWorks.tsx — kroki.
- src/components/ProductVisuals.tsx — obraz board.png.
- src/components/LiveChatFab.tsx — pływający placeholder.
- src/components/Footer.tsx — stopka + ikony.
- src/components/icons/LinkedIn.tsx — ikona LinkedIn.

3) Wymagania niefunkcjonalne i jakościowe
- Lighthouse 90+ we wszystkich 4 kategoriach (cel projektowy; jeśli Performance w mobile minimalnie niższe przez obraz, tolerancja -3pp po optymalizacjach lazy i wymiarach).
- Semantyka i dostępność AA: nagłówki, alt, aria, focus outline, prefers-reduced-motion.
- Bundle JS możliwie mały (<90KB gzip); unikać runtime CSS-in-JS.

4) Treść i copywriting
- Użyj tekstów z sekcji 9 spec.md. Developer może doprecyzować mikro‑copy (1–2 słowa) bez zmiany sensu.

5) Ryzyka, mitigacje i testy
- Rozmiar board.png — lazy + width/height + max-width, object-fit contain.
- Kontrast i wersje logo — test na różnych tła; fallback wersja mono‑white na ciemnym.
- Sticky nav i FAB nie mogą się nachodzić na mobile: odpowiednie z-index i offset.

6) Checklist wdrożenia i weryfikacji
- [ ] Build dev uruchamia się bez błędów (vite dev)
- [ ] Wszystkie obrazy ładują się z public/assets/*
- [ ] Smooth scroll działa
- [ ] FAB widoczny, nieklikalny (aria-disabled), ma title/toolip „Wkrótce”
- [ ] Layout poprawny w 3 breakpointach
- [ ] Lighthouse 90+ (P/A/BP/SEO)

7) Promień rażenia zmian (Blast radius)
- Brak istniejących hubów; projekt greenfield. Jedynym „hubem” będzie App.tsx — zmiany w strukturze sekcji wymagają podglądu stylów i testów responsywności.

8) Kamienie milowe
- M1: Skeleton projektu i style bazowe (tokens, globals) — dev serwer działa
- M2: Implementacja sekcji i FAB
- M3: SEO meta i OG w index.html + finalne stylowanie
- M4: QA + Lighthouse + poprawki

9) Deployment
- Netlify: publish=dist, komenda build "vite build"
- Vercel: framework Other -> Build Command: vite build, Output Directory: dist
