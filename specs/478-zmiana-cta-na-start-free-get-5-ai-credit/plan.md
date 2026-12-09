# Plan techniczny: Zmiana CTA, dopisek bez karty i wzmianka GitHub/GitLab

## Zakres zmian i kontrakty (Before -> After)

1. `src/components/Hero.tsx` (`fn Hero()`, 78 linii):
   - Lead (`.hero-lead`): `...on any tech stack and Git repo:` -> `...on any tech stack and GitHub or GitLab repo:`
   - Primary CTA (`a.cta-btn`): `Start free — $5 GitHub credits` -> `Start free get $5 AI credits`
   - Bezpośrednio po `<div className="hero-actions">...</div>`: dodać `<p className="hero-cta-note">No credit card required</p>` (poza kontenerem flex `.hero-actions`, aby zachować pionowe wyrównanie przycisków i regułę mobile `.hero-actions > * { width: 100%; }`).
2. `src/styles/sections.css` (okolice `.hero-actions` / `.hero-arch-strip`, L1086–1100):
   - Dodać styl `.hero-cta-note` używając istniejących tokenów CSS (`margin-top: var(--space-12)`, `font-size: var(--text-xs)`, `line-height: 1.4`, `color: var(--color-fg-muted)`).
   - Skorygować `margin-top` dla `.hero-arch-strip` z `var(--space-32)` na `var(--space-24)`, aby zachować proporcjonalny rytm pionowy.
3. `src/components/FinalCta.tsx` (`fn FinalCta()`, 82 linie):
   - Oba `a.cta-btn` (L34, L58): `($0 · $5 GitHub credits)` -> `($0 · $5 AI credits)`.
4. `src/components/Pricing.tsx` (`fn Pricing()`, 426 linii):
   - Lead sekcji (L121): `$5 GitHub Starter Credits` -> `$5 AI Starter Credits`.
   - Bez zmian w `src/constants/pricing.ts`.

## Reużycie z Code Graph i Blast Radius

- **Reużycie**: Wykorzystujemy istniejące komponenty (`Hero`, `FinalCta`, `Pricing`), stałą `PANEL_REGISTER_FREE_URL` z `src/constants/navigation.ts` oraz tokeny typograficzne/kolorystyczne z `src/styles/sections.css`. Brak nowych plików i zależności.
- **Blast Radius**: Wszystkie 3 komponenty mają `importedByCount: 1` (konsument: `src/App.tsx`), brak zmian w sygnaturach props/eksportach.
- **Powiązane testy do aktualizacji**: `tests/landing-page-ui.test.tsx`, `tests/login-dot-field.test.tsx`, `tests/page-architecture.test.tsx`, `tests/sales-sections.test.tsx`.
