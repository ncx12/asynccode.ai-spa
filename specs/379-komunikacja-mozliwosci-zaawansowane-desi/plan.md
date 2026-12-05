# Plan zmian treści landing page

Dla FR-001–FR-006 wystarcza pierwszy dostępny mechanizm w repozytorium. Każdą zmianę obsługuje istniejąca tablica treści lub pole etapu. Pięć plików produkcyjnych ma 71–318 linii. Zakres obejmuje lokalne edycje w obecnych rendererach, bez nowych modułów, zależności, CSS i zmian interfejsów.

| FR | Plik i symbol | Kontrakt przed → po |
| --- | --- | --- |
| FR-001 | `src/components/Hero.tsx` (71), `HERO_VALUE_ITEMS` | Obecna lista → dotychczasowe pozycje plus „Design systems & complex layouts” na końcu. |
| FR-002 | `src/constants/howItWorks.tsx` (299), `HOW_STAGES`, element `id: 'spec'`, pola `description` i `contract.factory` | Ogólna wzmianka o kontrakcie UI → opis: „For UI work, the Designer uses ui-spec.md to define design tokens, reusable components, and responsive layouts.” Zachowaj znacznik `<code>` dla nazwy pliku. W kontrakcie zachowaj zdanie o Architect i zastąp ogólną wzmiankę o Designerze zdaniem „The Designer documents token rules, component usage, and how layouts adapt across screen sizes.” |
| FR-003 | `src/components/QualityGate.tsx` (318), `VISUAL_AUDIT_CHECKS` | Cztery kontrole → ta sama lista zakończona „Design system consistency”. |
| FR-004 | `src/components/RealProof.tsx` (84), `PROOF_FACTS` | Wzmianka o Hero, Pricing, stronach prawnych i layoucie → „This page’s design system and layout, along with its hero, pricing, and legal pages, were all shipped as reviewed tickets.” |
| FR-005 | `src/components/Comparison.tsx` (224), `USE_CASE_CARDS` | Trzy karty → czwarta pod `id: 'design-system'`, `index: '04'`, tytuł „Design system / UI kit”. Opis „Build a component library with design tokens and light and dark themes, then use it across complex, responsive layouts.” Wypełnij wymagane pole `icon` istniejącym motywem siatki `StrokeIcon` 20 × 20 z karty Agencies, bez zmiany renderera i bez nowej grafiki. |

## Konsumenci i regresja FR-006

- Współdzielone `HOW_STAGES` (9 konsumentów w Code Graphie) zachowuje typy, identyfikatory, artefakty i kolejność. `HowItWorks`, `HowStepper`, `HowStageList` i `StageContract` pobiorą nowe copy z obecnych pól. Aktualizacja kodu konsumentów jest zbędna. Pokryj render treści etapu 02 w obu wariantach i uruchom regresję steppera.
- Hero i Comparison zachowują obecne renderery list. Zaktualizuj oczekiwania listy wartości, kart i liczby ikon w `tests/landing-page-ui.test.tsx`. W `tests/sales-sections.test.tsx` uaktualnij listę kontroli, wzmiankę o review oraz oczekiwania dotyczące kart. Tę samą wzmiankę uaktualnij w `tests/real-proof.test.tsx`. W `tests/how-it-works.test.tsx` sprawdź rozszerzony opis i kontrakt etapu 02.
- Bramka CLI: `npm test -- tests/landing-page-ui.test.tsx tests/how-it-works.test.tsx tests/sales-sections.test.tsx tests/real-proof.test.tsx tests/how-stepper.test.tsx` oraz `npm run build` (zawiera `tsc --noEmit`). Scenariusz wizualny pozostaje w specyfikacji dla `visual_ui_review`.
