# Specyfikacja: Zmiana CTA na „Start free get $5 AI credits”, dopisek bez karty i wzmianka GitHub/GitLab w hero

- **Feature Branch**: `478-zmiana-cta-na-start-free-get-5-ai-credit`
- **Complexity**: LOW
- **UI Scope**: YES

## Problem i cel

Obecne etykiety CTA oraz lead sekcji `#pricing` zawierają mylącą frazę „GitHub credits” / „GitHub Starter Credits”, która sugeruje, że kredyty dotyczą platformy GitHub zamiast kredytów AI w `asyncode.ai`. Dodatkowo sekcja `#hero` nie informuje wprost pod głównym CTA o braku wymogu karty kredytowej, a lead mówi jedynie ogólnie o „Git repo” bez wskazania GitHub i GitLab.

## Wymagania funkcjonalne i niezmienniki biznesowe

- **FR-001 (Hero CTA i podpis)**: W `src/components/Hero.tsx` etykieta głównego przycisku CTA zmienia się z `Start free — $5 GitHub credits` na `Start free get $5 AI credits` (adres `PANEL_REGISTER_FREE_URL` bez zmian). Bezpośrednio pod blokiem CTA w `#hero` wyświetlany jest czytelny, subtelny podpis `No credit card required` (widoczny na desktop i mobile, nie zaburzający wyrównania przycisków w `.hero-actions`).
- **FR-002 (Hero lead — GitHub/GitLab)**: Lead w `src/components/Hero.tsx` zastępuje ogólne `Git repo` jednoznaczną wzmianką `GitHub or GitLab repo`, zachowując istniejące wyróżnienia (`strong`, `code`, `.hero-lead-highlight`, `.hero-lead-nowrap`).
- **FR-003 (FinalCta `#contact`)**: W `src/components/FinalCta.tsx` oba wystąpienia `($0 · $5 GitHub credits)` w przyciskach CTA zmieniają się na `($0 · $5 AI credits)`.
- **FR-004 (Pricing `#pricing`)**: W `src/components/Pricing.tsx` lead sekcji zmienia `Start free ($0) with $5 GitHub Starter Credits—no credit card required.` na `Start free ($0) with $5 AI Starter Credits—no credit card required.`.
- **Inwariant (Weryfikacja GitHub)**: Wzmianki w `src/constants/pricing.ts` dotyczące weryfikacji konta GitHub (`after GitHub verification`, `GitHub verified`) pozostają bez zmian.
- **Inwariant (Brak mylących fraz)**: W wyrenderowanym landing page nie występuje fraza `GitHub credits` ani `GitHub Starter Credits` (case-insensitive).

## Scenariusze QA (Akceptacja)

1. **Hero CTA i dopisek**: Na desktopie i mobile w `#hero` główny przycisk wyświetla `Start free get $5 AI credits`, kieruje na `PANEL_REGISTER_FREE_URL`, a bezpośrednio pod wierszem akcji widoczny jest czytelny tekst `No credit card required`.
2. **Hero lead**: Tekst `.hero-lead` komunikuje działanie z repozytoriami `GitHub or GitLab repo` przy zachowaniu dotychczasowej struktury wizualnej.
3. **FinalCta i Pricing**: Oba główne przyciski w `#contact` zawierają `($0 · $5 AI credits)`, a lead w `#pricing` zawiera `$5 AI Starter Credits`.
4. **Regresja copy i pricing constants**: Cały landing page nie zawiera fraz `GitHub credits` ani `GitHub Starter Credits`, natomiast `src/constants/pricing.ts` zachowuje zapisy o weryfikacji konta GitHub.
