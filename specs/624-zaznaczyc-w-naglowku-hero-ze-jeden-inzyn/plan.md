# Plan: Hero — jeden inżynier, wiele zdalnych projektów

## Analiza (Code Graph)
- Hub: `src/components/Hero.tsx` (96 linii, używany przez `src/App.tsx`, cienki komponent prezentacyjny).
- Etykieta: `span.hero-eyebrow`, linia 38; styl w `src/styles/sections.css` L1033 (już zawija tekst: `overflow-wrap: anywhere`).
- Test asercji tekstu: `tests/landing-page-ui.test.tsx` L262-263.
- Brak nowych zależności; reużycie istniejącego elementu, zero nowych plików/komponentów.

## Decyzje
1. Zmiana tylko treści istniejącej etykiety (najmniejsza zmiana spełniająca FR-001; drabinka: istniejący element → brak nowego kodu).
2. Lead i H1 nietknięte (zgłoszenie dopuszcza nagłówek „powyżej”).
3. Brak zmian CSS — etykieta jest już `max-width: 100%` i zawijana.

## Blast radius
- `Hero.tsx` nie ma konsumentów poza `App.tsx` (renderuje tylko sekcję); `HERO_VALUE_ITEMS` nie jest zmieniany.
- Jedyny test regresyjny dotknięty zmianą: `tests/landing-page-ui.test.tsx` (aktualizacja asercji).

## Pliki
- `src/components/Hero.tsx` — tekst eyebrow.
- `tests/landing-page-ui.test.tsx` — asercja tekstu eyebrow.

## Role Complexity
- Architect: 1/10 — zmiana copy w jednym elemencie, brak decyzji architektonicznych.
- Designer: 2/10 — tylko treść etykiety, styl bez zmian.
- Reviewer: 1/10 — brak ryzyka bezpieczeństwa/migracji; jedyne ryzyko to zawijanie na mobile.
- Developer: 1/10 — edycja jednego stringa i jednej asercji.
