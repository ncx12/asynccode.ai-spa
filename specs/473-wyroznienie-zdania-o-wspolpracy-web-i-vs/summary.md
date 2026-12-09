Wdrożyłem rozwiązanie dla zadania „Wyróżnienie zdania o współpracy Web i VS Code (pogrubienie, zwykła pauza, kolor)”:

### Co zostało naprawione i dodane

1. **Sekcja Hero — wyróżnienie zdania w lead** (`src/components/Hero.tsx`, `src/styles/sections.css`)

   - Zdanie „Your PO works in Web, your engineer continues in VS Code - zero git stash.” w `p.hero-lead` zostało owinięte w `<strong className="hero-lead-highlight">`, a długi myślnik („—”) zastąpiony zwykłą pauzą ze spacjami („ - ”).

   - W `src/styles/sections.css` dodano regułę `.hero-lead .hero-lead-highlight { color: var(--color-accent-brand); font-weight: 700; }` obok `.hero-lead strong`, co zapewnia pogrubienie i kolor akcentowy spójny z design systemem w obu motywach (dark/light).

2. **Testy regresji UI** (`tests/landing-page-ui.test.tsx`)

   - Dodano test weryfikujący obecność `strong.hero-lead-highlight`, treść „Your PO works in Web, your engineer continues in VS Code - zero git stash.” oraz brak znaku „—” w `.hero-lead` (13/13 testów w `tests/landing-page-ui.test.tsx` przechodzi).
