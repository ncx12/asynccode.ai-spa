# Feature Specification: Pricing — Live chat support w każdym planie

**Branch**: `359-pricing-live-chat-support-w-kazdym-plani`  
**Complexity**: LOW  
**UI Scope**: YES  

## Problem & Goal

Obecna sekcja Pricing w `src/components/Pricing.tsx` różnicuje wsparcie na `Standard` / `Priority` / `Dedicated + SLA` w tabeli porównawczej oraz nie komunikuje jasno, że każdy plan obejmuje wsparcie na live chacie. Celem jest ujednolicenie komunikatu we wszystkich trzech miejscach sekcji Pricing (karty planów, lista „All plans include” oraz tabela porównawcza) przy zachowaniu wyróżnienia Enterprise poprzez wiersz `Dedicated SLA`.

## Functional Requirements & Business Invariants

- **FR-001 (Tabela porównawcza — `Support` vs `Dedicated SLA`)**: W grupie `Governance, Security & Support` w `PRICING_COMPARISON_GROUPS` wiersz `Support` (`id: 'support'`) MUSI mieć wartość `'Live chat'` dla wszystkich 4 planów (`starter`, `team`, `agency`, `enterprise`). Wiersz `Dedicated SLA` (`id: 'dedicated-sla'`) pozostaje bez zmian (`'—'` dla Starter/Team/Agency, `'Yes'` wyłącznie dla Enterprise).
- **FR-002 (Stopka „All plans include”)**: Tablica `PRICING_ALL_PLANS_INCLUDE` MUSI zawierać element `'Live chat support'` (na końcu listy, po istniejących 3 pozycjach).
- **FR-003 (Karty wszystkich planów)**: W `PRICING_PLANS` każdy z 4 planów (`starter`, `team`, `agency`, `enterprise`) MUSI mieć `'Live chat support'` jako ostatni element tablicy `points`, bez duplikatów.
- **FR-004 (Korekta punktu w planie Agency)**: W planie `agency` istniejący punkt `'Priority onboarding & support'` MUSI zostać zamieniony na `'Priority onboarding'` (bez słowa „support”), ponieważ wsparcie jest komunikowane przez punkt `'Live chat support'`.
- **FR-005 (Spójność języka i stylu)**: Całe copy pozostaje w języku EN, spójne z istniejącą konwencją (Sentence case, brak kropki na końcu punktów list i komórek tabeli).

## Edge Cases & Non-Goals

- Brak zmian w cenach, CTA, logice przełącznika `BYOK / Managed AI`, liczbie grup (7) ani liczbie wierszy tabeli porównawczej (38).
- Punkt Enterprise `'SSO / SAML, bespoke org-wide compliance/security constitutions & dedicated SLA'` nie ulega zmianie — dotyczy dedykowanego SLA, a nie wsparcia live chat.

## Concrete QA Scenarios (Manual & Automated)

1. **Tabela porównawcza**: W grupie `Governance, Security & Support` wiersz `Support` wyświetla `Live chat` we wszystkich 4 kolumnach; wiersz `Dedicated SLA` wyświetla `—` dla Starter/Team/Agency oraz `Yes` dla Enterprise.
2. **Sekcja „All plans include”**: Pierwsza linia stopki pod tabelą wyświetla `All plans include: Encrypted secrets at rest · Configurable per-FR cost cap · Zero charges for failed infrastructure runs · Live chat support.`.
3. **Karty planów**: Każda z 4 kart ma ostatni punkt `Live chat support` (dokładnie 1 wystąpienie na kartę). Karta `Agency / Scale` ma przedostatni punkt `Priority onboarding` (bez `& support`).
4. **Regresja**: Przełączanie `BYOK` ↔ `Managed AI` oraz pozostałe sekcje i testy jednostkowe przechodzą bez błędów.
