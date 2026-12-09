# Spec: Wyróżnienie zdania o współpracy Web i VS Code

Branch: 473-wyroznienie-zdania-o-wspolpracy-web-i-vs
UI_SCOPE: MINOR

## Kontekst
Zdanie „Your PO works in Web, your engineer continues in VS Code — zero git stash." znajduje się w lead sekcji hero: `src/components/Hero.tsx` (element `p.hero-lead`).

## Wymagania funkcjonalne
- **FR-001**: Zdanie „Your PO works in Web, your engineer continues in VS Code - zero git stash." wyświetla się pogrubione na desktop i mobile (font-weight 700).
- **FR-002**: Znak „—" w tym zdaniu zostaje zastąpiony zwykłą pauzą ze spacjami „ - " (brak em dash w tym miejscu).
- **FR-003**: Kolor wyróżnienia to istniejący token `--color-accent-brand` (dark: #8ea2ff, light: #2f5bff). Kontrast WCAG AA (≥ 4,5:1) dla tekstu: ok. 8,3:1 na tle #09090b (dark) i ok. 5,2:1 na #ffffff (light).
- **FR-004**: Rozmiar fontu, line-height, `max-width` oraz pozostałe elementy i układ hero/sekcji bez zmian. Pogrubione fragmenty `strong` w lead pozostają bez zmian.

## Poza zakresem
- `src/constants/vscodeWorkflow.tsx` i sekcja `#vscode` (inne wystąpienia „git stash") — bez zmian.

## Checklista ręcznego QA (dla człowieka, nie dla Developera)
- Desktop i mobile: zdanie pogrubione, kolor akcentowy widoczny, czytelny.
- Motyw jasny i ciemny: kontrast czytelny, brak regresji w układzie hero.
