# Plan: postęp od początkującego do zaawansowanego

Druga ocena projektu z 2026-12-29, przyjęta przez użytkownika. Każdy krok kończy się sprawdzeniem i commitem. Stare dane i kopie muszą się dalej wczytywać; zmiana formatu zapisu tylko kartą.

## A. Poprawki bez pytania

1. **Start:** gdy bieżący tydzień nie ma planu, link „Zaplanuj tydzień” otwiera Plan. Powód: bez planu Start podsuwa po kolei wszystkie 7 treningów i trudno ćwiczyć każdą partię dwa razy w tygodniu.
2. **Historia:** na samym dole „Wersja z 29 grudnia 2026”, czyli data zbudowania aplikacji. Powód: nie widać, czy aktualizacja doszła na telefon.
3. **Test klikania wczytania kopii:** pytanie, zgoda i rezygnacja. Powód: wczytanie zastępuje wszystkie dane.

_Sprawdzenie:_ testy i podgląd 360×640. Bez zmian w zapisie danych, treningach i Trybie treningu.

## B. Funkcje, w tej kolejności

1. **Ścieżka od początkującego do zaawansowanego.** Najpierw `/wypytaj`, potem `/szkic`.
   - Dziś cel jest stały: przy „ostatnio 14” licznik pompek startuje od 8 z planu, a trudność 1–10 po treningu nic nie zmienia.
   - Ustalone: aplikacja prowadzi od łatwiejszych do trudniejszych wersji i celów; podpowiada, a użytkownik zatwierdza.
   - Punkt wyjścia do rozmowy (propozycja agenta): najpierw więcej powtórzeń, potem kilogram więcej albo mocniejsza guma, a bez sprzętu trudniejsza wersja, np. pompki o blat → na kolanach → zwykłe → wolne opuszczanie. Podpowiedź po dwóch treningach z rzędu ponad plan. Łatwiejsze i trudniejsze wersje są już opisane w `src/komentarze.ts`, ale nie jako osobne ćwiczenia z ludzikiem.
   - Do zapytania: poziom użytkownika dziś i jak go ustalić; co ile kilogramów da się zmienić hantle; czy zmienia się samo ćwiczenie, czy cały trening; co po przerwie w treningach i po nieudanej próbie; gdzie widać miejsce na ścieżce.
   - Źródła, znane tylko z wyników wyszukiwania (przed budową przeczytać): [ACSM 2002](https://www.ovid.com/jnls/acsm-msse/abstract/00005768-200202000-00027~progression-models-in-resistance-training-for-healthy-adults?redirectionsource=fulltextview), 2–10% ciężaru więcej, gdy wychodzą 1–2 powtórzenia ponad plan; [Plotkin 2022](https://pubmed.ncbi.nlm.nih.gov/36199287/), dokładanie powtórzeń działa podobnie jak dokładanie ciężaru. W zaleceniach ACSM z 2026 takiej reguły nie znaleziono.
   - Wzory działania: [Kalimory](https://github.com/WildeBeast2521/kalimory) (54 ścieżki, każdy krok ma warunek przejścia dalej, nic nie jest zablokowane) i [openGym](https://opengym.ch/docs.html) (cel podaje swój powód). Kod na GPL i AGPL, a wycisk na MIT: bierzemy pomysły, nie kod.
2. **Poprawianie zapisanej serii:** stuknięcie wyniku na Podsumowaniu albo w Historii zmienia liczbę lub ciężar. Powód: pomyłka wraca potem jako „ostatnio” i zafałszuje podpowiedź postępu.
3. **„Pomiń ćwiczenie” w trakcie treningu**; w Historii „pominięte”, jak dziś. Zmienia „na razie bez ⏮ i ⏭” z kroku 3. Powód: przy „Unoszeniu tułowia” radzimy przerwać przy bólu, a da się tylko zakończyć trening. Tryb treningu na 360×640 nie ma wolnej wysokości.
4. **Postęp także bez hantli**, np. „Pompki: 8 → 14”.
5. **„Wyślij kopię”** przez menu udostępniania. Najpierw próba w Brave na telefonie: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) nie wymienia `.json`, tylko `.txt`; wtedy wczytywanie musi przyjąć też `.txt`.

## Później albo nie

- **Zapowiedzi głosem** („Deska, seria 2”): później; polski głos bez internetu w Brave niesprawdzony.
- **Dwa ćwiczenia na zmianę:** na razie nie. Trening krótszy o około 37%, ale odczuwalnie cięższy ([Zhang 2025](https://pubmed.ncbi.nlm.nih.gov/39903375/)), a Tryb treningu wymagałby przebudowy.
- **Wersja na Androida:** dopiero po dwóch treningach z openGym (rekomendacja; użytkownik się nie odniósł).
