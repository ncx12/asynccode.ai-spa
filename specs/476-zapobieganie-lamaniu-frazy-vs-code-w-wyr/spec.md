# Spec 476: Zapobieganie łamaniu frazy „VS Code” w wyróżnionym zdaniu #hero

## Problem
W `src/components/Hero.tsx` (element `.hero-lead-highlight`) zdanie „Your PO works in Web, your engineer continues in VS Code - zero git stash.” może złamać nazwę „VS Code” między wierszami („VS” na końcu, „Code” na początku kolejnego).

## Cel
Fraza „VS Code” w `.hero-lead-highlight` zawsze pozostaje w jednym wierszu, na desktopie i mobile.

## Wymagania
- FR-001: Fraza „VS Code” w `.hero-lead-highlight` nie może być rozdzielona między wiersze (brak złamania wewnątrz frazy).
- FR-002: Treść zdania, kolor, pogrubienie (`font-weight: 700`) i pozostała typografia sekcji #hero pozostają bez zmian.
- FR-003: Tekst (`textContent`) zdania pozostaje identyczny z obecnym.

## Kryteria akceptacji
- AC-001: Na szerokościach desktopowych i mobilnych „VS” i „Code” są zawsze w tym samym wierszu.
- AC-002: Istniejący test `tests/landing-page-ui.test.tsx` („highlights the Web + VS Code…”) nadal przechodzi.

## Poza zakresem
- Zmiany treści, kolorów, rozmiarów czcionek, układu hero i innych sekcji.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- Sprawdzić wizualnie hero na szerokości ~1440px, ~768px i ~375px: „VS Code” nie jest łamane.

[UI_SCOPE: MINOR]
