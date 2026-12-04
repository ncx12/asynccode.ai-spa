# Tło hero strony głównej jak na logowaniu — bez paralaksy

## Problem

Tło punktowe strony głównej może przesuwać się pod wpływem ruchu kursora, przechyłu urządzenia lub przewijania. Ma zachowywać się jak opisane tło logowania SFaaS.

## US1 (P1) — spokojne tło punktowe

Jako odwiedzający stronę główną chcę widzieć spokojną falę kropek, której położenie względem bannera nie zmienia się pod wpływem paralaksy.

## Wymagania i przypadki brzegowe

- **FR-001** — Ruch kursora, dotyk, orientacja urządzenia i przewijanie nie powodują dodatkowego przesunięcia całego pola kropek względem hero. Tło przewija się razem z sekcją także w wariancie zastępczym CSS.
- **FR-002** — Przy zwykłych ustawieniach ruchu zachowaj istniejącą falę i lokalną reakcję kropek na wskaźnik lub dotyk. Gdy płótno nie może się uruchomić, widoczny pozostaje wariant CSS.
- **FR-003** — Przy włączonym ograniczeniu ruchu kropki są widoczne i statyczne. Zmiana preferencji w trakcie oglądania przełącza tryb bez przeładowania strony.
- **FR-004** — Zachowaj treść, układ i odrębny efekt przechyłu makiety produktu w bannerze oraz dotychczasowe zachowanie strony logowania i pozostałych sekcji.

## Scenariusze QA

1. Desktop, zwykły ruch. Po wejściu na stronę kropki falują. Przesunięcie kursora między rogami sekcji i przewijanie nie przesuwają całego pola względem bannera. Makieta produktu nadal reaguje na kursor.
2. Mobile, zwykły ruch. Przechyl urządzenie, dotknij tła i przewiń stronę. Fala pozostaje widoczna, a całe pole nie przesuwa się względem bannera.
3. Desktop i mobile, ograniczony ruch. Sprawdź pierwsze wejście oraz przełączenie preferencji w obie strony przy widocznym hero. W trybie ograniczonym widoczne są statyczne kropki, a po przywróceniu zwykłego ruchu wraca fala.
4. Wariant CSS, zwykły ruch. Wymuś niedostępność kontekstu Canvas 2D. Kropki są widoczne, a przy przewijaniu ich warstwa pozostaje związana z sekcją.
