# Spec 633: Zamiana długich pauz (—) na myślnik (-) w całym serwisie

## Problem
Nagłówek `h2#ai-assistant-heading` (`src/components/AiAssistantShowcase.tsx`, L70) zawiera „Start from a single ticket—or drop in a full PRD.”. Podobne długie pauzy (U+2014) występują w ok. 90 miejscach w treściach landingu, cenniku, legal, kontakcie, meta tagach i testach.

## Cel
Usunąć wszystkie długie pauzy (U+2014) i zastąpić je zwykłym `-`. Decyzja użytkownika: zakres B (wszystkie widoczne teksty strony).

## Wymagania funkcjonalne
- FR-001: Żaden plik w `src/`, `tests/`, `index.html`, `public/` nie zawiera znaku U+2014 (weryfikacja: `grep -r $'—' src tests index.html public` zwraca pusto).
- FR-002: Nagłówek `#ai-assistant-heading` brzmi „Start from a single ticket-or drop in a full PRD.”.
- FR-003: Zamiana obejmuje treści widoczne (JSX, stałe tekstowe, `documentTitle`, meta/title, `aria-label`, `content:` w CSS, `<title>` w SVG), asercje testów oraz komentarze kodu.
- FR-004: Testy odwołujące się do zamienionych tekstów (np. `tests/landing-page-ui.test.tsx` L140, `tests/sales-sections.test.tsx`, `tests/legal-pages.test.tsx`) zostają zsynchronizowane i przechodzą.
- FR-005: Placeholder „nie dotyczy” `PRICING_NOT_INCLUDED` w `src/constants/pricing.ts` przechodzi z `—` na `-` razem z testami tabeli.

## Poza zakresem
- En dash (–) w zakresach liczbowych (np. „78–94%”, „1–10”) oraz symbole/strzałki (Δ, →, ─ w komentarzach).
- Dokumentacja repo (README, `specs/`, `.specify/`, `.agents/`) — nie jest treścią serwisu.
- Zmiany stylu, layoutu, animacji i copy poza zamianą znaku.

## Ręczna checklista QA (dla człowieka, nie dla Developera)
- Na preview sprawdzić nagłówek sekcji AI assistant (viewport 1229×595) — myślnik, brak złamania układu.
- Przejrzeć cennik (wiersze „-” w tabeli porównawczej) oraz stronę /terms i /privacy (tytuł karty).

[UI_SCOPE: MINOR]
