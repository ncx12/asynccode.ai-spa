# Tasks 476: Nierozdzielna fraza „VS Code” w #hero

- [ ] T001 [US1] [C:2] **Owinięcie „VS Code” w nowrap**: w `src/components/Hero.tsx` owinąć tekst „VS Code” w `<span className="hero-lead-nowrap">` wewnątrz `.hero-lead-highlight` (bez zmiany treści); w `src/styles/sections.css` dodać regułę `.hero-lead .hero-lead-nowrap { white-space: nowrap; }`; w `tests/landing-page-ui.test.tsx` (przypadek „highlights the Web + VS Code…”) dodać asercję, że `.hero-lead-nowrap` istnieje i zawiera „VS Code”; uruchomić testy i `typecheck`/lint.

[UI_SCOPE: MINOR]
