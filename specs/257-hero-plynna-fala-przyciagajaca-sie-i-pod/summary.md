# Podsumowanie realizacji T002 – Hero: płynna fala przyciągająca się i podążająca za kursorem / palcem

W ramach zadania T002 rozszerzono bibliotekę symulacji `src/lib/heroDotSimulation.ts` o pełną obsługę „Gravity-Lens Steered Wave”, czyli interaktywnej fali przyciąganej do kursora lub palca.

## Kluczowe elementy wprowadzone w kodzie

1. **Nowy prywatny algorytm `applyInteractiveWave()`**  
   • Oblicza fazę, amplitudę, polaryzację i soczewkowe przyciąganie dla każdej kropki z limitem prędkości fazy.  
   • Wykorzystuje jedynie `Float32Array` bez nowych alokacji, 1 `sin` + 1 `sqrt` + 2 `div` na kropkę.  
   • Zwraca `maxErr`, niezbędny do wykrywania momentu „osiadnięcia” faz.

2. **Nowa dyspozycja w `stepDots()` (tryb `grid`)**  
   • Opcjonalny parametr `interaction?: Readonly<WaveInteraction> | null`.  
   • Szybka ścieżka `applyWave()` działa, gdy interakcja jest w stanie spoczynku i fazy są osiadłe.  
   • Przy wejściu w tryb interaktywny inicjowane są tablice `phase[]`, a po ustaniu wpływu kursora i osiągnięciu dokładności `settleEpsilonRad` następuje powrót do formuły zamkniętej.  
   • Tryb `'jitter'` ignoruje `interaction` (zachowanie bez zmian).

3. **Sanity-check i zabezpieczenia**  
   • Pełna sanitizacja danych wejściowych (`m`, `steer`, `focus`) – brak NaN w danych wyjściowych.  
   • Twarde ograniczenia przemieszczeń (`|offset| ≤ WAVE_MAX_AMPLITUDE_PX + pullPx`).

4. **JSDoc i komentarze**  
   • Obszerna dokumentacja opisująca konwencję kierunków, formuły i ścieżki kodu.

5. **Wsteczna kompatybilność**  
   • Dotychczasowe testy (`npm test`) przechodzą bez jakichkolwiek zmian asercji – szybka ścieżka nie wpływa na istniejące scenariusze.

## Rezultat
Gotowa, wydajna logika interaktywnej fali spełnia pseudokod z `plan.md` §4.1 i przygotowuje grunt pod kolejne zadania (follower kursora, integracja z komponentem React oraz nowe testy).

---

### Co zostało naprawione i dodane