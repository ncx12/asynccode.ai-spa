# How It Works (step 01) — GitLab obok GitHub i spójne CTA

## Problem

Pierwszy etap „0‑TO‑PR WORKFLOW” i pierwszy krok końcowego CTA wymieniają GitHub i lokalne repozytorium. Oba miejsca mają informować również o GitLabie.

**US1 (P1)** Jako osoba poznająca produkt chcę zobaczyć te same trzy opcje repozytorium w opisie procesu i w instrukcji rozpoczęcia pracy.

## Reguły biznesowe i przypadki brzegowe

- **FR-001** Opis etapu 01 zaczyna się od `Connect your GitHub, GitLab or local Git repository` w obu wariantach prezentacji workflow. Dalsza część opisu zachowuje dotychczasowe brzmienie.
- **FR-002** Pierwszy krok w „Start in 2 minutes” brzmi `Connect GitHub, GitLab or local repo`.
- **FR-003** Wszystkie śledzone wystąpienia trzech kolejnych słów „GitHub”, „or”, „local” zostają ujednolicone, w tym kopie w dokumentacji i oczekiwania testów.
- **FR-004** Dotychczasowe układy i zachowanie CTA, w tym jego cel nawigacji, są zachowane. Zakres obejmuje wyłącznie tekst i jego weryfikację. Grafiki, zrzuty ekranu, ikony i logotypy są poza zakresem.

## Scenariusze QA

1. Przy szerokim i wąskim widoku etap 01 zawiera dokładny nowy początek opisu zgodny z FR-001.
2. Na dole strony pierwszy krok w „Start in 2 minutes” zawiera dokładny tekst z FR-002, a przycisk nadal prowadzi do rejestracji.
3. Skan śledzonej treści nie zwraca dawnej frazy. Testy automatyczne i build przechodzą.
4. W audycie wizualnym na szerokim i wąskim ekranie dłuższy tekst zawija się bez obcięcia, nakładania na sąsiednie elementy ani przewijania poziomego.
