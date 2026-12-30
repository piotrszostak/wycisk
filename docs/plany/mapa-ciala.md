# Plan: mapa ciała

Sylwetka z przodu i z tyłu z podświetlonymi mięśniami: filtr ćwiczeń i grafika pomocnicza. Ustalone z użytkownikiem 2026-12-30, powody i odrzucone opcje są w [decyzjach](../decyzje.md), „Mapa ciała”. „(założenie)” to propozycja agenta, której użytkownik nie potwierdził.

## Podstawy

- **Grupy:** barki, klatka, biceps, triceps, przedramiona, brzuch, boki brzucha, plecy, dół pleców, pośladki, uda przód, uda tył, łydki. Pozostałe pola rysunku (szyja, piszczele, dłonie) są tylko tłem, a wewnętrzna strona ud należy do „uda przód”. (drugie zdanie: założenie)
- **Rysunek:** [ecorche](https://github.com/LucaWahlen/ecorche) 1.0.0, MIT także na rysunek. Do kodu trafiają same ścieżki SVG z notką licencyjną, a nie biblioteka. Sylwetka męska, jak na zdjęciu użytkownika. (drugie i trzecie zdanie: założenie)
- **Mięśnie ćwiczeń:** każde z 31 gotowych ćwiczeń ma mięśnie główne i pomocnicze, a wszystkie jego stopnie mają te same (założenie). Punkt wyjścia: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domena publiczna; tylko dane, bez zdjęć). Wiosłowania gumą i boków brzucha tam brakuje: dopisuje je agent i zaznacza to w decyzjach.
- **Kolory:** główne pełnym akcentem, pomocnicze słabszym. Sam kolor nie wystarcza: obok zawsze są nazwy słowami.

## Kroki

Po kroku 4 z [pierwszych wrażeń](pierwsze-wrazenia.md), bo krok C wchodzi do nowego widoku objaśnień. Kroki A i B można zrobić wcześniej. Każdy krok: testy, podgląd 360×640, commit.

### A. Rysunek, dane i filtr w Bibliotece (Opus, niski; tabelę mięśni sprawdzam ja)

- Najpierw pobranie rysunku: agent podaje plik, źródło i rozmiar i czeka na zgodę.
- W filtrach ćwiczeń rząd „Partia” zastępuje rząd „Mięśnie”: wybrane mięśnie jako znaczki z ✕ i przycisk „Mapa”, który rozwija i zwija sylwetkę.
- Stuknięcie mięśnia zaznacza go, drugie odznacza. Przy kilku zaznaczonych wystarczy, że ćwiczenie pasuje do jednego.
- Na liście najpierw ćwiczenia, w których mięsień jest główny, a niżej te z dopiskiem „pomocniczo”, np. „bez sprzętu · pomocniczo”.
- Treningi zachowują filtr „Partia”.
- Pod mapą nazwy zaznaczonych mięśni. Pola działają też z klawiatury i mają nazwy dla czytnika ekranu. (założenie)
- Sprawdzić: czy w przedramiona i triceps da się trafić palcem na 360 px. Gdy nie, przydatna jest lista nazw pod mapą.

### B. Filtr w Kreatorze i własne ćwiczenia (Opus, wysoki)

- Ten sam filtr na ekranie „Dodaj ćwiczenia”.
- Formularz własnego ćwiczenia dostaje nieobowiązkowe „Mięśnie” z tą samą mapą. Zaznacza się tylko główne. (drugie zdanie: założenie)
- Do zapisu własnego ćwiczenia dochodzi jedno nieobowiązkowe pole. Zgoda użytkownika jest. Stare dane i kopie wczytują się bez zmian: test ze stałym przykładem, także dla kopii.
- Bez zaznaczenia ćwiczenie nie ma mapy, a filtr pokazuje je pod każdym mięśniem jego partii.

### C. Mapa w objaśnieniach i Szczegółach treningu (Sonnet, średni)

- Objaśnienia: pod „Jak zrobić” część „Co pracuje” z małą mapą i nazwami, np. „Główne: pośladki. Pomocnicze: uda tył”.
- Szczegóły treningu: jedna mapa całego treningu. Mięsień jest główny, gdy jest taki choć w jednym ćwiczeniu. (drugie zdanie: założenie)
- W Szczegółach mapa stoi pod listą ćwiczeń, żeby lista nie zjechała niżej. (założenie)

### D. „Serie na mięśnie” w Historii (Opus, niski)

- Karta pod wykresem tygodni, z przełącznikiem „7 dni” i „4 tygodnie” (średnia na tydzień).
- Trzy odcienie: do 5, 5–9, od 10 serii w tygodniu. Pod mapą „Bez serii: …”.
- Seria liczy się w całości dla mięśni głównych i w połowie dla pomocniczych, jak na zdjęciu użytkownika. Źródło: [Pelland i in., Sports Medicine 2025](https://doi.org/10.1007/s40279-025-02344-w), 67 badań; czytane tylko streszczenie.
- Liczy się z zapisanych sesji, więc zapis danych zostaje bez zmian. Własne ćwiczenie bez zaznaczonych mięśni albo już usunięte nie liczy się do żadnego, a karta mówi o tym jednym zdaniem. (drugie zdanie: założenie)
- Testy: granice 5 i 10, połówki, sesja sprzed dokładnie 7 dni, brak sesji, zmiana czasu.

### E. Przegląd i telefon (ja)

`/code-review low`, praca bez internetu w `podglad-gotowej`, potem `/na-telefonie`: trafianie palcem w małe mięśnie.

**Podagenci:** A, potem B. C i D mogą iść równolegle po B, bo zmieniają inne pliki.

## Dla agenta, który buduje

- Filtry ćwiczeń są w `FILTRY_CWICZEN` w `src/biblioteka.ts` i mają jeden wybór w rzędzie, a mięśnie potrzebują kilku. Korzystają z nich `Cwiczenia.svelte` i `WyborCwiczen.svelte`.
- `PARTIE_CWICZEN` zostaje: z partii Kreator liczy opis treningu, a własne ćwiczenia ją zapisują.
- Mięśnie trzymaj osobno od ćwiczeń, jak partie: treść treningu trafia do zapisu na telefonie.
- Autor ecorche nie podaje, skąd wziął się rysunek. Użytkownik o tym wie i go wybrał.
