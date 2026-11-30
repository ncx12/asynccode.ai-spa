Wdrożyłem rozwiązanie dla zadania „Landing page asyncode.ai – nowoczesny onepager React bez backendu”:

### Co zostało naprawione i dodane

1. **Konfiguracja projektu Vite + React 18 + TypeScript** (`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `.gitignore`)

   - Skonfigurowano statyczną aplikację SPA opartą o React 18, TypeScript (tryb `strict`, `jsx: react-jsx`, `target: ESNext`) oraz bundler Vite ze skryptami `dev`, `build`, `preview`, `typecheck` oraz `test`.

   - Dodano reguły `.gitignore` wykluczające artefakty budowania (`dist/`, `node_modules/`) oraz tymczasowe pliki pomocnicze orkiestratora.

2. **Dokument bazowy HTML, metadane i punkt montowania aplikacji** (`index.html`, `src/main.tsx`, `src/vite-env.d.ts`)

   - Utworzono plik wejściowy `index.html` z atrybutem `lang="pl"`, meta `viewport`, kompletem podstawowych tagów SEO / Open Graph / Twitter Card, odwołaniem do ikony favicon SVG oraz kontenerem `#app`.

   - Dodano punkt startowy `src/main.tsx` montujący drzewo React (`StrictMode`) w elemencie `#app` oraz deklaracje typów środowiska Vite w `src/vite-env.d.ts`.

3. **Zasoby brandowe SVG, grafika produktowa i favicon** (`public/favicon.svg`, `public/assets/brand/asyncode-logo.svg`, `public/assets/brand/asyncode-logo-white.svg`, `public/assets/brand/asyncode-logo-mono-black.svg`, `public/assets/brand/asyncode-logo-mono-white.svg`, `public/assets/brand/asyncode-logo-no-tld.svg`, `public/assets/brand/asyncode-mark.svg`, `public/assets/brand/asyncode-mark-white.svg`, `public/assets/brand/asyncode-loader.svg`, `public/assets/img/asyncode-logo-board.png`)

   - Utworzono strukturę katalogów `public/assets/brand` oraz `public/assets/img` i skopiowano wszystkie dostarczone warianty logotypu/sygnetu SVG oraz zrzut tablicy `asyncode-logo-board.png` zgodnie z mapowaniem w specyfikacji.

   - Skonfigurowano statyczny `public/favicon.svg` na bazie sygnetu `asyncode-mark.svg`.

4. **Testy weryfikacyjne inicjalizacji projektu i zasobów** (`tests/project-setup.test.ts`)

   - Dodano zestaw testów jednostkowych/integracyjnych Vitest weryfikujących obecność skryptów w `package.json`, strukturę `index.html` (`lang="pl"`, `viewport`, `#app`, poprawne ścieżki favicon), integralność wszystkich plików graficznych w `public/assets/` oraz bezbłędne montowanie aplikacji w `#app`.
