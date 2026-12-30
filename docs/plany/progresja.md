# Plan: poprawki progresji po porównaniu z wytycznymi

**Zbudowane 2026-12-29**, wszystkie sześć punktów. Nic nie czeka na decyzję.

Przegląd treningów z 2026-12-29. Użytkownik przyjął wszystkie sześć punktów i poprosił o pracę równoległą, gdzie się da. Powody i źródła: `docs/decyzje.md`, „Progresja po porównaniu z wytycznymi”.

## Co się zmieni

1. **Wykroki w tył z hantlami:** 12–20 kroków na każdym stopniu (dziś 8–20 i 8–12, czyli od 4 na nogę).
2. **Pierwszy trening na nowym stopniu:** „ile wyjdzie, z zapasem”, żeby cel od razu trafił w możliwości.
3. **Ręce i barki:** nowy stopień między 2 × 2 kg a 2 × 6 kg.
4. **Przysiad, martwy ciąg i most z hantlami:** od 6 kg zakres 12–20 zamiast 8–12.
5. **Karta rozgrzewki:** kiedy przerwać trening.
6. **„Plecy z gumą”:** deska zamiast martwego ciągu z gumą.

## Stopnie po zmianie

| Ćwiczenie | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Przysiad, Martwy ciąg z hantlami | 2 × 2 kg, 8–20 | 2 × 6 kg, 12–20 | 2 × 6 kg wolno, 12–20 | |
| Wykroki w tył z hantlami | 2 × 2 kg, 12–20 | 2 × 6 kg, 12–20 | 2 × 6 kg z zatrzymaniem, 12–20 | |
| Most biodrowy z hantlem | 2 kg, 8–20 | 6 kg, 12–20 | 10 kg, 12–20 | |
| Wyciskanie nad głowę, na podłodze | 2 × 2 kg, 8–20 | **nowy:** jeden hantel 6 kg oburącz, 12–20 | 2 × 6 kg, 8–12 | 2 × 6 kg wolno, 8–12 |
| Unoszenie hantli bokiem | 2 × 2 kg, 8–20 | **nowy:** 2 × 2 kg, 2 s na górze, 12–20 | 2 × 6 kg, 8–12 | 2 × 6 kg, 2 s na górze, 8–12 |
| Wyprost ramion w górę | 2 kg, 8–20 | **nowy:** 2 kg, 3 s w dół, 12–20 | 6 kg, 8–12 | 10 kg, 8–12 |

Reszta ścieżek bez zmian.

## Napisy

- **Nowe wersje** (nazwa · wskazówka · skrót na liście stopni):
  - „Nad głowę oburącz” · „jeden hantel oburącz” · „6 kg oburącz”
  - „Na podłodze oburącz” · „jeden hantel oburącz” · „6 kg oburącz”
  - „Wolny wyprost ramion” · „opuszczaj przez 3 sekundy” · „2 kg, 3 s w dół”
  - unoszenie bokiem: istniejące „Wolne unoszenie bokiem”, skrót „2 × 2 kg, 2 s na górze”
- **Szczegóły treningu, nad listą**, gdy któreś ćwiczenie jest pierwszy raz na stopniu: „Nowy stopień: zrób, ile wyjdzie, z zapasem 2–3 powtórzeń albo 5 sekund. Cel dopasuje się sam.” Klasa i miejsce jak „Po 3 tygodniach przerwy…”.
- **Tryb treningu, pierwszy raz na stopniu**, w miejscu „· ostatnio 10”: „· zostaw 2–3 w zapasie”, a na czas „· zostaw 5 s w zapasie”. W przerwie bez dopisku, bo nie mieści się na 360 px. Pod liczbą „8 albo więcej” zamiast „z 8 powtórzeń”.
- **Karta rozgrzewki**, nad źródłem NHS: „Przerwij przy bólu w klatce, zawrotach albo duszności.”

## Pułapki znalezione w kodzie

- **Numer stopnia jest w zapisie** (`stopnie` i `stopien` w sesjach), a ciężar z niego wynika. Nowy stopień wstawiony w środek zmieniłby znaczenie starych numerów. Dlatego dopisujesz go na końcu tablicy `stopnie` (numer 4), a ścieżka dostaje osobną kolejność, np. `[1, 4, 2, 3]`. Kolejność liczą: następny i poprzedni stopień, „ostatni stopień”, „stopień 2 z 4”, lista stopni, ograniczenie za wysokiego numeru. Format zapisu się nie zmienia, więc karta niepotrzebna; test ze stałym przykładem starego zapisu (stopień 2 to dalej 2 × 6 kg).
- **Wersja „oburącz” używa jednego hantla**, a ćwiczenie ma `hantle: 2`: stopień musi to nadpisać, inaczej ekran pokaże „2 × 6 kg”, a objętość policzy się podwójnie. Przy zmianie stopnia liczba hantli wraca z treningu, nie z poprzedniego stopnia.
- **Dół zakresu jest dziś jeden na ścieżkę**; potrzebny też na stopniu (cel, pytanie o powrót, karta).
- **Seria na czas kończy się sama na celu**, więc nie da się zrobić więcej. Pierwszy raz na stopniu odlicza od góry zakresu (45 s), a kończy ją „Zakończ serię”. Cel na listach zostaje 20 s.
- **„Pierwszy raz” liczy się z sesji, bez nowego pola w zapisie:** brak pełnego wyniku z tego treningu i stopnia od ostatniej długiej przerwy, ale nie po samej przerwie 3 tygodni. Także po powrocie do przerwanego treningu (`wznow` nie zna dziś sesji).
- **Biblioteka zbiera ćwiczenia z gotowych treningów:** martwy ciąg z gumą musi zostać na liście ćwiczeń i w Kreatorze, choć żaden trening go nie ma. „Plecy z gumą” zostaje w filtrze „Góra”.

## Kolejność

1. **Najpierw, bez podziału:** `src/sciezki.ts` z testami, czyli punkty 1, 3 i 4 oraz funkcja „pierwszy raz na stopniu”. Zmieniają ten sam plik, a reszta z niego korzysta.
2. **Potem równolegle**, każdy na swoich plikach:
   - **A (podagent, Sonnet):** ludziki i komentarze trzech nowych wersji (`ludziki.ts`, `komentarze.ts`). Wolny wyprost ma ludzika zwykłego.
   - **B (podagent, Sonnet):** punkt 2 w `przebieg.ts`, `TrybTreningu.svelte`, `Szczegoly.svelte` i `App.svelte`, z testami.
   - **C (główna sesja):** punkty 5 i 6 (`KartaRozgrzewki.svelte`, `treningi.ts`, `biblioteka.ts`).
3. **Razem:** podgląd 360×640 (Tryb treningu nie ma wolnej wysokości), `./zbuduj sprawdz`, `/code-review low`, osobne commity. Podagenci nie commitują, bo bramka sprawdza cały folder.

_Czego nie ruszać:_ format zapisu, stopnie bez sprzętu i z gumą, treningi zmienione w Kreatorze.

## Znane ograniczenia

Talerze po 1 kg nie wracają jako pytanie (`docs/decyzje.md`, „Drobne założenia sprawdzone z użytkownikiem”).

- Unoszenie bokiem: zatrzymanie na 2 s niewiele zmniejsza skok z 2 na 6 kg. Lepiej pomogłyby 4 talerze po 1 kg (hantel 4 kg) albo unoszenie z łokciami zgiętymi pod kątem prostym.
- Wyprost ramion: skok 6 → 10 kg jest według tego samego szacunku o około 35% trudniejszy.
