# Plan: postęp od początkującego do zaawansowanego

Druga ocena projektu z 2026-12-29, przyjęta przez użytkownika. Każdy krok kończy się sprawdzeniem i commitem. Stare dane i kopie muszą się dalej wczytywać; zmiana formatu zapisu tylko kartą.

## A. Poprawki bez pytania (zrobione 2026-12-29)

1. **Start:** gdy bieżący tydzień nie ma planu, link „Zaplanuj tydzień” otwiera Plan. Powód: bez planu Start podsuwa po kolei wszystkie 7 treningów i trudno ćwiczyć każdą partię dwa razy w tygodniu.
2. **Historia:** na samym dole „Wersja z 29 grudnia 2026”, czyli data zbudowania aplikacji. Powód: nie widać, czy aktualizacja doszła na telefon.
3. **Test klikania wczytania kopii:** pytanie, zgoda i rezygnacja. Powód: wczytanie zastępuje wszystkie dane.

_Sprawdzenie:_ testy i podgląd 360×640. Bez zmian w zapisie danych, treningach i Trybie treningu.

## B. Funkcje, w tej kolejności

1. **Ścieżka od początkującego do zaawansowanego.** Kierunek i szkice potwierdzone 2026-12-29, można budować. Powody i szkice: `docs/decyzje.md`, „Ścieżka: stopnie, pytanie i ekrany”.
   - **Zasady:**
     - Stopień jest osobny dla każdego ćwiczenia w każdym treningu i zaczyna się od 1. Dawne wyniki go nie podnoszą.
     - Cel to najsłabsza seria z ostatniego razu + 1 (na czas + 5 s), w granicach zakresu. Nowy stopień zaczyna od dołu zakresu.
     - Dwa treningi z rzędu z wszystkimi seriami na górze zakresu: karta z pytaniem o następny stopień. „Jeszcze nie” odkłada ją do następnego treningu na górze zakresu. Na ostatnim stopniu pytania nie ma, a cel nie przekracza góry zakresu.
     - Dwa z rzędu z którąś serią poniżej dołu zakresu: ta sama karta proponuje stopień łatwiej („Zostaję” / „Wróć”).
     - Po 3 tygodniach bez żadnego treningu cel wraca na dół zakresu, stopień zostaje.
     - Seria z innym ciężarem albo gumą niż na stopniu i ćwiczenie bez wszystkich serii nie liczą się do pytań.
     - Gotowe ćwiczenia rosną też w treningach z Kreatora (tam ustawia się tylko serie), własne trzymają wpisaną liczbę.
   - **Zakresy:** 8–12; 12–20; na czas 20–45 s; z hantlem 2 kg zawsze 8–20, z 6 i 10 kg 8–12.
   - **Stopnie** (układ potwierdzony; szczegóły poza pompkami, przysiadem, deską i hantlami to propozycja agenta z `src/komentarze.ts`; **N** – nowy ludzik):

     | Ćwiczenie | Zakres | 1 | 2 | 3 | 4 |
     | --- | --- | --- | --- | --- | --- |
     | Pompki i Pompki na kolanach (jedna ścieżka) | 8–12 | przy blacie **N** | na kolanach | zwykłe | 3 s w dół |
     | Przysiad | 12–20 | na krzesło **N** | zwykły | 3 s w dół | |
     | Przysiad sumo | 12–20 | płytko | zwykły | 3 s w dół | |
     | Wykroki naprzemienne, w tył | 12–20 | płytko, przy ścianie | zwykłe | 2 s na dole | |
     | Wykroki w bok | 12–20 | mały krok | zwykłe | 2 s na dole | |
     | Most biodrowy | 12–20 | do połowy | zwykły | na jednej nodze **N** | |
     | Wspięcia na palce | 12–20 | przy ścianie | bez podparcia | na jednej nodze **N** | |
     | Krzesełko przy ścianie | 20–45 s | wyżej **N** | uda poziomo | na zmianę stopa w górę **N** | |
     | Deska | 20–45 s | na kolanach **N** | zwykła | na zmianę stopa w górę **N** | |
     | Martwy robak | 8–12 | sama noga **N** | ręka i noga | 3 s zatrzymania | |
     | Ptak-pies | 8–12 | sama noga **N** | ręka i noga | 5 s zatrzymania | |
     | Brzuszki | 12–20 | do połowy ud | zwykłe | ręce na klatce, 3 s w dół **N** | |
     | Unoszenie nóg | 8–12 | kolana zgięte **N** | lekko ugięte | proste, 4 s w dół | |
     | Unoszenie tułowia | 8–12 | z pomocą dłoni | zwykłe | ręce w przód **N** | |
     | Wspinaczka | 12–20 | przy blacie **N** | zwykła, wolno | szybciej | |
     | Przysiad, wykroki w tył, martwy ciąg, wyciskania, unoszenie bokiem (dwa hantle) | wg ciężaru | 2 kg | 6 kg | 6 kg, wolno albo z zatrzymaniem | |
     | Most biodrowy z hantlem, Wyprost ramion (jeden hantel) | wg ciężaru | 2 kg | 6 kg | 10 kg | |
     | Wszystkie z gumą | 8–12 | lekka | średnia | mocna | |

     Komentarze „Trudniej” przy Przysiadzie sumo i Wykrokach w bok każą wziąć hantel. W ścieżce go nie ma, bo ćwiczenia bez sprzętu nie mogą go wymagać.
   - **Kolejność budowy** (każdy krok: testy, podgląd 360×640, commit):
     1. (zrobione 2026-12-29) Pompki od początku do końca: zasady, nowe pola zapisu, karta z pytaniem, „stopień 2 z 4” na liście i ścieżka w oknie ćwiczenia, „ostatnio” z tego samego treningu i stopnia.
     2. (zrobione 2026-12-29) Reszta ćwiczeń bez sprzętu, z nowymi ludzikami i komentarzami.
     3. (zrobione 2026-12-29) Hantle i gumy: przyciski 2 · 6 · 10, start od 2 kg i lekkiej gumy, komentarze „Dodaj kilogram” do zmiany.
     4. (zrobione 2026-12-29) Powrót o stopień i przerwa 3 tygodni.
     5. (zrobione 2026-12-29) Kreator: przy gotowym ćwiczeniu tylko serie.
   - **Pilnować:** nazwy do 23 znaków i wskazówki do 26–30 (Tryb treningu nie ma wolnej wysokości); stare dane i kopie w teście ze stałym przykładem; przerwany trening sprzed zmiany wraca bez zmian. Dosłowne napisy podaje plan przed każdym krokiem.
   - **Źródła:**
     - [ACSM 2026](https://journals.lww.com/acsm-msse/fulltext/2026/04000/american_college_of_sports_medicine_position.21.aspx), przeczytane fragmenty o postępie: zwiększanie wysiłku jest potrzebne raczej tym, którzy chcą dalszego postępu; ćwiczenie do upadku nie jest konieczne, wystarczy zostawić 2–3 powtórzenia w zapasie; gumy i trening w domu działają. Reguły „kiedy i o ile więcej” nie podaje.
     - Tylko z wyników wyszukiwania, bo strony odmówiły pobrania: [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/), 2–10% ciężaru więcej po 1–2 powtórzeniach ponad plan w dwóch treningach z rzędu (u nas 2 → 6 kg to +200%, stąd 20 powtórzeń); [Plotkin 2022](https://peerj.com/articles/14142/), 38 wytrenowanych osób, 8 tygodni, dokładanie powtórzeń i ciężaru dało podobne wyniki; jedno nienazwane badanie pokazało przewagę ciężaru; [Bosquet 2013](https://paulogentil.com/pdf/Effect%20of%20training%20cessation%20on%20muscular%20performance%20-%20A%20meta%20analysis.pdf), siła wyraźnie spada od około trzeciego tygodnia przerwy; [Ebben 2011](https://pubmed.ncbi.nlm.nih.gov/21873902/), obciążenie pompek w % masy ciała: dłonie na skrzyni 61 cm 41, na kolanach 49, zwykłe 64, stopy wyżej 70–74 – potwierdza kolejność stopni.
   - Wzory działania: [Kalimory](https://github.com/WildeBeast2521/kalimory) (54 ścieżki, 325 stopni; każdy ma warunek przejścia, podpowiedź podaje powód, nic nie jest zablokowane ani zmieniane bez zgody) i [openGym](https://opengym.ch/docs.html) (najpierw powtórzenia w zakresie, potem ciężar; cel podaje swój powód; ćwiczenia na czas dostają sekundy). Kod na GPL i AGPL, a wycisk na MIT: bierzemy pomysły, nie kod.
2. (zrobione 2026-12-29) **Poprawianie zapisanej serii:** stuknięcie wyniku na Podsumowaniu albo w Historii zmienia liczbę lub ciężar. Powód: pomyłka wraca potem jako „ostatnio” i zafałszuje podpowiedź postępu.
3. (zrobione 2026-12-29) **„Pomiń ćwiczenie” w trakcie treningu**; w Historii „pominięte”, jak dziś. Zmienia „na razie bez ⏮ i ⏭” z kroku 3. Powód: przy „Unoszeniu tułowia” radzimy przerwać przy bólu, a da się tylko zakończyć trening. Tryb treningu na 360×640 nie ma wolnej wysokości.
4. (zrobione 2026-12-29) **Postęp także bez hantli**, np. „Pompki: 8 → 14”.
5. **„Wyślij kopię”** przez menu udostępniania. Najpierw próba w Brave na telefonie: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) nie wymienia `.json`, tylko `.txt`; wtedy wczytywanie musi przyjąć też `.txt`.

## Później albo nie

- **Zapowiedzi głosem** („Deska, seria 2”): później; polski głos bez internetu w Brave niesprawdzony.
- **Dwa ćwiczenia na zmianę:** na razie nie. Trening krótszy o około 37%, ale odczuwalnie cięższy ([Zhang 2025](https://pubmed.ncbi.nlm.nih.gov/39903375/)), a Tryb treningu wymagałby przebudowy.
- **Wersja na Androida:** dopiero po dwóch treningach z openGym (rekomendacja; użytkownik się nie odniósł).
