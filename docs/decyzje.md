# Decyzje o projekcie wycisk

Wpis: data, decyzja, powód, odrzucone opcje. Własne założenia agenta oznaczone „(założenie)”. Zamkniętych tematów nie otwieramy bez nowego powodu.

## 2026-12-27 – Start projektu

- **Formularz startu:** ścieżka szybka, poziom „Izolacja”, język polski, karta przy każdej decyzji o wyglądzie i działaniu, commity robi agent po każdym sprawdzonym kroku. Praktyki „zawsze” i „proponuj” według formularza, nic nie pominięto.
- **Gdzie zapisywać zasady:** w projekcie, nie w `~/.claude/`. Powód: izolacja i tak nie pozwala agentowi tam pisać. Ogólne zasady mówią inaczej, tu wygrywa projekt.

## 2026-12-27 – Narzędzia

- **Ekrany: Svelte.** Powód: najmniej kodu na ekran, wbudowane animacje i style. *Odrzucone:* Preact; pisanie bez biblioteki.
- **Kontener Podmana na narzędzia.** Powód: cudze programy widzą tylko folder projektu i nie mają sieci poza pobieraniem. *Odrzucone:* narzędzia z systemu; decyzja później.
- **Formatowanie i pomyłki: Prettier + ESLint.** Powód: ESLint ma oficjalny dodatek Svelte i sprawdza też układ ekranu. *Odrzucone:* Oxfmt + Oxlint (Oxfmt w wersji beta, Oxlint pomija układ ekranu w Svelte); Biome (obsługa Svelte eksperymentalna).
- **Testy: Vitest**, a z nim Vite, TypeScript i svelte-check. Powód: poleca go dokumentacja Svelte, testuje też ekrany. *Odrzucone:* testy wbudowane w Node.
- **TypeScript 6.0.x, nie 7.** Powód: typescript-eslint 8.77.0 obsługuje wersje poniżej 6.1. Do zmiany, gdy zacznie obsługiwać 7. (założenie)
- **Kontrola typów obejmuje też JavaScript** (`allowJs`, `checkJs`). Powód: ekran Svelte bez skryptu jest traktowany jak JavaScript i bez tego svelte-check zgłasza błąd. (założenie)

## 2026-12-27 – Wersja 1

Pełne ustalenia i kroki: [plan wersji 1](plany/wersja-1.md). Najważniejsze:

- **Forma:** strona dodawana do ekranu telefonu, działająca bez internetu; Android później. *Odrzucone:* od razu Android; Android i komputer.
- **Zakres:** 8 ekranów z makiety. *Odrzucone:* najpierw sam trening; dołożenie kroków, snu i tętna.
- **Wygląd:** tylko ciemny, po polsku. (założenie)
- **Tryb treningu:** środkowy przycisk kończy serię na powtórzenia i włącza przerwę, a w ćwiczeniu na czas jest pauzą. Ciężar zmienia się po stuknięciu. *Odrzucone:* osobny przycisk pod pauzą; −/+ zawsze na ekranie; poprawianie dopiero w Podsumowaniu.
- **Zapis:** każda seria od razu, przerwany trening czeka na powrót.
- **Sprzęt:** bez sprzętu, hantle, guma. *Odrzucone:* siłownia.
- **Obrazki:** animowane ludziki rysowane przez agenta, wyjątek od zasady o grafikach wybrany przez użytkownika. *Odrzucone:* zdjęcia z free-exercise-db; brak obrazków.
- **Planer:** tydzień nie powtarza się sam, jest kopiowanie i szablony. Przypomnienie to wpis w kalendarzu telefonu, bo zamknięta strona nie wyśle powiadomienia o czasie.
- **Seria:** tygodnie z rzędu z wykonanym całym planem, nie dni.
- **Dane:** pamięć przeglądarki oraz kopia w pliku. Folder Syncthing dopiero w wersji na Androida.

## 2026-12-27 – Aktualizacja z centrali 7ce09b9 → a2b7100

- Za zgodą użytkownika: zasady w `CLAUDE.md` i skille obsługi; ustawienia bez zmian. Propozycja `kontener-i-skille` usunięta, bo jej treść jest w `.claude/settings.json`. Pominięte zmiany: brak.

## 2026-12-27 – Krok 2: pierwszy trening

- **Skład „Całe ciało 15”:** łatwy, bez sprzętu, przerwa 30 s, po 3 serie: Przysiad 10, Pompki na kolanach 8, Wykroki naprzemienne 8, Most biodrowy 12, Martwy robak 8. *Odrzucone:* wariant średni; wariant z deską na czas (licznik czasu jest w kroku 3).
- **Czas treningu liczy się z serii** (3 s na powtórzenie) i przerw, więc ekran pokazuje 14 min mimo „15” w nazwie. (3 s: założenie)
- **Przerwa:** kółko z odliczaniem w miejscu liczby powtórzeń, środkowy przycisk ją zatrzymuje (⏸) i wznawia (▶), a pod nim sam napis „Pomiń przerwę” ją pomija; ekran pokazuje już następną serię. Powód: wcześniej ▶ pomijał przerwę, co myliło. *Odrzucone:* przycisk „+15 s”; osobny pełny ekran; pomijanie środkowym przyciskiem z ikoną ⏭; szeroki przycisk bez ikony.
- **Bieżąca seria:** nad liczbą powtórzeń napis „Seria 2 z 3” i kreska na każdą serię; w przerwie „Następna: seria 2 z 3”. Powód: mały napis na górze był niezauważalny. *Odrzucone:* sam napis; kafelki serii z wynikami. Na niskich telefonach ludzik i kółko przerwy są mniejsze, żeby ekran się nie przewijał. (drugie zdanie: założenie)
- **Kreska nadchodzącej serii pulsuje przez całą przerwę**, także zatrzymaną. Powód: od razu widać, co będzie następne. Przy włączonym ograniczeniu ruchu w telefonie kreska świeci stałym, przygaszonym kolorem. (zatrzymana przerwa i ograniczenie ruchu: założenie)
- **Bez przełącznika „Czas / Powtórzenia” z makiety.** Powód: o rodzaju decyduje ćwiczenie.
- **Zapis danych, wersja 1:** pamięć przeglądarki (`localStorage`, klucz `wycisk`), numer wersji i pełna treść każdej sesji. Powód: zmiana treningu nie zmienia starej Historii. *Odrzucone:* sam odnośnik do treningu. Nieczytelny zapis daje komunikat i nigdy nie jest nadpisywany.
- **Start i Historia pokazują tylko to, co działa;** kafelki i przyciski dochodzą w krokach 5, 7 i 8. *Odrzucone:* cały układ z wyszarzonymi częściami.
- **Czcionka Space Grotesk** z pakietu `@fontsource-variable/space-grotesk` 5.3.1 (licencja OFL 1.1, autor Florian Karsten). Wersja 6.0.1 wyszła w dniu wyboru, więc pominięta. *Odrzucone:* pliki wpisane ręcznie; czcionka telefonu.
- **Podsumowanie:** trudność i notatka opcjonalne, bez „Objętości”, dopóki nie ma ciężaru; „Odrzuć” najpierw pyta.
- **Założenia agenta:** seria ma od 1 do 99 powtórzeń; drugie stuknięcie środkowego przycisku w ciągu 0,6 s jest pomijane; „wstecz” w telefonie w trakcie treningu pyta, zamiast go zgubić; ludzik stoi w miejscu, gdy telefon ma włączone ograniczenie ruchu.

## 2026-12-27 – Krok 3: pełny Tryb treningu

- **Kolejność:** po Trybie treningu od razu 4 pozostałe gotowe treningi, dopiero potem działanie bez internetu. Powód: najważniejsze są gotowe treningi. *Odrzucone:* wszystkie treningi naraz; kolejność z planu.
- **Bez przycisków ⏮ i ⏭** (cofanie i pomijanie serii), na razie. *Odrzucone:* przeskok o serię; przeskok o ćwiczenie.
- **Skład „Nogi i pośladki”:** średni, hantle, przerwa 45 s, po 3 serie: Przysiad z hantlami 12, Wykroki w tył z hantlami 10, Martwy ciąg z hantlami 12, Most biodrowy z hantlem 12, Krzesełko przy ścianie 30 s. *Odrzucone:* 4 ćwiczenia; 6 ćwiczeń z łydkami.
- **Ciężar:** zmiana co 1 kg w małym oknie po stuknięciu, pierwszy raz 5 kg na hantel, potem ostatnia wartość tego ćwiczenia z Historii. *Odrzucone:* co 0,5 kg; co 2 kg; −/+ rozwijane w miejscu; „Ustaw ciężar” bez liczby. Zakres 1–60 kg. (zakres: założenie)
- **Ćwiczenie na czas:** po przerwie 5 s „Przygotuj się”, potem samo odliczanie. Środkowy przycisk to pauza, a „Zakończ serię” pod nim zapisuje krótszy czas. *Odrzucone:* start po ▶; start od razu po przerwie.
- **Sygnał:** dźwięk i wibracja na koniec przerwy i serii na czas; wspólny wyłącznik obok minut, wybór zostaje. *Odrzucone:* wyłącznik na ekranie Szczegóły.
- **Dźwięk sygnału: ksylofon** z Freesound (CC0, 17 KB; źródło w `src/zasoby/ZRODLA.md`). *Odrzucone:* dzwonek minutnika; miękkie ding-dong; dzwonek maszyny do pisania i dwa sygnały elektroniczne z Wikimedia Commons. Ikony głośnika z domeny publicznej. (ikony: założenie)
- **Start:** karty treningów jedna pod drugą, przerwany trening nad nimi. *Odrzucone:* jedna karta z przełącznikiem.
- **Zapis danych, wersja 2:** serie mają liczbę i ciężar, sesja ma własną długość, a obok Historii leży trening w toku i wyłącznik dźwięku. Wersja 1 wczytuje się i przechodzi na nową przy pierwszym zapisie. *Odrzucone:* trening w toku w osobnym miejscu pamięci.
- **Założenia agenta:** przerwana seria na czas zaczyna się po powrocie od nowa; czas przy zamkniętej aplikacji nie liczy się do długości treningu; naraz czeka jeden przerwany trening, a start innego pyta, co z nim zrobić; trening bez żadnej zrobionej serii nie czeka na powrót; „Przygotuj się” można pominąć.

## 2026-12-27 – Pozostałe 4 gotowe treningi

- **Skład „Przysiady i wykroki”:** średni, bez sprzętu, przerwa 45 s, po 3 serie: Przysiad 15, Wykroki w tył 10, Przysiad sumo 12, Wykroki w bok 10, Wspięcia na palce 15. Powód: różni się od „Nogi i pośladki”, bez skoków. *Odrzucone:* wersja z hantlami.
- **Skład „Góra – push”:** średni, hantle, przerwa 45 s, po 3 serie: Pompki 8, Wyciskanie nad głowę 10, Wyciskanie na podłodze 12, Unoszenie hantli bokiem 12, Wyprost ramion w górę 12. *Odrzucone:* pompki na kolanach; wersja bez sprzętu.
- **Skład „Plecy z gumą”:** łatwy, długa guma bez mocowania, przerwa 45 s, po 3 serie: Wiosłowanie gumą 12, Rozciąganie gumy 12, Ściąganie gumy z góry 12, Martwy ciąg z gumą 12, Unoszenie tułowia 10 (bez gumy). *Odrzucone:* kotwa w drzwiach.
- **Skład „Core 20”:** średni, bez sprzętu, przerwa 30 s, po 3 serie: Martwy robak 10, Deska 30 s, Brzuszki 15, Ptak-pies 10, Unoszenie nóg 10, Wspinaczka 20. Sześć ćwiczeń, żeby czas zgadzał się z nazwą. *Odrzucone:* 5 ćwiczeń (około 16 min).
- **Opór gumy:** lekka, średnia albo mocna, wybierany w miejscu ciężaru; następnym razem wraca ostatni. *Odrzucone:* sam napis „guma”.
- **Zapis danych:** opór to dodatkowe, opcjonalne pole serii i treningu w toku; wersja zapisu zostaje 2, bo stare dane wczytują się bez przeróbek. (zostanie przy wersji 2: założenie)
- **Założenia agenta:** pierwszy raz guma średnia; wybór gumy od razu zamyka okno; „Wyprost ramion w górę” i „Ściąganie gumy z góry” zamiast dłuższych nazw z karty, bo tamte łamały się na dwa wiersze i ekran 360×640 się przewijał.

## 2026-12-27 – Krok 4: bez internetu i kopia danych

- **Adres: GitHub Pages, na razie.** Dane są przypisane do adresu, więc zmiana serwisu wymaga przeniesienia ich kopią. *Odrzucone:* Codeberg Pages; instalacja kablem z komputera.
- **Publiczny jest cały projekt.** Po każdym wysłaniu gałęzi `main` GitHub sam sprawdza, buduje i publikuje aplikację (`.github/workflows/strona.yml`). *Odrzucone:* publikowanie samej gotowej aplikacji. (budowanie na GitHubie zamiast wysyłania gotowych plików: założenie)
- **Licencja MIT.** *Odrzucone:* EUPL 1.2. Licencje bibliotek trafiają do `licencje.md` obok aplikacji. (drugie zdanie: założenie)
- **Kopia na dole Historii:** „Zapisz kopię” i „Wczytaj kopię”. Powód: kopia dotyczy treningów, a Start jest długi. *Odrzucone:* dół Startu.
- **Wczytana kopia zastępuje wszystko** po pytaniu z liczbą treningów na telefonie i w kopii. *Odrzucone:* dołączanie brakujących treningów.
- **Przypomnienie:** karta na górze Startu, 30 dni od ostatniej kopii (albo od pierwszego treningu), gdy przybył choć jeden trening. „Później” chowa ją do następnego treningu. *Odrzucone:* co 5 treningów; sam napis w Historii. („Później”: założenie potwierdzone w streszczeniu)
- **Zapis danych:** dochodzą opcjonalne daty ostatniej kopii i odłożenia przypomnienia; wersja zapisu zostaje 2. Plik kopii to ten sam zapis, więc stare kopie wczytują się tak jak stare dane.
- **Bez internetu bez nowej biblioteki:** własny krótki plik `src/sw.js` trzyma wszystkie pliki aplikacji w telefonie. Nowa wersja włącza się po zamknięciu i ponownym otwarciu, nigdy w trakcie treningu. (założenie potwierdzone w streszczeniu)
- **Założenia agenta:** ikona aplikacji to ludzik z „Wyciskania nad głowę” (`narzedzia/ikona.mjs`); nieczytelnego zapisu nie da się skopiować, ale kopia może go zastąpić po pytaniu; po zapisaniu treningu aplikacja prosi przeglądarkę, żeby nie kasowała danych przy braku miejsca; dźwięk sygnału jest wbudowany w aplikację, żeby grał bez internetu.

## 2026-12-27 – Krok 5: Biblioteka

- **Przełącznik „Treningi / Ćwiczenia”** na górze Biblioteki. Powód: krótki ekran, a lista ćwiczeń przyda się w Kreatorze. *Odrzucone:* jedna długa lista; same treningi jak w makiecie.
- **Cztery filtry z makiety:** Partia, Czas, Sprzęt, Poziom. *Odrzucone:* tylko Partia i Sprzęt (dziś wszystkie treningi trwają do 20 minut i żaden nie jest trudny). W rzędzie jeden wybór, drugie stuknięcie go zdejmuje; ćwiczenia mają tylko Partię i Sprzęt, bo nie mają czasu ani poziomu; filtry zostają po powrocie ze Szczegółów, a znikają po zamknięciu aplikacji. (drugie zdanie: założenie potwierdzone w streszczeniu)
- **Stuknięcie ćwiczenia otwiera okno** z dużym ruszającym się ludzikiem, wskazówką i treningami, w których jest. *Odrzucone:* osobny ekran; wskazówka w wierszu bez okna.
- **Kafelek treningu ma ludzika** obok minut, jak karta na Starcie. *Odrzucone:* bez ludzika, jak w makiecie.
- **Start pokazuje jedną propozycję:** najpierw trening jeszcze nierobiony, potem najdawniej robiony; pod nią link do Biblioteki. W kroku 7 to miejsce zajmie trening z planu. *Odrzucone:* ostatnio robiony; wszystkie sześć kart.
- **Założenia agenta:** partie leżą osobno od treningów, więc zapis danych się nie zmienia; oba martwe ciągi to „Nogi”, a „Unoszenie tułowia” to „Core”; „Wróć” w Szczegółach prowadzi tam, skąd się przyszło; link „Wszystkie treningi” na Starcie zdejmuje filtry i przełącza na treningi; „Wybierz trening” w pustej Historii prowadzi do Biblioteki, bo Start pokazuje już tylko jeden; strzałka w wierszu ćwiczenia to odbicie ikony „Wróć” z makiety.

## 2026-12-28 – zasady ogólne tylko w jednym miejscu

- Z `CLAUDE.md` usunięte zasady, które są też w ogólnych (`~/.claude/CLAUDE.md`); zostały dodatki projektu, a z linii różniących się tylko różnica. Wybór użytkownika, powód: ok. 4,5 tys. tokenów mniej w każdej sesji i jedno źródło zasad. Skutek: bez zasad ogólnych (np. na innym komputerze) projekt nie ma ich kompletu; pełny zestaw jest we wzorze centrali.
- Aktualizacja z centrali a2b7100 → 3c305e3 (z sesji centrali): nowa zasada (przed dużym zadaniem najpierw `/wypytaj`) działa z ogólnych.
- Aktualizacja z centrali 3c305e3 → cac44d5 (z sesji centrali, za zgodą użytkownika). Skill `aktualizuj-projekt` usuwa teraz `.centrala-aktualizacja/` przed sprawdzeniem projektu, a nie po nim, żeby narzędzia nie zgłaszały błędów z tego folderu.

## 2026-12-28 – Krok 6: Kreator

- **Zmiana gotowego treningu zostaje w nim samym**, z przyciskiem „Przywróć oryginał”; w Bibliotece ma dopisek „zmieniony”. Powód: brak dubli na liście. *Odrzucone:* osobna kopia obok gotowego.
- **Kolejność strzałkami w górę i w dół.** Powód: treningi mają 5–6 ćwiczeń, a przeciąganie myli się z przewijaniem. *Odrzucone:* przeciąganie za uchwyt.
- **Serie i liczby w oknie po stuknięciu ćwiczenia**, jak ciężar w Trybie treningu; tam też „Usuń z treningu”. *Odrzucone:* −/+ od razu na liście.
- **Wejście:** „Zmień” w prawym górnym rogu Szczegółów, „+” obok tytułu Biblioteki. Powód: „Start treningu” zostaje jedynym dużym przyciskiem. *Odrzucone:* przyciski pod listami.
- **Partię, sprzęt i minuty aplikacja liczy z ćwiczeń**; użytkownik podaje nazwę, poziom i przerwę. Różne partie to „całe ciało”. *Odrzucone:* wybieranie wszystkiego. Gotowy trening z niezmienionym zestawem ćwiczeń zachowuje swój opis. (ostatnie zdanie: założenie)
- **Własne ćwiczenie** ma nazwę, partię, rodzaj, sprzęt i opcjonalną wskazówkę. Powód: bez sprzętu nie zapisałby się ciężar. *Odrzucone:* same trzy pola z planu.
- **Litera nazwy zamiast ludzika** przy własnym ćwiczeniu. *Odrzucone:* stojący ludzik.
- **Kilka ćwiczeń dodaje się naraz**, w kolejności zaznaczania. *Odrzucone:* po jednym.
- **Zapis danych:** dochodzą opcjonalne listy `treningi` (własne oraz zmienione gotowe pod ich id) i `cwiczenia`; wersja zapisu zostaje 2, a kopia obejmuje wszystko. *Odrzucone:* osobne miejsce w pamięci.
- **Założenia potwierdzone w streszczeniu:** zmiany wchodzą po „Zapisz”, a wyjście bez zapisu pyta; ćwiczenie najwyżej raz w treningu; nazwa do 23 znaków; serie 1–10, powtórzenia 1–99, czas 5–300 s i przerwa 0–180 s co 5 s; własny trening można usunąć, gotowy tylko przywrócić; własne ćwiczenie da się usunąć, gdy nie ma go w żadnym treningu; Historia i przerwany trening się nie zmieniają.
- **Założenia agenta:** przy widoku „Ćwiczenia” przycisk „+” dodaje własne ćwiczenie; wskazówka do 30 znaków; przerwa 0 s od razu zaczyna następną serię; niezapisany szkic znika po zamknięciu aplikacji; długa nazwa treningu jest w Trybie treningu ucięta wielokropkiem.

## 2026-12-28 – Krok 7: Planer

- **Tydzień to siedem wierszy, najwyżej jeden trening dziennie.** Powód: cały tydzień widać naraz. *Odrzucone:* pasek dni z jednym dniem; kilka treningów dziennie.
- **Trening zalicza się w dowolnym dniu tego samego tygodnia.** Powód: przesunięcie o dzień nie psuje planu ani kafelka „Seria”. *Odrzucone:* tylko zaplanowany dzień.
- **Start:** trening dzisiejszy, potem zaległy, potem najbliższy z tego tygodnia; bez planu albo po całym planie zwykła propozycja. *Odrzucone:* „Dziś wolne”; zwykła propozycja w dniu bez treningu.
- **Czeka przerwany trening: Start pokazuje tylko jego**, bez drugiej propozycji. *Odrzucone:* następny trening pod spodem.
- **„Wypełnij tydzień” to jedno okno** z kopiowaniem poprzedniego i szablonami; pyta, zanim zastąpi tydzień. *Odrzucone:* dwa osobne przyciski.
- **Gotowe szablony:** 3 treningi (pon Nogi i pośladki, śr Góra – push, pt Core 20) i 4 treningi (pon Nogi i pośladki, wt Góra – push, czw Core 20, sob Plecy z gumą). *Odrzucone:* trzy bez sprzętu.
- **Kalendarz: każdy trening osobno**, plikiem `.ics` z okna dnia, z przypomnieniem 15 minut wcześniej; wymaga godziny. Zmiana planu nie zmienia wpisu, który już jest w kalendarzu. *Odrzucone:* cały tydzień w jednym pliku.
- **Usunięcie własnego treningu** wyjmuje go po ostrzeżeniu z planu od bieżącego tygodnia i z szablonów; zrobione i minione zostają. *Odrzucone:* blokada usunięcia.
- **Zapis danych:** dochodzą opcjonalne listy `plan` (tygodnie pod datą poniedziałku) i `szablony`; wersja zapisu zostaje 2, a kopia obejmuje obie. *Odrzucone:* osobne miejsce w pamięci.
- **Założenia potwierdzone w streszczeniu:** minione tygodnie tylko do wglądu; kopiowanie przenosi też godziny; godzina jest nieobowiązkowa.
- **Założenia agenta:** jedna sesja zalicza jeden trening, najpierw ten z jej dnia; zalicza też sesja zakończona przed czasem; zakładka „Plan” stoi między Biblioteką a Historią; szablon usuwa się po pytaniu; ikona kalendarza jest z Wikimedia Commons (CC0).

## 2026-12-29 – Krok 8: Start i Historia

- **Kafelki „Seria” i „Ten tydzień”** na Starcie: dwa obok siebie, nad propozycją treningu, jeśli starczy miejsca. Powód: widać je od razu.
- **Wykres 8 tygodni w Historii** pokazuje liczbę treningów w tygodniu. Powód: działa też dla treningów bez ciężaru.
- **Postęp ciężaru w Historii:** lista ćwiczeń z hantlami, np. „Przysiad z hantlami: 5 → 8 kg”. Powód: krótka i czytelna, choć bez zmian pomiędzy.
- **Zakończony, ale niezapisany trening** wraca po zamknięciu aplikacji na Podsumowanie, a Start nazywa go „Niezapisany trening”. Zapis danych: trening w toku dostaje opcjonalne pole `zakonczony`; wersja zostaje 2. (napisy: założenie)
- **Naprawy błędów, które dodają do zapisu tylko opcjonalne pole**, agent robi bez pytania. Powód: stare dane wczytują się bez zmian.
- **„Objętość” na Podsumowaniu liczy oba hantle:** ciężar jednego × liczba hantli × powtórzenia, sumowane po seriach (12 × 2 × 5 kg = 120 kg). Powód: tak liczy większość sprawdzonych aplikacji, m.in. Strong na Androidzie, Liftosaur i StrengthLog. *Odrzucone:* jeden hantel (Bazu, wger). Ciężar na ekranie zostaje „2 × 5 kg”. Znana wada: własne ćwiczenie z dwoma hantlami robione na zmianę wyjdzie zawyżone.
- **Założenia agenta:** „Ten tydzień” pokazuje zrobione z zaplanowanych („1/3”), a bez planu na ten tydzień wszystkie treningi; „Seria” bez żadnego planu ma dopisek „bez planu”; postęp ciężaru porównuje najcięższą serię z pierwszego i ostatniego treningu, a ostatnio robione ćwiczenia są pierwsze; „Objętość” pomija ćwiczenia na czas i nie pokazuje się, gdy wynosi zero; wykres i lista ciężaru są nad listą sesji.

## 2026-12-29 – Plany porównane ze źródłami

- **Nowy trening „Całe ciało z hantlami”:** średni, hantle i guma, przerwa 75 s, po 3 serie: Przysiad z hantlami 12, Wyciskanie na podłodze 12, Martwy ciąg z hantlami 12, Wiosłowanie gumą 12, Deska 30 s. Szablon „3 treningi” ma go w poniedziałek, środę i piątek. Powód: dawny szablon (Nogi i pośladki, Góra – push, Core 20) nie miał ćwiczeń przyciągania na plecy, a nogi i góra były raz w tygodniu; WHO zaleca wszystkie główne partie co najmniej 2 dni w tygodniu. Szablon „4 treningi” bez zmian.
- **Przerwy 45 → 75 s** w „Nogi i pośladki”, „Przysiady i wykroki”, „Góra – push” i „Plecy z gumą”. Powód: przerwy ponad 60 s dają w badaniach małą, niepewną przewagę, a powyżej 90 s dalszej nie widać (Singer i in. 2024). Koszt: treningi trwają 26–29 zamiast 19–20 min. Zastępuje przerwy z kroku 3 i z „Pozostałych 4 gotowych treningów”.
- **Wykroki 10 → 16 kroków** w serii (w tył, w tył z hantlami, w bok), a w „Całe ciało 15” 8 → 12. Powód: kroki liczą się razem, więc wychodziło 4–5 na nogę. „Całe ciało 15” pokazuje teraz 15 min.
- **Źródła:** [ACSM 2026, abstrakt](https://cdr.lib.unc.edu/concern/articles/ks65hv253), [WHO](https://www.who.int/europe/news-room/fact-sheets/item/physical-activity), [Singer i in. 2024](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1429789/full). Dalej poniżej zaleceń dla wzrostu mięśni (co najmniej 10 serii na partię w tygodniu); użytkownik o tym wie.
- **Założenia agenta:** nowy trening stoi w Bibliotece zaraz po „Całe ciało 15”, więc bez planu Start proponuje go jako drugi; treningi zmienione w Kreatorze i zapisane tygodnie zostają, jakie były; nowy trening w Kreatorze dalej zaczyna od przerwy 45 s.

## 2026-12-29 – Komentarze do ćwiczeń

- **Pełny komentarz w oknie** po stuknięciu ćwiczenia w Bibliotece i Szczegółach oraz wskazówki pod nazwą w Trybie treningu. Krótka wskazówka zostaje, a odliczanie idzie pod oknem dalej. Powód: pomoc jest potrzebna najbardziej w trakcie ćwiczenia. *Odrzucone:* tylko przed treningiem.
- **Trzy części:** jak zrobić (3 kroki), najczęstszy błąd, łatwiej i trudniej. Powód: ostatnia mówi, co zrobić, gdy ćwiczenie nie wychodzi albo jest za lekkie. *Odrzucone:* bez łatwiejszej i trudniejszej wersji.
- **Własne ćwiczenie** pokazuje w oknie tylko wskazówkę użytkownika. Format zapisu bez zmian: komentarze są w `src/komentarze.ts`, poza treścią treningu.
- **Źródła techniki** (treść własnymi słowami): biblioteka ćwiczeń [ACE](https://www.acefitness.org/resources/everyone/exercise-library/) dla przysiadu, pompek, deski, mostu, wykroku w bok, martwego ciągu, unoszenia bokiem i ptaka-psa; [NHS](https://www.nhs.uk/live-well/exercise/strength-exercises/) dla wspięć na palce. Dla pozostałych (martwy robak, wykroki w przód i w tył, sumo, krzesełko, gumy, wyciskania, triceps, brzuszki, unoszenie nóg i tułowia, wspinaczka) tylko blogi i strony treningowe, czyli słabsze źródła. Łatwiejsze i trudniejsze wersje to częściowo wiedza agenta.
- **Założenia agenta:** znakiem „da się stuknąć” jest strzałka z listy ćwiczeń, a nie „(i)” ze szkicu, bo ta ikona już jest w aplikacji; „Zamknij” stoi zawsze na dole okna; przy własnym ćwiczeniu wskazówka w Trybie treningu nie otwiera okna; dwie wskazówki przy gumie skrócone, żeby ze strzałką mieściły się w jednym wierszu na ekranie 360 px.

## 2026-12-29 – Próba na telefonie (Brave, Android 17)

- **Nowe własne ćwiczenie** po dodaniu przewija listę do siebie, w Kreatorze i w Bibliotece. Powód: trafiało na koniec listy, pod przyklejone przyciski. W Bibliotece czyści też filtry. (założenie)
- **Napis o przypomnieniu:** „Przypomnienie: 15 minut wcześniej albo domyślne Twojego kalendarza”. Powód: Kalendarz Google pominął 15 minut z pliku `.ics` i pokazał własne „1 hour before”; plik zostaje bez zmian. (napis: założenie)

## 2026-12-29 – Ocena projektu

- **Przyjęte wszystkie poprawki z oceny**, wszystkie zrobione tego samego dnia. Wygląd szczegółów sesji, ostatniego wyniku i rozgrzewki oraz biblioteka do testów klikania czekają na osobny wybór.
- **Szablon „4 treningi” zmieniony:** w czwartek „Całe ciało z hantlami” zamiast „Core 20”. Zastępuje „bez zmian” z „Plany porównane ze źródłami”. Powód: klatka i przysiady są w nim raz w tygodniu, a WHO zaleca co najmniej 2 dni.
- **Gotowe aplikacje sprawdzone pierwszy raz** (opisy autorów, bez instalowania): [openGym](https://github.com/DuarteSantos8/openGym) (AGPL-3.0, 1.4.7 z 2026-12-13, po polsku, bez konta, reguły zwiększania ciężaru, przerwa w powiadomieniach; animacje nie są otwarte, plik ok. 315 MB), [LiftLog](https://github.com/LiamMorrow/LiftLog) (AGPL-3.0, 4.28.0 z 2026-12-28, po polsku, przerwa rusza sama), [Kalimory](https://github.com/WildeBeast2521/kalimory) (GPL-3.0, 1.6.0 z 2026-12-26, bez polskiego), [Flex](https://github.com/brandonp2412/Flex) (MIT, 2.2.54 z 2026-12-23, po polsku). Pominięte: wger (wymaga konta), Liftosaur (płatne powiadomienie o przerwie), Feeel (ostatnie wydanie z 2022 r.).
- **Rekomendacja agenta:** zostać przy wycisku, a przed wersją na Androida wypróbować openGym. (użytkownik nie odniósł się do niej osobno)
- **Sygnał także na start serii na czas:** ten sam dźwięk i wibracja, gdy kończy się „Przygotuj się”. Uzupełnia „Sygnał” z kroku 3. Powód: w desce patrzy się w podłogę. „Pomiń odliczanie” nie daje sygnału, bo palec jest wtedy na ekranie. (drugie zdanie: założenie)
- **Rada o kopii:** przypomnienie na Starcie i karta w Historii mówią, żeby przesłać plik poza telefon. Powód: plik w pobranych ginie razem z telefonem. (napisy: założenie)

## 2026-12-29 – Szczegóły sesji w Historii

- **Okno jak Podsumowanie:** stuknięcie sesji w Historii otwiera okno z jedną linią na ćwiczenie. Powód: krótkie i znane z ekranu po treningu. Koszt: po zmianie ciężaru w trakcie widać zakres, a nie ciężar każdej serii. *Odrzucone:* każda seria osobno (długie przewijanie); rozwinięcie w liście (lista skacze, „Usuń” blisko innych sesji).

  ```
  ┌────────────────────────────┐
  │ niedziela · 27 grudnia     │
  │ Całe ciało z hantlami      │
  │ 24 min · 9 serii · 6/10    │
  │                            │
  │ Przysiad z hantlami        │
  │ 2 × 5–6 kg    12 · 12 · 10 │
  │ ────────────────────────── │
  │ Deska         30 · 30 · 22 s│
  │                            │
  │ „Ciężko, ale dobrze”       │
  │                            │
  │ [Usuń]          [Zamknij]  │
  └────────────────────────────┘
  ```

- **„Usuń” pyta** i mówi, że sesja zniknie też z wykresu, postępu ciężaru i planu tygodnia, bo wszystkie liczą się z sesji. Format zapisu bez zmian.
- **Założenia agenta:** trzy ostatnie sesje na Starcie dalej nie reagują na stuknięcie; przyciski zostają na dole okna, gdy treść się przewija; długi wynik (do 10 serii) łamie się do drugiej linii, także na Podsumowaniu.

## 2026-12-29 – aktualizacja z centrali cac44d5 → 6483352

- Naniesiona z sesji centrali, za zgodą użytkownika. Hook `.claude/hooks/adb-poza-sandboksem.js` odmawia komendom adb, które trafiłyby do sandboksa i nie widzą telefonu; test 31 w `/sprawdz-izolacje`.

## 2026-12-29 – Ostatni wynik w Trybie treningu

- **Obok numeru serii:** „Seria 3 z 3 · ostatnio 10”, w przerwie „Następna: seria 3 z 3 · ostatnio 10”, a w ćwiczeniu na czas „ostatnio 22 s”. Powód: od razu widać, ile jest do wyrównania, także w przerwie, a ekran 360×640 nie ma miejsca na nową linię. Koszt: nie widać całego wyniku naraz. *Odrzucone:* osobna linia pod paskami z całym wynikiem (ludzik niższy o około jedną czwartą); pod dużą liczbą (nie widać w przerwie i przy ćwiczeniach na czas).

  ```
  Przysiad z hantlami
  (2 × 5 kg) plecy proste  >

   Seria 3 z 3 · ostatnio 10
       ━━━━  ━━━━  ────
  ```

- **Założenia agenta:** „ostatnio” to najnowsza sesja, w której to ćwiczenie ma zrobioną serię, także z innego treningu. Gdy tej serii wtedy nie było albo ćwiczenie jest nowe, napisu nie ma. Ciężaru napis nie podaje, bo ćwiczenie i tak startuje od ostatniego. Format zapisu bez zmian.

## 2026-12-29 – Rozgrzewka

- **Prowadzi ruch po ruchu, z odliczaniem i ludzikiem.** Powód: nie trzeba pamiętać listy ani patrzeć na zegar. *Odrzucone:* lista z jednym zegarem; sama lista.
- **Pełny zestaw NHS, 6 minut, taki sam przed każdym treningiem.** Źródło: [NHS](https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/), przejrzane 2026-06-24. Aplikacja nie obiecuje mniej kontuzji, bo dowody są słabe. *Odrzucone:* skrót do 3 minut (mniej, niż zaleca źródło); zestaw dobrany do treningu (bez źródła).
- **Za każdym razem przed nowym treningiem, „Pomiń” jednym stuknięciem.** Powrót do przerwanego treningu jej nie pokazuje. *Odrzucone:* wyłącznik na stałe (zmiana zapisu danych); osobny przycisk na Szczegółach.
- **Najpierw karta z listą**, potem ekran ruchu jak seria na czas. Koszt: jedno stuknięcie więcej, gdy się ją robi. *Odrzucone:* start od razu z ruchem; lista, która się odhacza (mały ludzik).

  ```
  (X)                         (X)    RUCH 1 Z 5    (♪)
  Przed treningiem · 6 min           Rozgrzewka
  Rozgrzewka                  ━━━━ ──── ──── ──── ────
  Marsz w miejscu     3:00    [    ludzik w ruchu    ]
  Pięty w przód       1:00    Marsz w miejscu
  Unoszenie kolan     0:30    machaj rękami w rytm…
  Krążenia barków     1:00          ( 2:41 )
  Płytkie ugięcia     0:30            (II)
  [ Zacznij rozgrzewkę ]      Pomiń ruch  Pomiń rozgrzewkę
  [       Pomiń        ]      Następne: Pięty w przód
  ```

- **Czas treningu liczy się od pierwszej serii.** Powód: sesje da się porównać ze starymi, format zapisu bez zmian. *Odrzucone:* razem z rozgrzewką.
- **Założenia agenta:** dla barków i ugięć NHS podaje tylko powtórzenia, więc ich czas (1:00 i 0:30) jest dobrany do 6 minut; odświeżenie strony kończy rozgrzewkę; szacowany czas na Szczegółach jej nie obejmuje; „Pomiń” na karcie nie działa przez 0,6 s, bo leży tam, gdzie „Start treningu”.

## 2026-12-29 – Testy klikania po ekranach

- **happy-dom 21.0.4** (MIT, Szwecja, wydanie z 2026-10-20, 9 pakietów, ok. 12,5 MB): przeglądarka udawana w pamięci, tylko do testów, nie trafia do aplikacji. Powód: umie okna dialogowe, z których korzysta aplikacja, i ma mniej zależności. Koszt: od 2024 zgłoszono w niej 8 luk (2 krytyczne), w tej wersji załatanych; groźne są przy obcym kodzie, a testy uruchamiają tylko nasz, w kontenerze bez sieci. _Odrzucone:_ jsdom 31.3.0 (dojrzalszy, ale bez otwierania okien dialogowych, 29 pakietów); bez biblioteki, czyli klikanie w podglądzie (bramka niczego nie pilnuje).
- **Czego te testy nie widzą:** wyglądu, układu i prawdziwego dźwięku. To dalej sprawdza podgląd i telefon.
- **Założenia agenta:** testy są w `src/klikanie.test.ts`; przyciski znajdują po napisie albo nazwie dla czytnika ekranu, a przy otwartym oknie tylko w nim. W testach (nie w aplikacji) `vite.config.ts` wybiera przeglądarkową wersję Svelte.

## 2026-12-29 – Druga ocena projektu

Kroki i źródła: [plan postępu](plany/postep.md). Użytkownik przyjął poprawki i rekomendacje.

- **Ścieżka od początkującego do zaawansowanego.** Powód: cel treningu jest dziś stały, więc po kilku tygodniach przestaje rozwijać. Aplikacja podpowiada następny krok, a użytkownik go zatwierdza. Szczegóły do ustalenia w wypytaniu.
- **Poprawianie zapisanej serii, „Pomiń ćwiczenie”, postęp także bez hantli i „Wyślij kopię”:** tak, po ścieżce i w tej kolejności. „Pomiń ćwiczenie” zmienia „na razie bez ⏮ i ⏭” z kroku 3, bo przy bólu da się dziś tylko zakończyć cały trening.
- **Start bez planu dostaje link „Zaplanuj tydzień”, a Historia datę wersji.**
- *Odłożone:* zapowiedzi głosem (niesprawdzony polski głos bez internetu). *Odrzucone na razie:* dwa ćwiczenia na zmianę (cięższe w odczuciu, przebudowa Trybu treningu).
- **Pomysły z openGym i Kalimory, bez ich kodu.** Powód: AGPL i GPL są ostrzejsze niż licencja MIT wycisku.

## 2026-12-29 – Poprawki po drugiej ocenie

- **Założenia agenta:** „Zaplanuj tydzień” stoi na Starcie obok „Wszystkie treningi”, w tym samym stylu, i znika, gdy bieżący tydzień ma choć jeden trening. „Wersja z 29 grudnia 2026” to chwila zbudowania aplikacji według zegara telefonu, więc po każdym `git push` telefon pobiera nową wersję, także gdy zmieniła się tylko dokumentacja.

## 2026-12-29 – Ścieżka od początkującego do zaawansowanego: wypytanie

Reszta ustaleń i potwierdzony kierunek: następny wpis.

- **Hantle użytkownika:** dwa gryfy po 2 kg i cztery talerze po 2 kg. Jeden hantel waży więc 2 kg (sam gryf) albo 6 kg (dwa talerze), a w ćwiczeniach z jednym hantlem także 10 kg (cztery talerze; mieszczą się). Dokładanie po kilogramie nie wchodzi w grę.
- **Poziom aplikacja poznaje z wyników**, a każde ćwiczenie zaczyna od najniższego stopnia („zaczynamy od najniższej”). _Odrzucone:_ pytania na start; ręczny wybór stopnia.
- **Każde ćwiczenie rośnie osobno.** Powód: nogi, ręce i brzuch rosną w różnym tempie. _Odrzucone:_ cały trening naraz.
- **Osobne ścieżki bez sprzętu i z hantlami.** Powód: trening „bez sprzętu” nigdy nie zażąda hantli. _Odrzucone:_ jedna wspólna.
- **Powtórzenia rosną same, o zgodę aplikacja pyta tylko przy trudniejszej wersji albo większym ciężarze.** Powód: rzadkie pytania coś znaczą. Zawęża „użytkownik zatwierdza” z drugiej oceny. _Odrzucone:_ pytanie przy każdej zmianie.
- **Z samym gryfem 2 kg najpierw do 20 powtórzeń**, dopiero potem pytanie o talerze; po ich założeniu cel wraca do 8. Powód: 2 → 6 kg to trzy razy więcej. _Odrzucone:_ do 12, jak bez sprzętu.
- **Po dwóch słabszych treningach z rzędu** aplikacja proponuje powrót do łatwiejszej wersji; można zostać. _Odrzucone:_ tylko ręczny powrót.
- **Po przerwie dłuższej niż 3 tygodnie** powtórzenia wracają na dół zakresu, a wersja zostaje. _Odrzucone:_ stopień łatwiej; bez zmian.

## 2026-12-29 – Ścieżka: stopnie, pytanie i ekrany

Kierunek potwierdzony przez użytkownika. Tabela stopni i kolejność budowy: [plan](plany/postep.md), punkt B1.

- **Każde gotowe ćwiczenie ma 3–4 stopnie** z opisów „Łatwiej” i „Trudniej”; nowy ludzik tylko przy innej pozycji. Powód: rośnie cały trening. _Odrzucone:_ tylko główne ruchy; dwa stopnie bez łatwiejszej wersji.
- **Trzy zakresy:** 8–12 w cięższych, 12–20 w lżejszych i liczonych na obie nogi, 20–45 s na czas. Z hantlem 2 kg 8–20, jak ustalono wcześniej. Powód: wykroki 16 to po 8 na nogę. Podział jest propozycją agenta, badania takich liczb nie podają. _Odrzucone:_ wszędzie 8–12; zakres od liczby z planu.
- **Pytanie po dwóch treningach z rzędu**, w których wszystkie serie doszły do góry zakresu. Powód: jeden dobry dzień to za mało. _Odrzucone:_ po jednym; z oceną trudności (dotyczy całego treningu).
- **Cel to najsłabsza seria z ostatniego razu + 1**, na czas + 5 s. Powód: kto robi więcej, idzie szybciej. _Odrzucone:_ stałe +1 albo +2 po udanym treningu.
- **Stopień osobny w każdym treningu.** Skutek: ten sam awans zatwierdza się w każdym z nich. _Odrzucone:_ wspólny, polecany przez agenta (jedna siła, jedno pytanie).
- **Gumy: lekka, średnia i mocna**; użytkownik ma wszystkie trzy, więc są stopniami.
- **Ciężar przeskakuje między 2 i 6 kg, a z jednym hantlem także 10 kg; start od 2 kg.** Zmienia „co 1 kg, pierwszy raz 5 kg, zakres 1–60” z kroku 3, bo takich hantli użytkownik nie ma. Stare wyniki zostają w Historii. _Odrzucone:_ co 1 kg od 2; lista hantli w ustawieniach.
- **Gotowe ćwiczenia rosną także w treningach z Kreatora, własne stoją na wpisanej liczbie.** Przy gotowym ustawia się w Kreatorze tylko serie. _Odrzucone:_ zmienione treningi bez postępu; przełącznik przy ćwiczeniu.
- **Zapis danych:** dochodzą opcjonalne pola ze stopniem i odpowiedzią na pytanie, a sesja pamięta stopień ćwiczenia. Obecne dane i stare kopie wczytują się bez zmian. _Odrzucone:_ zgadywanie stopnia z Historii (gubi „jeszcze nie”, a usunięcie sesji cofa stopień).
- **Pytanie na Szczegółach treningu, jako karta nad listą ćwiczeń.** Powód: przechodzi przez nie każdy start i od razu wiadomo, czy założyć talerze. Bez odpowiedzi trening rusza na starym stopniu. _Odrzucone:_ na Podsumowaniu; okno po „Start treningu”.
- **„Stopień 2 z 4” na liście ćwiczeń, cała ścieżka w oknie po stuknięciu.** Zastępuje „3 serie · bez sprzętu”. _Odrzucone:_ kropki; osobna lista w Historii.

  ```
  (<)                  [Zmień]    Pompki na kolanach
  Góra – push                     [     ludzik w ruchu     ]
  [16 min] [5 ćwicz.] [15 ser.]   TWOJA ŚCIEŻKA
  ┌──────────────────────────┐    ✓ 1. przy blacie
  │ GOTOWE NA WIĘCEJ?        │    ● 2. na kolanach · cel 9
  │ Pompki na kolanach       │    ○ 3. zwykłe
  │ Dwa razy z rzędu 12·12·12│    ○ 4. wolne, 3 s w dół
  │ przy blacie. Teraz 3×8.  │    Dalej: dwa razy z rzędu 3×12
  │ [Jeszcze nie] [Tak]      │    JAK ZROBIĆ …
  └──────────────────────────┘    [         Zamknij         ]
  Pompki przy blacie   3×12 >
  stopień 1 z 4
  [▶     Start treningu     ]
  ```

- **Założenia potwierdzone w streszczeniu:**
  - pierwszy trening po zmianie będzie lżejszy niż dziś, bo dawne wyniki nie podnoszą stopnia;
  - „ostatnio” pokazuje ten sam trening i stopień (zmienia „także z innego treningu” z wpisu o ostatnim wyniku);
  - „Jeszcze nie” wraca po następnym treningu na górze zakresu;
  - słabszy trening to taki, w którym któraś seria jest poniżej dołu zakresu; po dwóch ta sama karta proponuje „Zostaję” albo „Wróć”;
  - kilka pytań pokazuje się jedno po drugim;
  - seria z innym ciężarem lub gumą niż na stopniu i ćwiczenie przerwane przed końcem nie liczą się do pytania;
  - przerwa 3 tygodni to czas bez żadnego treningu;
  - na ostatnim stopniu, na górze zakresu, cel już nie rośnie.

## 2026-12-29 – Ścieżka, krok 1: pompki

Zasady i napisy według dwóch poprzednich wpisów; tu tylko to, co doszło przy budowie. Wszystko to założenia agenta.

- **Nazwy stopni:** „Pompki przy blacie”, „Pompki na kolanach”, „Pompki”, „Wolne pompki”. Nazwę wersji pamięta też sesja w Historii.
- **Cel i pytanie liczą się tylko z treningów z wszystkimi seriami.** Powód: przerwane ćwiczenie nie mówi, ile wyszłoby w brakujących seriach. „Ostatnio” pokazuje także wynik przerwany.
- **Przerwany trening pomiędzy dwoma pełnymi nie psuje „z rzędu”**, słabszy psuje.
- **„Ostatnio” z tego samego treningu dotyczy wszystkich ćwiczeń**, także jeszcze bez ścieżki.
- **Karta stopnia nie przyjmuje stuknięcia przez pierwsze 0,6 s**, jak reszta przycisków. Powód: następne pytanie staje w tym samym miejscu.
- **Zapis:** nowe opcjonalne `stopnie` (trening, ćwiczenie, stopień, data „Jeszcze nie”) i `stopien` przy ćwiczeniu w sesji. Stare dane i kopie wczytują się bez zmian (testy ze stałymi przykładami).
- **Do kroku 5:** w Kreatorze przy pompkach wciąż da się ustawić powtórzenia, ale trening bierze cel ze ścieżki.

## 2026-12-29 – Ścieżka, krok 2: reszta ćwiczeń bez sprzętu

Stopnie i zakresy według tabeli z planu; tu to, co doszło przy budowie. Wszystko to założenia agenta.

- **Nazwy:** wolniejszy albo zatrzymany ruch to „Wolny…”, mniejszy to „Płytki…”, „Niski…” albo „Krótki…”. Powód: 23 znaki i jeden wzór z „Wolnymi pompkami”. „Unoszenie zgiętych nóg” zamiast „Unoszenie kolan”, bo tak nazywa się już ruch rozgrzewki.
- **Cel na czas** to dokładnie najsłabsza seria + 5 s, bez zaokrąglania (23 → 28 s).
- **Na jednej nodze:** most zmienia nogę przy każdym uniesieniu, wspięcia w połowie serii.
- **Dwa ludziki ponad tabelę:** wspięcia przy ścianie i unoszenie tułowia z pomocą dłoni. Powód: stary rysunek trzymał ręce inaczej, niż każe wskazówka. Wersje płytsze i wolniejsze mają rysunek zwykłej.
- **Komentarze „Trudniej” deski i krzesełka** nie każą już dodawać sekund, bo robi to aplikacja.

## 2026-12-29 – Ścieżka, krok 3: hantle i gumy

Stopnie, zakresy i ciężary według wcześniejszych wpisów; tu to, co doszło przy budowie. Wszystko to założenia agenta.

- **Ciężar i guma są zawsze ze stopnia**, a nie z ostatniego razu. Powód: „start od 2 kg i lekkiej gumy”, a o zmianę aplikacja pyta kartą. Własne ćwiczenia biorą je z ostatniego razu; dawny ciężar, którego nie da się złożyć (np. 5 kg), zamienia się na 2 kg.
- **Przy dwóch hantlach przyciski 2 i 6 kg, przy jednym 2, 6 i 10 kg.** Powód: na dwa hantle po 10 kg brakuje talerzy.
- **Serie z innym ciężarem albo gumą nie liczą się też do celu**, nie tylko do pytania. Powód: 20 powtórzeń z 2 kg nic nie mówi o 6 kg. „Ostatnio” pokazuje je dalej.
- **Trzeci stopień z dwoma hantlami:** 3 s w dół, w wykrokach 2 s na dole, w unoszeniu bokiem 2 s na górze, jak radziły komentarze „Trudniej”.
- **Lista ćwiczeń pokazuje sprzęt przy stopniu** („stopień 1 z 3 · 2 × 2 kg”), a karta z pytaniem ciężar obok nazwy. Powód: wiadomo, co przygotować, a nazwa przy zmianie samego ciężaru się nie zmienia.
- **„Trudniej” nie każe już brać większego ciężaru ani mocniejszej gumy**, bo robi to aplikacja.
- **Zapis danych bez nowych pól:** ciężar i guma stopnia wynikają z jego numeru.

## 2026-12-29 – Ścieżka, krok 4: powrót o stopień i przerwa 3 tygodni

Zasady według wypytania i potwierdzonego kierunku; tu to, co doszło przy budowie. Wszystko to założenia agenta.

- **Napisy karty powrotu:** „Za ciężko?”, „dwa razy z rzędu seria poniżej 8. W łatwiejszej wersji cel to 3×8.”, „Zostaję” i „Wróć”. Układ jak w karcie „Gotowe na więcej?”.
- **Po „Wróć” cel zaczyna od dołu zakresu**, mimo dawnych wyników z góry na tym stopniu. Powód: jak przy każdej zmianie stopnia; kto robi więcej, i tak idzie szybciej.
- **„Zostaję” odkłada kartę do następnego słabszego treningu**, tak jak „Jeszcze nie”. Na pierwszym stopniu karty powrotu nie ma.
- **Przerwa to 21 dni od początku ostatniego treningu, dowolnego.** Wyniki sprzed niej nie liczą się do celu także w treningach robionych później po powrocie. Powód: inaczej już drugi inny trening po przerwie wracałby do dawnej liczby.
- **Wyniki sprzed przerwy nie liczą się też do karty, w żadną stronę.** Powód: propozycja trudniejszej wersji przeczyłaby niższemu celowi.
- **Zapis danych bez nowych pól:** przerwę widać z dat sesji, a „Zostaję” używa pola po „Jeszcze nie”.

## 2026-12-29 – Ścieżka, krok 5: Kreator

Przy gotowym ćwiczeniu tylko serie, jak ustalono wcześniej; tu to, co doszło przy budowie. Wszystko to założenia agenta.

- **Lista w Kreatorze pokazuje „3 serie · bez sprzętu”**, a przy własnym ćwiczeniu dalej „3×10”. Powód: cel zmienia się po każdym treningu, a tu ustawia się tylko serie.
- **W oknie zamiast licznika zdanie „Powtórzenia dobiera aplikacja według ostatnich wyników.”**, przy ćwiczeniu na czas „Czas dobiera…”. Powód: bez niego nie wiadomo, gdzie podział się licznik.
- **Minuty w Kreatorze liczą się z celów ze ścieżki**, tak jak w Szczegółach. Powód: dawno ustawiona liczba, której już nie widać, zawyżałaby czas.
- **Zapis danych bez zmian:** liczba przy gotowym ćwiczeniu zostaje w zapisie, ale nic nie zmienia.
- **Kreator dalej pokazuje nazwę zwykłej wersji** („Przysiad”, a nie „Przysiad na krzesło”), bo układa się w nim trening, a nie stopień.

## 2026-12-29 – Napis po 3 tygodniach przerwy

- **„Po 3 tygodniach przerwy cele są niższe. Stopnie zostają.” nad listą ćwiczeń w Szczegółach**, do pierwszego zapisanego treningu. Wybór użytkownika. Powód: cel spadał bez słowa wyjaśnienia. _Odrzucone:_ dłuższy napis z powodem; brak napisu.
- **Kiedy:** są zapisane sesje, od najnowszej minęło 21 dni i trening ma gotowe ćwiczenie. Karta stopnia nie pokaże się razem z napisem, bo wyniki sprzed przerwy się do niej nie liczą.

## 2026-12-29 – Poprawianie zapisanej serii

- **Okno „Popraw wynik” ze wszystkimi seriami naraz**, po stuknięciu ćwiczenia na Podsumowaniu albo w sesji z Historii. Wybór użytkownika. Powód: od razu widać, co się poprawia. Koszt: przy hantlach od około 4 serii okno się przewija. _Odrzucone:_ najpierw wybór serii, potem jeden licznik (jedno stuknięcie więcej, łatwiej poprawić nie tę serię).
- **Reszta to założenia agenta:**
  - Zmienia się dopiero po „Zapisz”, a „Anuluj” wraca bez zmian. Powód: zapisany wynik wpływa na cel i kartę stopnia.
  - Powtórzenia co 1 (1–99), sekundy co 5 (1–300), ciężar i guma osobno w każdej serii.
  - Dawny ciężar, którego nie da się złożyć (np. 5 kg), zostaje do wyboru w tej sesji.
  - Serii nie da się dodać ani usunąć, a „pominięte” nie reaguje na stuknięcie.
  - Poprawka nie cofa stopnia, na który użytkownik już się zgodził; zmienia tylko następny cel i pytanie.
- **Zapis danych bez zmian.**

## 2026-12-29 – Pomijanie ćwiczenia

- **„Pomiń tylko to ćwiczenie” w oknie „Zakończyć trening?”, pod X.** Wybór użytkownika. Powód: działa w każdej chwili i trudno stuknąć je przypadkiem, a Tryb treningu na 360×640 nie ma wolnej wysokości. Koszt: dwa stuknięcia. _Odrzucone:_ okno „Jak zrobić” (własne ćwiczenia go nie mają); przycisk obok „Pomiń przerwę” (nie działa w trakcie serii).
- **Zapis danych: przerwany trening pamięta pominięte ćwiczenia** w nieobowiązkowym polu `pominiete`. Wybór użytkownika. Powód: bez niego pominięte ćwiczenie wracałoby po zamknięciu aplikacji. Stare dane i kopie wczytują się bez zmian; sesje w Historii mają ten sam format. _Odrzucone:_ bez zmiany zapisu.
- **Założenia agenta:** zrobione serie pominiętego ćwiczenia zostają; trwająca przerwa odlicza się dalej, a w trakcie serii nowej przerwy nie ma; pominięcia nie da się cofnąć; przy ostatnim ćwiczeniu bez żadnej zrobionej serii przycisku nie ma, bo nie byłoby czego zapisać; gdy seria na czas skończy ćwiczenie pod otwartym oknem, przycisk nie pomija następnego.

## 2026-12-29 – Postęp także bez hantli

- **Porównanie tylko na obecnym stopniu**, np. „Pompki na kolanach, stopień 2 z 4: 8 → 11”. Wybór użytkownika. Powód: 8 pompek przy blacie to nie 8 na kolanach. Koszt: po awansie wynik zaczyna się od nowa. _Odrzucone:_ każdy stopień osobno (do 4 wierszy na ćwiczenie); od pierwszego do dziś (awans wygląda jak regres).
- **Ćwiczenia na czas w tej samej karcie „Powtórzenia i czas”, z „s”.** Wybór użytkownika. _Odrzucone:_ osobna karta „Czas”.
- **Założenia agenta:**
  - Liczy się najlepsza seria, tak jak przy ciężarze najcięższa.
  - Stopień jest z ostatniego treningu z tym ćwiczeniem, a wyniki na tym stopniu ze wszystkich treningów. Wyniki sprzed ścieżki pomijamy, gdy są nowsze ze stopniem.
  - Z gumą porównujemy tylko serie z tą samą gumą; hantle zostają w karcie „Ciężar hantla”.
  - Na początku widać 5 ostatnio robionych ćwiczeń, reszta po „Pokaż wszystkie (12)”. Powód: długa lista zepchnęłaby sesje w dół.
- **Zapis danych bez zmian.**

## 2026-12-29 – „Wyślij kopię”

- **Plik `.txt`, a nie `.json`:** próba w Brave na telefonie: `.json` daje „Permission denied”, także z typem tekstowym, choć `canShare` zwraca `true`; `.txt` otwiera menu. Treść ta sama co w „Zapisz kopię”, które dalej daje `.json`. „Wczytaj kopię” przyjmuje oba.
- **Historia:** „Wyślij kopię” nad „Zapisz kopię”.
- **Przypomnienie na Starcie: „Wyślij kopię” zamiast „Zapisz kopię”.** Powód: kopia od razu trafia poza telefon. „Zapisz kopię” wraca tam, gdy przeglądarka nie umie wysyłać plików. _Odrzucone:_ oba przyciski (wyższa karta); Start bez zmian.
- **Data „Ostatnia: …”** zmienia się dopiero po wybraniu, dokąd wysłać. Aplikacja nie wie, czy plik doszedł.
- **Założenia agenta:** po nieudanym wysłaniu przypomnienie pokazuje błąd i „Zapisz kopię”; rada „Prześlij plik poza telefon” w Historii zostaje też po wysłaniu, bo zapis nie pamięta, którą drogą powstała kopia.

## 2026-12-29 – Progresja po porównaniu z wytycznymi

Użytkownik przyjął wszystkie sześć punktów przeglądu. Tabela stopni, napisy i kolejność budowy: [plan](plany/progresja.md).

- **Wykroki w tył z hantlami: 12–20 kroków na każdym stopniu.** Zmienia 8–20 i 8–12. Powód: kroki liczą się na obie nogi, więc 8–12 dawało 4–6 na nogę.
- **Pierwszy trening na stopniu to „ile wyjdzie, z zapasem 2–3 powtórzeń”**, na czas do góry zakresu. Powód: kto trafiał dokładnie w cel, robił na 2 kg 14 treningów, a lekki ciężar działa głównie blisko granicy sił.
- **Ręce i barki dostają stopień między 2 × 2 a 2 × 6 kg**, bez kupowania talerzy. Powód: według szacunku agenta 6 kg × 8 jest o 25–65% trudniejsze niż 2 kg × 20.
- **Przysiad, martwy ciąg i most z hantlami: od 6 kg zakres 12–20.** Zmienia „z 6 i 10 kg 8–12”. Powód: pracuje głównie masa ciała, więc 6 kg × 8 było o 4–17% lżejsze niż 2 kg × 20.
- **Karta rozgrzewki mówi, kiedy przerwać trening.** Powód: ostrzeżenie było tylko przy bólu pleców.
- **„Plecy z gumą”: deska zamiast martwego ciągu z gumą.** Powód: w szablonie „4 treningi” brzuch był raz w tygodniu, a tył uda trzy razy.
- **Źródła:** przeczytane streszczenie [ACSM 2026](https://cdr.lib.unc.edu/concern/articles/ks65hv253) (2–3 serie, siła od 80% maksimum, wzrost mięśni od 10 serii tygodniowo; bez stałego wpływu ćwiczenia do upadku i czasu pod napięciem) i [WHO](https://www.who.int/europe/news-room/fact-sheets/item/physical-activity). Tylko z wyników wyszukiwania: [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/), [Lasevicius 2022](https://www.researchgate.net/publication/338232079_Muscle_Failure_Promotes_Greater_Muscle_Hypertrophy_in_Low-Load_but_Not_in_High-Load_Resistance_Training), [Robinson 2024](https://link.springer.com/article/10.1007/s40279-024-02069-2). Procenty trudności: wzór Epleya z przybliżoną masą kończyn dla osób 60–90 kg, ponad 10 powtórzeń mało dokładny.
- **Założenia agenta:** nazwy nowych wersji i dosłowne napisy z planu; zakres 12–20 na stopniach pośrednich; nowy stopień ma w zapisie numer 4, a na ekranie miejsce drugie, żeby stare zapisy znaczyły to samo.
- **Założenia przy budowie:**
  - „Pierwszy raz na stopniu” obejmuje też stopień 1 i nową osobę. Powód: tam lekki ciężar najdłużej trzymał cel za nisko.
  - Po długiej przerwie liczą się wyniki po niej, a gdy jeszcze ich nie ma, dawne: sama przerwa to nie nowy stopień.
  - Wyniki zrobione według dawnego, niższego celu (8–11 z 6 kg) nie pytają o powrót na łatwiejszy stopień.
  - Martwy ciąg z gumą stoi na końcu gotowych ćwiczeń.

## 2026-12-29 – Ludziki zgodne z opisami

Przegląd wszystkich 51 rysunków klatka po klatce: 22 pokazywały co innego niż opis ćwiczenia, np. martwy ciąg wyglądał jak przysiad. Użytkownik przyjął poprawki rysunków i testy.

- **Rysunek nie może przeczyć opisowi**, a najważniejsze miejsca pilnują testy w `src/ludziki.test.ts` (ciało w linii, stojąca stopa, łokieć na podłodze).
- **Wersje płytkie i wolne dalej mają rysunek i tempo zwykłej.** _Odrzucone:_ płytszy ruch, ściana przy płytkich wykrokach i wolniejsze tempo.
- **Założenia agenta:**
  - plecy ludzika mogą się zginać w jednym miejscu, na razie tylko w brzuszkach (dół pleców leży);
  - most na jednej nodze ma dłuższy ruch: biodra w górę, wyprost nogi, odstawienie, biodra w dół;
  - „Unoszenie prostych nóg” ma własny rysunek, bo zwykłe ma teraz nogi lekko ugięte.
- **„Nad głowę oburącz” jest widoczne z boku, z głową lekko cofniętą** (dopisane później tego samego dnia, przyjęte przez użytkownika). Powód: od przodu proste ręce przechodziłyby przez głowę, więc łokcie były mocno zgięte, a opis mówi „prawie proste”. _Odrzucone:_ głowa dokładnie nad barkami, bo hantel i ręce na nią nachodzą.
- **Założenia agenta przy drobniejszych rysunkach** (wykrok w bok, wiosłowanie gumą, krzesełka, wyciskanie nad głowę, krążenia barków): przy ścianie głowa jest lekko wysunięta w przód, żeby jej nie dotykała; w krążeniach porusza się tylko góra tułowia.

## 2026-12-29 – Treningi porównane z popularnymi planami

Gotowe treningi porównane z sześcioma planami do domu. Użytkownik przyjął cztery zmiany, potwierdzone w streszczeniu.

- **Nowy trening „Całe ciało B”:** średni, hantle i guma, przerwa 75 s, po 3 serie: Przysiad bułgarski, Wyciskanie nad głowę, Most biodrowy z hantlem, Ściąganie gumy z góry, Deska bokiem. Powód: szablon „3 treningi” trzy razy powtarzał to samo, bez wyciskania nad głowę i bez pracy jednej nogi, a popularne plany mają 2–3 różne dni. Koszt: każde ćwiczenie wypada rzadziej, więc wolniej rośnie.
- **„Całe ciało z hantlami” nazywa się teraz „Całe ciało A”;** `id` bez zmian, a stare sesje w Historii mają starą nazwę.
- **Szablon „3 treningi” sam zmienia kolejność:** A–B–A albo B–A–B, na odwrót niż w planie poprzedniego tygodnia. _Odrzucone:_ dwa szablony do wyboru; zawsze A–B–A.
- **Przysiad bułgarski, 12–20 na obie nogi, zmiana nogi w połowie serii:** w wykroku bez krzesła → bez hantli → 2 × 6 kg → 2 × 6 kg, 3 s w dół. Powód: hantle mają najwyżej 6 kg, a jedna noga niesie większość ciężaru.
- **Deska bokiem, 30–60 s na obie strony, z sygnałem w połowie:** na kolanach → zwykła → noga w górę. Pierwszy raz od 30 s, bez „ile wyjdzie”, żeby strony miały po równo. _Odrzucone:_ każda seria na inną stronę (4 serie); sama wskazówka bez sygnału.
- **„Core 20”: Deska bokiem zamiast Unoszenia nóg.** Powód: brzuszki i unoszenie nóg pracują głównie nad przodem brzucha, a na boki nie było nic.
- **„Przysiady i wykroki”: Most biodrowy zamiast Przysiadu sumo.** Powód: cztery podobne ćwiczenia na uda i żadnego typowo na pośladki. Oba usunięte zostają na liście ćwiczeń i w Kreatorze.
- _Odrzucone:_ uginanie ramion z gumą, na razie (trening dłuższy o 6 min, a biceps pracuje przy wiosłowaniu i ściąganiu); podciąganie (wymaga drążka); skoki; wiosłowanie w „Całe ciało 15” (bez sprzętu zostaje stół albo drzwi).
- **Źródła:** przeczytane [Dumbbell Stopgap](https://thefitness.wiki/reddit-archive/dumbbell-stopgap/), [Recommended Routine](https://www.boostcamp.app/coaches/r-bodyweightfitness/r-bodyweight-recommended-routine), [Bony to Beastly](https://bonytobeastly.com/3-day-full-body-dumbbell-workout/). Tylko z wyników wyszukiwania: [Muscle & Strength](https://www.muscleandstrength.com/workouts/3-day-full-body-dumbbell-workout), [Nerd Fitness](https://www.nerdfitness.com/blog/circuit-training-build-some-muscles-burn-some-fat/), [7 minut](https://www.ovid.com/jnls/acsm-healthfitness/fulltext/10.1249/fit.0b013e31828cb1e8~high-intensity-circuit-training-using-body-weight-maximum). Technika z biblioteki ACE: [przysiad bułgarski](https://www.acefitness.org/resources/everyone/exercise-library/366/bulgarian-split-squat/), [deska bokiem na kolanach](https://www.acefitness.org/resources/everyone/exercise-library/100/side-plank-modified/); pozostałe wersje z ogólnej techniki. Badania, które wprost potwierdza przewagę przysiadu bułgarskiego przy lekkich hantlach, nie znaleziono.
- **Założenia agenta:** wersja z ciężarem nazywa się „Bułgarski z hantlami”, bo ma własny rysunek; stopień z zerem hantli nie pokazuje ciężaru; wcześniejsze „Zakończ serię” w desce bokiem zapisuje czas bez pilnowania, czy druga strona się zmieściła; podpis szablonu „3 treningi” brzmi „Całe ciało: pon A · śr B · pt A”, a po zmianie nazwy któregoś z tych treningów podaje pełne nazwy; o kolejności decyduje plan poprzedniego tygodnia, nie zrobione sesje, a gdy nie ma w nim A ani B, wstawia się A–B–A.

## 2026-12-29 – Rozgrzewka bez karty, ikonki i skoki na górnym pasku

- **Bez karty z listą:** „Start treningu” otwiera od razu pierwszy ruch, zatrzymany na 3:00, a rusza po ▶. Powód: spis przed rozgrzewką nie jest potrzebny. Zmienia „Najpierw karta z listą” z decyzji „Rozgrzewka”. Dopóki rozgrzewka nie ruszy, X i „wstecz” wychodzą bez pytania.
- **Ikonki jak w odtwarzaczu muzyki, nad podpisami, po bokach środkowego przycisku:** po lewej ■ „Pomiń rozgrzewkę”, po prawej ▶| „Pomiń ruch”. Ten sam ▶| mają „Pomiń przerwę”, „Pomiń odliczanie” i „Zakończ serię”. Zmienia „Bez przycisków ⏮ i ⏭” z kroku 3 i sam napis pod pauzą z kroku 2.
- **Kreski na górze przenoszą między ćwiczeniami, a w rozgrzewce między ruchami.** Niedokończona seria się nie zapisuje, zrobione zostają, a trwająca przerwa biegnie dalej. Po skoku idą następne ćwiczenia, a ominięte wracają na końcu. Kreska zrobionego ćwiczenia nic nie robi. Pełny kolor mają tylko zrobione.
- **Po zamknięciu aplikacji** trening wraca do pierwszego niedokończonego ćwiczenia, nie do wybranego na pasku. Powód: format zapisu bez zmian.
- **Ostrzeżenie „Przerwij przy bólu w klatce, zawrotach albo duszności.”** jest na ekranie rozgrzewki; zdanie o zestawie NHS zniknęło z aplikacji.
- **Założenia agenta:** „Pomiń ruch” i skok w zatrzymanej rozgrzewce zostawiają ją zatrzymaną; stuknięcie w kreskę ćwiczenia pominiętego przez „Pomiń tylko to ćwiczenie” przywraca je do treningu; ikony z zestawu Tango (domena publiczna).

## 2026-12-29 – Drobne założenia sprawdzone z użytkownikiem

Użytkownik przyjął wszystkie rekomendacje („wszystko ok”).

- **Przed pierwszym razem w danym treningu** Szczegóły mówią „Pierwszy raz: zrób, ile wyjdzie…”, bez „Nowy stopień” i bez napisu o 3 tygodniach przerwy. Powód: stopień nic jeszcze nie znaczy, a cele nie miały z czego spaść. Dalej, przy ćwiczeniu na nowym stopniu, zostaje „Nowy stopień: …”.
- **Rada przy kopii w Historii** pasuje do wysłania i do zapisania: „Trzymaj kopię poza telefonem, np. na komputerze. Zapisana tylko w telefonie zginie razem z nim.” Powód: po „Wyślij kopię” dalej kazała przesłać plik. _Odrzucone:_ zapamiętywanie, którego przycisku użyto (zmiana formatu zapisu).
- **„Ciężar hantla” pomija wyniki sprzed stopni**, gdy ostatni wynik ćwiczenia ma stopień. Powód: dawne 5 kg i start od 2 kg dawały „5 → 2 kg”, jakby siła spadła. Dawne treningi zostają w Historii, a powrót na łatwiejszy stopień dalej widać.
- **Wersja aplikacji z godziną**, np. „Wersja z 29 grudnia 2026, 22:41”. Powód: przy kilku wersjach jednego dnia nie było widać, czy telefon ma najnowszą.
- **Długa nazwa własnego treningu** zostaje w Trybie treningu ucięta wielokropkiem. Powód: gotowe się mieszczą, a pełną widać przed startem. _Odrzucone:_ mniejsze litery dla wszystkich nazw.
- **Przed wersją na Androida dwa treningi z openGym.** Powód: ma już część tego, po co byłaby ta wersja, np. przerwę w powiadomieniach, więc może nie być potrzebna.
- **Talerze po 1 kg** nie wracają jako pytanie: rozstrzygnięte wcześniej stopniami pośrednimi, bez kupowania.

## 2026-12-30 – Napis w pierścieniu odliczania

- **Napis pod liczbą maleje razem z pierścieniem:** 11 px na najniższym ekranie, 13 px od wysokości około 765 px. Powód: na 360×640 „przygotuj się” dotykało pierścienia; teraz ma prawie 7 px odstępu. _Odrzucone:_ krótszy napis (inne brzmienie bez potrzeby); większy pierścień (Tryb treningu nie ma tam wolnej wysokości). (założenie agenta)

## 2026-12-30 – Zapowiedzi głosem

Zmienia „Odłożone: zapowiedzi głosem”. Budowane bez próby na telefonie, na prośbę użytkownika.

- **Gotowe nagrania z Pipera, wbudowane w aplikację.** Powód: grają tak samo jak ksylofon, więc działają bez internetu i prawie wszystko da się sprawdzić bez telefonu. To przyjęty przez użytkownika wyjątek od „dźwięków nie generujesz”, tylko dla zapowiedzi. _Odrzucone:_ głos z telefonu (niesprawdzony po polsku bez internetu i przy zgaszonym ekranie); własne nagrania użytkownika (ok. 110 nazw do przeczytania).
- **Piper 1.9.3** (GPL-3.0, Open Home Foundation, Szwajcaria, wydanie z 2026-12-28). Działa tylko na komputerze, w osobnym kontenerze bez sieci; do aplikacji trafiają same nagrania.
- **Głos „mc_speech”** (nagrania do nauki na CC0). Wybór użytkownika po odsłuchu trzech próbek na jednej stronie; wcześniej barwa mu nie leżała. _Odrzucone po odsłuchu:_ „darkman”, „gosia”, MikołAI, Folx „design” (autor Folx nie podaje, na czyich nagraniach uczył model). _Odrzucone bez odsłuchu (agent):_ głosy WitoldG (uczone na bazie zbioru Lessac o niepotwierdzonych warunkach); „slyszeglosy” (tylko użytek niekomercyjny); Pocket TTS po polsku (kopiuje głos prawdziwego lektora, a autorzy proszą o zgodę takiej osoby); ZONOS3-Mini (bez polskiego głosu, 1,8 GB).
- **Nagrania numerów serii od pierwszej do dziesiątej** (założenie agenta). Powód: tyle pozwala ustawić Kreator; plan mówił o czterech.
- **Własne ćwiczenie bez nagranej nazwy ma w zapowiedzi sam numer serii** (założenie agenta). Powód: nazw wpisanych przez użytkownika nie da się nagrać z góry.
- **Liczebniki odmienione:** „Deska, seria druga”. _Odrzucone:_ „seria 2”, bo głos czytał „seria dwa”.
- **Kiedy mówi:** „Deska, seria pierwsza” na starcie treningu i „Deska, seria druga”, gdy przerwa sama dobiegnie końca, po ksylofonie. W rozgrzewce nazwa każdego ruchu. _Odrzucone:_ zapowiedź także na początku przerwy; tylko przy zmianie ćwiczenia; przed każdą serią, także po stuknięciu.
- **Kiedy milczy:** po stuknięciu („Pomiń”, skok na pasku), po powrocie do przerwanego treningu i w połowie serii na dwie strony.
- **Ten sam głośnik wycisza ksylofon i głos**, a wyciszenie urywa trwającą zapowiedź. Powód: bez nowego przycisku i bez zmiany zapisu danych. _Odrzucone:_ osobny wyłącznik głosu.

## 2026-12-30 – Dźwięk przy zgaszonym ekranie

Przyczyny zmierzone na telefonie: Brave zamraża ukrytą kartę po 60 s, a Android 17 wycisza przeglądarkę, która nie ma odtwarzacza w powiadomieniach.

- **Cichy odtwarzacz i cichy ton, bez ustawień** (wybór użytkownika). Odtwarzacz rusza raz, po ▶ w rozgrzewce albo na początku treningu, i zatrzymuje wtedy muzykę z innej karty. Włączona z powrotem gra już cały trening, a ścisza się tylko na ksylofon i głos; muzyka włączona po starcie treningu nie staje wcale. Powód: strona nie może sprawdzić, czy gra muzyka, a tylko odtwarzacz przepuszcza dźwięk bez niej. _Odrzucone:_ przełącznik „Ćwiczę z muzyką” (trzeba o nim pamiętać, a zapomniany daje ciszę); czarny ekran zamiast zgaszonego (bateria, dotknięcia w kieszeni).
- **Zatrzymany odtwarzacz znika od razu.** Powód: gdy zostawał, muzyka traciła powiadomienie i Android wyciszał ją po zgaszeniu ekranu.
- **Przy wyłączonym dźwięku nic nie rusza**, a ponowne włączenie dźwięku w treningu zatrzyma muzykę jeszcze raz (założenie agenta).
- **Znane ograniczenie:** gdy muzyka skończy się w trakcie treningu albo odtwarzacz zatrzyma rozmowa, długa przerwa przy zgaszonym ekranie kończy się w ciszy. Pomaga wyłączenie i włączenie dźwięku.

## 2026-12-30 – Uwagi po pierwszych wrażeniach

Zmiany, o które poprosił użytkownik; kroki są w [planie](plany/pierwsze-wrazenia.md). Zbudowane są kroki 1 (przerwa i rozgrzewka), 2 (zegar w ćwiczeniach na powtórzenia), 3 (pominięte ćwiczenia), 4 (objaśnienia na całym ekranie), 5a i 5b (podświetlanie we wszystkich objaśnieniach) oraz 5c (objaśnienia rozgrzewki), reszta jeszcze nie.

- **Stuknięcie w zegar to pauza wszędzie (przerwa, serie, rozgrzewka), a środkowy przycisk zawsze idzie dalej**, w przerwie jako „Pomiń przerwę”. Powód: jedna zasada na każdym ekranie. _Odrzucone:_ tylko w przerwie. Zmienia „Przerwa” z „Krok 2: pierwszy trening” (środkowy przycisk zatrzymywał).
- **Mryga zatrzymany zegar, a nie kreska następnej serii.** Zmienia „Kreska nadchodzącej serii pulsuje”.
- **Rozgrzewka rusza od razu.** Zmienia start po ▶ z „Rozgrzewka bez karty”.
- **Pominięte ćwiczenia nie wracają same na końcu:** aplikacja pokazuje, co zostało, i pyta. Pasek pokazuje też częściowo zrobione. Zmienia „ominięte wracają na końcu”.
- **Ćwiczenia na powtórzenia mają zegar z szacowanym czasem**, a „Zrobione” zostaje. Po dojściu do zera zegar czeka na „Zrobione”. Powód: aplikacja nie wie, ile powtórzeń wyszło. _Odrzucone:_ seria kończy się sama z liczbą z planu.
- **Zegar serii na powtórzenia to kółko wokół liczby**, takie jak w przerwie, a −/+ stoją po bokach. Powód: ten sam zegar i to samo stuknięcie na każdym ekranie, choć liczba maleje o połowę. _Odrzucone:_ pasek czasu pod dużą liczbą; duży zegar obok powtórzeń.

  ```
  Seria 1 z 3 · ostatnio 10
        .───────.
      /    10     \
  (−) | z 10 powt. | (+)
      \  ⏸ 0:24   /
        '───────'
          ( ✓ )
         Zrobione
  ```

- **Objaśnienia na całym ekranie zamiast w oknie, wszędzie:** w treningu, rozgrzewce, Bibliotece i Szczegółach; w treningu i rozgrzewce zegar wtedy stoi. _Odrzucone:_ okno zostaje w Bibliotece i Szczegółach. Zmienia „odliczanie idzie pod oknem dalej” z „Komentarze do ćwiczeń”.
- **Objaśnienia to jedna strona:** ludzik stoi, a wszystkie części przewijają się pod nim. „Co pracuje” z mapą mięśni dojdzie z krokiem C mapy ciała. Powód: jeden gest i nic schowanego. _Odrzucone:_ zakładki „Technika”, „Mięśnie”, „Wersje”; jeden krok naraz dużym drukiem.

  ```
  (✕)   Płytkie wykroki
  ┌──────────────────────────┐
  │          ludzik          │  ← stoi
  └──────────────────────────┘
   Jak zrobić                   ← przewija się
   1. Stań bokiem do ściany…
   2. Opuść biodra pionowo…
   3. Odepchnij się nogą…
   Co pracuje
   [mapa] Główne: uda przód
          Pomocnicze: łydki
   Najczęstszy błąd
   Tułów leci w przód…
   Łatwiej · Trudniej
   Twoja ścieżka
  (         Zamknij          )
  ```

- **Przejście do objaśnień: „tekst od dołu”.** Trening gaśnie, nazwa jedzie na górę, a tekst lekko podjeżdża za nią; pociągnięcie nazwy w dół prowadzi ten sam ruch pod palcem. Powód: widać, skąd objaśnienia się wzięły, a ruch jest krótki. _Odrzucone po prototypie:_ tekst pojawia się w miejscu; zasłona od dolnej krawędzi.
- **Miejsca na ludziku podświetla każdy z trzech kroków „Jak zrobić” osobno.** Powód: jeden mówi o stopach, a inny o biodrach. _Odrzucone:_ cała grupa naraz.
- **Podświetlenie to poświata za ciałem:** gruba kolorowa plama pod białym ludzikiem. Powód: widać ją na małym ekranie i nie zasłania ruchu. Koszt: bliskie plamy zlewają się w jedną. _Odrzucone po szkicu:_ zabarwiona część ciała (na małym telefonie cienka kreska); kółka na miejscach (tłok, a udo ma znak tylko w środku).
- **Założenia agenta z kroku 5a:** po otwarciu nic nie świeci, a drugie stuknięcie gasi; świecąca część ma tło kafelka; kroki świecą kolorem akcentu, błąd malinową czerwienią `#ff2e57`; mysz ma pierwszeństwo przed stuknięciem, dopóki stoi nad częścią; pośladki pokazuje punkt bioder, bo ludzik ma jedną linię tułowia. Miejsca do każdego kroku wybrał agent z treści objaśnień.
- **Krok świeci tylko tym, na co trzeba uważać**, a nie wszystkim, co wymienia tekst. Powód: uwaga użytkownika do „Martwego robaka, same nogi”, gdzie krok 1 świecił prawie całym ciałem. _Zasady agenta:_ jedno miejsce, dwa tylko wtedy, gdy obu trzeba pilnować naraz, i najwyżej jedna cała kończyna albo tułów; pilnuje tego test. Gdy ręka i noga ruszają się razem, świecą dłoń i stopa.
- **Rozgrzewka też ma podświetlane miejsca.** Powód: wszystkie objaśnienia działają tak samo. _Odrzucone:_ zwykły tekst w rozgrzewce.
- **Własne ćwiczenie pokazuje tylko wskazówkę użytkownika**, bez podświetlania. Powód: zamiast ludzika ma literę, a zapis danych zostaje bez zmian. _Odrzucone:_ dodatkowe pola w formularzu.
- **Założenia agenta z kroku 1:** znak ⏸ (po zatrzymaniu ▶) stoi w zegarze pod podpisem, bez przesuwania czasu; prawy boczny przycisk zniknął, a „Pomiń rozgrzewkę” stoi w jednej linii z „Pomiń ruch”; przy ograniczeniu ruchu zatrzymany zegar jest tylko przygaszony.
- **Założenia agenta z kroku 2:** czas liczy się z planu, więc −/+ go nie zmienia; w pauzie mryga kółko i czas, a liczba świeci dalej; na 0:00 znika znak ⏸, bo nie ma czego zatrzymać. Zwykłe powtórzenie to 3 s, wersje „3 s w dół”, „2 s na dole”, „2 s na górze” i „3 s zatrzymania” 5 s, „4 s w dół” 6 s, „5 s zatrzymania” 7 s; z tych samych liczb są minuty treningu.
- **Założenia agenta z kroku 4:** „Twoja ścieżka” stoi na końcu, po „Trudniej”, a nie jak w oknie nad „Jak zrobić”; nazwa ma najwyżej dwa wiersze, dłuższa kończy się wielokropkiem; zegar rusza, gdy objaśnienia już znikną; blokada drugiego stuknięcia działa po X i „Zamknij”, a nie po Escape, „wstecz” i pociągnięciu; krótkie, szybkie szarpnięcie nazwy w dół też zamyka.
- **Objaśnienia rozgrzewki (krok 5c, założenia agenta):** ruch, ustawienie i liczba powtórzeń są z [NHS](https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/), własnymi słowami. Najczęstsze błędy, oddech, „Łatwiej” i „Trudniej” to wiedza agenta, bo NHS ich nie podaje. „Trudniej” zostaje łagodne i nie wychodzi poza 10 cm przy ugięciach.
- **Pole dotyku kresek na górnym pasku kończy się przy karcie z ludzikiem**, więc ma 24 px zamiast 44 px. Powód: stuknięcie w głowę ludzika mogło przeskoczyć do innego ćwiczenia i gubiło niedokończoną serię. Koszt: w kreski trudniej trafić. _Odrzucone:_ zostawić 44 px.
- **Ekran „Zostało do zrobienia” to lista tylko z tym, co zostało**, wyglądem jak w Szczegółach. Powód: zrobione widać na górnym pasku. _Odrzucone:_ cały trening ze zrobionymi przygaszonymi; jedno ćwiczenie naraz.

  ```
  ━━━━ ━━── ▭▭▭▭ ━━━━ ━━━━
  Zostało do zrobienia
  │ Wykroki w tył     2×10 › │
  │ 1 z 3 serii              │
  │ Deska           3×30 s › │
  │ pominięte                │
  (      Zrób wszystkie      )
  (      Pomiń i zakończ     )
  ```

- **Założenia agenta z kroku 3:** po ćwiczeniu wybranym z listy ekran wraca, a „Zrób wszystkie” idzie do końca bez pytania; ćwiczenie z listy rusza od razu, bez przerwy; przy jednym ćwiczeniu przycisk to „Zrób teraz”; po pierwszym wejściu na ten ekran każde niezaczęte ćwiczenie ma na pasku ramkę „pominięte”; ćwiczenie pominięte ręcznie da się przywrócić stuknięciem w kreskę.

## 2026-12-30 – Mapa ciała

Jeszcze niezbudowana; kroki są w [planie](plany/mapa-ciala.md). Wzorem były dwa zdjęcia użytkownika.

- **Mapa zastępuje „Partię” w filtrach ćwiczeń i jest zwijana.** Powód: dokładniejszy filtr, a lista zostaje blisko góry ekranu. _Odrzucone:_ mapa zawsze widoczna (pół ekranu); mapa obok partii (dwa filtry o tym samym). Zmienia filtr „Partia” ćwiczeń z „Krok 5: Biblioteka”; treningi go zachowują.
- **Około 12 grup mięśni** (w planie 13). _Odrzucone:_ ponad 20 (małe pola, puste listy); 6 dużych.
- **Filtr pokazuje też ćwiczenia, w których mięsień pomaga**, niżej i z dopiskiem „pomocniczo”. _Odrzucone:_ tylko główne.
- **Mapa także w objaśnieniach ćwiczenia, Szczegółach treningu i Historii.**
- **Historia: „Serie na mięśnie”, 7 dni albo średnia z 4 tygodni.** Powód: 7 dni wstecz działa też w poniedziałek rano. _Odrzucone:_ samo 7 dni; osobny ekran jak na zdjęciu.
- **Własne ćwiczenie dostaje nieobowiązkowe mięśnie**, czyli jedno nowe pole w zapisie; stare dane i kopie wczytują się bez zmian. _Odrzucone:_ sama partia.
- **Rysunek: ecorche 1.0.0** (Luca Wahlen, Niemcy, MIT także na rysunek, wydanie z 2026-12-24). Powód: styl z pierwszego zdjęcia i osobno wszystkie potrzebne mięśnie. Ryzyko znane użytkownikowi: projekt jest nowy i nie podaje pochodzenia rysunku. _Odrzucone:_ react-body-highlighter (rysunek z drugiego zdjęcia, które pokazuje aplikację Kalimory; MIT, mniej osobnych pól na plecach); Humanome muscle-map (rysunek CC BY-SA 4.0, obowiązkowy podpis). _Odrzucone przez agenta:_ Open-Muscle-Map (rysunek z AI); react-native-body-highlighter (pytania o prawa do rysunku bez odpowiedzi). Na domenie publicznej nic nie znaleziono.
