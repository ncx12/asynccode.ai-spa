# Problem
Domyślny motyw powinien być zawsze „dark”, jeśli użytkownik nie ma zapisanej lokalnej preferencji. Obecnie:
- ThemeToggle.getInitialTheme() zwraca 'light' gdy brak atrybutu html[data-theme].
- Atrybut html[data-theme] nie jest inicjalizowany podczas startu aplikacji.
Efekt: świeży użytkownik może zobaczyć motyw domyślny z tokenów (ciemny), ale brak html[data-theme='dark'] nie ustawia color-scheme: dark; i stan przełącznika startuje jako 'light'. Wymagana jest spójna inicjalizacja motywu na starcie z domyślnym 'dark' i poszanowaniem zapisanej preferencji (localStorage).

# Business invariants / Edge cases
- Jeśli localStorage['ui.theme'] ∈ {'dark','light'} — należy bezwarunkowo respektować i zastosować na html[data-theme].
- Jeśli brak zapisanej preferencji — ustawiamy html[data-theme='dark'] (ignorujemy prefers-color-scheme).
- Zapis preferencji po kliknięciu w ThemeToggle pozostaje bez zmian (klucz 'ui.theme').
- Bezpieczny dostęp do localStorage (try/catch) — brak wyjątków w środowisku bez dostępu.
- Inicjalizacja powinna nastąpić przed renderem React, aby zminimalizować migotanie motywu oraz by color-scheme: dark działało globalnie.

# Concrete QA scenarios
1) Nowy użytkownik (brak localStorage['ui.theme']): po pierwszym renderze dokument posiada html[data-theme='dark']; tło i kolorystyka są ciemne, a ThemeToggle renderuje ikonę słońca (stan 'dark').
2) Użytkownik ma localStorage['ui.theme']='light': po odświeżeniu html[data-theme='light']; motyw jasny i ThemeToggle pokazuje księżyc (stan 'light').
3) Kliknięcie ThemeToggle przełącza atrybut html[data-theme] i aktualizuje localStorage; odświeżenie strony zachowuje wybór.
4) Strony legal (src/pages/LegalPage.tsx) respektują te same zasady — atrybut data-theme jest obecny i poprawny.
5) Odporność: środowisko testowe/bez localStorage — brak błędów; domyślny motyw nadal 'dark'.

[UI_SCOPE: MINOR]
