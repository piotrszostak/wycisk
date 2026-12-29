# Plan: postęp od początkującego do zaawansowanego

Druga ocena projektu z 2026-12-29, przyjęta przez użytkownika. Każdy krok kończy się sprawdzeniem i commitem. Stare dane i kopie muszą się dalej wczytywać; zmiana formatu zapisu tylko kartą.

## A. Poprawki bez pytania (zrobione 2026-12-29)

1. **Start:** gdy bieżący tydzień nie ma planu, link „Zaplanuj tydzień” otwiera Plan. Powód: bez planu Start podsuwa po kolei wszystkie 7 treningów i trudno ćwiczyć każdą partię dwa razy w tygodniu.
2. **Historia:** na samym dole „Wersja z 29 grudnia 2026”, czyli data zbudowania aplikacji. Powód: nie widać, czy aktualizacja doszła na telefon.
3. **Test klikania wczytania kopii:** pytanie, zgoda i rezygnacja. Powód: wczytanie zastępuje wszystkie dane.

_Sprawdzenie:_ testy i podgląd 360×640. Bez zmian w zapisie danych, treningach i Trybie treningu.

## B. Funkcje, w tej kolejności

1. **Ścieżka od początkującego do zaawansowanego.** Wypytanie zrobione; zostały sprawy niżej, potem `/szkic` i potwierdzenie kierunku. Przed potwierdzeniem nie budujemy.
   - Dziś cel jest stały: przy „ostatnio 14” licznik pompek startuje od 8 z planu, a trudność 1–10 po treningu nic nie zmienia.
   - **Ustalone** (powody w `docs/decyzje.md`, „Ścieżka od początkującego do zaawansowanego: wypytanie”): hantle 2, 6 i (jeden hantel) 10 kg; start od najniższego stopnia; każde ćwiczenie osobno; osobne ścieżki bez sprzętu i z hantlami; powtórzenia rosną same, zgoda tylko przy wersji albo ciężarze; z gryfem 2 kg do 20 powtórzeń; powrót o stopień po dwóch słabszych treningach; po 3 tygodniach przerwy powtórzenia od dołu.
   - **Do ustalenia, najpierw kartą:**
     1. Stopnie każdej ścieżki. Propozycja agenta: pompki przy blacie → na kolanach → zwykłe → wolne opuszczanie; przysiad na krzesło → zwykły → wolny; z hantlami 2 kg → 6 kg → trudniejsza wersja z 6 kg. Opisy są w `src/komentarze.ts` („Łatwiej”, „Trudniej”), ale bez osobnych ćwiczeń i ludzików.
     2. Zakres bez sprzętu: przykład z wypytania to 8–12; co z ćwiczeniami, które mają dziś 15–20 powtórzeń, i z ćwiczeniami na czas.
     3. Kiedy pada pytanie. Propozycja: po dwóch treningach z rzędu, w których wszystkie serie doszły do góry zakresu.
     4. Jakie gumy ma użytkownik (aplikacja zakłada lekką, średnią i mocną).
     5. Te same ćwiczenia w dwóch treningach („Przysiad z hantlami”, „Deska”): propozycja, że stopień jest wspólny.
     6. Własne ćwiczenia i treningi zmienione w Kreatorze: czy też rosną.
     7. Gdzie pada pytanie i gdzie widać miejsce na ścieżce: `/szkic`.
     8. Czy zgoda i stopień wymagają nowego pola w zapisie. Dzisiejszy zapis zna tylko treningi zmienione w całości, więc inne rozwiązanie idzie przez kartę.
   - **Do poprawy przy budowie:** pierwszy ciężar to dziś 5 kg, a przyciski zmieniają go o 1 kg (decyzja z kroku 3: zakres 1–60 kg); tych ciężarów użytkownik nie ma, więc zmiana tej decyzji idzie kartą. Komentarze „Dodaj kilogram” w `src/komentarze.ts` też do zmiany. Wcześniejsze „mam tylko 2 i 5 kg” użytkownik poprawił na 6 kg z talerzami.
   - **Źródła:**
     - [ACSM 2026](https://journals.lww.com/acsm-msse/fulltext/2026/04000/american_college_of_sports_medicine_position.21.aspx), przeczytane fragmenty o postępie: zwiększanie wysiłku jest potrzebne raczej tym, którzy chcą dalszego postępu; ćwiczenie do upadku nie jest konieczne, wystarczy zostawić 2–3 powtórzenia w zapasie; gumy i trening w domu działają. Reguły „kiedy i o ile więcej” nie podaje.
     - Tylko z wyników wyszukiwania, bo strony odmówiły pobrania: [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/), 2–10% ciężaru więcej po 1–2 powtórzeniach ponad plan w dwóch treningach z rzędu (u nas 2 → 6 kg to +200%, stąd 20 powtórzeń); [Plotkin 2022](https://peerj.com/articles/14142/), 38 wytrenowanych osób, 8 tygodni, dokładanie powtórzeń i ciężaru dało podobne wyniki; jedno nienazwane badanie pokazało przewagę ciężaru; [Bosquet 2013](https://paulogentil.com/pdf/Effect%20of%20training%20cessation%20on%20muscular%20performance%20-%20A%20meta%20analysis.pdf), siła wyraźnie spada od około trzeciego tygodnia przerwy; [Ebben 2011](https://pubmed.ncbi.nlm.nih.gov/21873902/), obciążenie pompek w % masy ciała: dłonie na skrzyni 61 cm 41, na kolanach 49, zwykłe 64, stopy wyżej 70–74 – potwierdza kolejność stopni.
   - Wzory działania: [Kalimory](https://github.com/WildeBeast2521/kalimory) (54 ścieżki, 325 stopni; każdy ma warunek przejścia, podpowiedź podaje powód, nic nie jest zablokowane ani zmieniane bez zgody) i [openGym](https://opengym.ch/docs.html) (najpierw powtórzenia w zakresie, potem ciężar; cel podaje swój powód; ćwiczenia na czas dostają sekundy). Kod na GPL i AGPL, a wycisk na MIT: bierzemy pomysły, nie kod.
2. **Poprawianie zapisanej serii:** stuknięcie wyniku na Podsumowaniu albo w Historii zmienia liczbę lub ciężar. Powód: pomyłka wraca potem jako „ostatnio” i zafałszuje podpowiedź postępu.
3. **„Pomiń ćwiczenie” w trakcie treningu**; w Historii „pominięte”, jak dziś. Zmienia „na razie bez ⏮ i ⏭” z kroku 3. Powód: przy „Unoszeniu tułowia” radzimy przerwać przy bólu, a da się tylko zakończyć trening. Tryb treningu na 360×640 nie ma wolnej wysokości.
4. **Postęp także bez hantli**, np. „Pompki: 8 → 14”.
5. **„Wyślij kopię”** przez menu udostępniania. Najpierw próba w Brave na telefonie: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) nie wymienia `.json`, tylko `.txt`; wtedy wczytywanie musi przyjąć też `.txt`.

## Później albo nie

- **Zapowiedzi głosem** („Deska, seria 2”): później; polski głos bez internetu w Brave niesprawdzony.
- **Dwa ćwiczenia na zmianę:** na razie nie. Trening krótszy o około 37%, ale odczuwalnie cięższy ([Zhang 2025](https://pubmed.ncbi.nlm.nih.gov/39903375/)), a Tryb treningu wymagałby przebudowy.
- **Wersja na Androida:** dopiero po dwóch treningach z openGym (rekomendacja; użytkownik się nie odniósł).
