# How It Works – opis Intake

## Problem

Opis Intake w sekcji How It Works kończy się na ocenie złożoności. Osoba czytająca sekcję powinna też dowiedzieć się, jaki wynik przygotowuje Intake zależnie od zakresu pracy.

**US1 (P1)** — Jako odwiedzający chcę wiedzieć, że Intake może przygotować pojedynczy Feature Request lub zestaw stacked FRs, gdy uzasadnia to zakres.

## Reguły i przypadki brzegowe

- **FR-001** — W wierszu „Factory” pierwszego kroku („Connect Repo & Delegate”) wyświetl pełne zdanie: “AI Intake clarifies scope, flags gaps, and scores complexity 1–10, then drafts either a single Feature Request or a stacked set of FRs when the scope warrants it.”
- **FR-002** — To samo zdanie jest dostępne w zakładce pierwszego kroku od 1024 px oraz w pierwszej pozycji listy poniżej 1024 px. Cały tekst pozostaje czytelny i naturalnie zawija się w istniejącym układzie, bez ucięcia, nakładania elementów ani poziomego przewijania sekcji.
- Zakres obejmuje treść informacyjną. Wybór formy zgłoszenia opisuje zakres pracy i nie przypisuje konkretnego progu punktacji do stacked FRs.

## Scenariusze QA

1. Przy 1024 px i większej szerokości otwórz pierwszy krok. Wiersz „Factory” zawiera pełne zdanie z FR-001.
2. Poniżej 1024 px, w tym przy 1023 px i 320 px, pierwszy element listy pokazuje to samo zdanie. Sprawdź czytelność i zawijanie przy 320, 1023, 1024 i 1440 px zgodnie z FR-002.
3. Automatyczne testy renderowania potwierdzają wymagany tekst w obu trybach. Wszystkie istniejące snapshoty przechodzą.
