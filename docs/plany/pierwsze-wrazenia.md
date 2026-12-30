# Plan: poprawki po pierwszych wrażeniach

Uwagi użytkownika z 2026-12-30, uporządkowane przez agenta. „(założenie)” to propozycja agenta, której użytkownik nie potwierdził. Pytania rozstrzygnięte tego samego dnia, powody i odrzucone opcje są w [decyzjach](../decyzje.md), „Uwagi po pierwszych wrażeniach”. Napisy na ekranie też są propozycją: każdy krok zaczyna się od krótkiego planu z ich dosłownym brzmieniem.

## Kroki

Każdy krok: testy, podgląd 360×640, commit.

### 1. Przerwa i rozgrzewka (Opus, niski)

(zrobione 2026-12-30; dźwięk na telefonie przy starcie od razu jeszcze bez próby)

- Stuknięcie w zegar zatrzymuje i wznawia wszędzie, gdzie jest zegar: w przerwie, „Przygotuj się”, serii na czas i rozgrzewce. Środkowy duży przycisk zawsze idzie dalej: „Pomiń przerwę”, „Pomiń odliczanie”, „Zakończ serię”, „Pomiń ruch”. Prawy boczny przycisk znika (założenie).
- Zatrzymany zegar lekko mryga. Kreska następnej serii już nie mryga, świeci stałym, przygaszonym kolorem.
- Przy ograniczeniu ruchu w telefonie zatrzymany zegar jest tylko przygaszony. (założenie)
- Zegar jest przyciskiem także dla czytnika ekranu („Zatrzymaj przerwę”, „Wznów przerwę”) i ma znak, że da się go stuknąć, np. małe ⏸ w kółku. (założenie)
- Rozgrzewka rusza od razu po „Start treningu”, bez ▶. Głos zapowiada wtedy pierwszy ruch, a X i „wstecz” zawsze pytają „Przerwać rozgrzewkę?”. (drugie zdanie: założenie)

### 2. Zegar w ćwiczeniach na powtórzenia (najpierw `/szkic`; Opus, niski)

(zrobione 2026-12-30, kółko wokół liczby; na telefonie jeszcze bez próby)

- Seria na powtórzenia ma zegar z szacowanym czasem, który rusza sam i da się zatrzymać. „Zrobione” zostaje na środku i działa w każdej chwili.
- Po dojściu do zera zegar stoi na 0:00 i czeka na „Zrobione”, bez dźwięku.
- Szacunek: 3 s na powtórzenie, jak w minutach treningu, a w wersjach „3 s w dół” około 5 s. Jedna funkcja dla zegara i minut na Szczegółach. (założenie)
- Do szkicu: gdzie zmieścić zegar obok dużej liczby i −/+. Rekomendacja: kółko wokół liczby powtórzeń, a czas mały pod nią.

### 3. Pominięte i częściowo zrobione (najpierw `/szkic` paska i ekranu; Opus, niski)

(zrobione 2026-12-30, lista tylko z tym, co zostało; na telefonie jeszcze bez próby)

- Po skoku na górnym pasku niedokończone ćwiczenia sprzed wybranego są oznaczone: „pominięte” (zero serii) albo „częściowo” (choć jedna).
- Pasek odróżnia: zrobione, częściowo zrobione, pominięte, trwające, jeszcze przed nami. Częściowe: kreska wypełniona w takiej części, ile serii zrobiono. (drugie zdanie: założenie)
- Po ostatnim ćwiczeniu pominięte nie wracają już same. Pokazuje się ekran „Zostało do zrobienia” z listą, np. „Wykroki w tył · 1 z 3 serii”, „Deska · pominięte”:
  - stuknięcie ćwiczenia zaczyna je teraz,
  - „Zrób wszystkie” robi je po kolei,
  - „Pomiń i zakończ” prowadzi do Podsumowania.
- Trening da się zakończyć także wcześniej, przez X, jak dziś.
- Kafelek „Następne” przy ostatnim ćwiczeniu zapowiada ten ekran, np. „Potem: pominięte ćwiczenia”. (założenie)
- Ćwiczenie pominięte przez „Pomiń tylko to ćwiczenie” ma na pasku ten sam znak, ale ekran o nie nie pyta, bo decyzja już padła. (założenie)
- Zapis danych bez zmian: stan wynika ze zrobionych serii i pola `pominiete`. Po zamknięciu aplikacji trening dalej wraca do pierwszego niedokończonego ćwiczenia. (założenie)

### 4. Objaśnienia zamiast okna (najpierw `/szkic`, potem `/prototyp` ruchu; Opus, niski)

(zrobione 2026-12-30; na telefonie jeszcze bez próby; otwarta sprawa pola dotyku nad ludzikiem jest niżej)

- Nowy widok działa wszędzie: w treningu, rozgrzewce, Bibliotece i Szczegółach. Okno `OknoCwiczenia` znika.
- W treningu i rozgrzewce otwiera go stuknięcie w ludzika. Wskazówka ze strzałką pod nazwą otwiera to samo. (drugie zdanie: założenie)
- Nazwa ćwiczenia płynnie przechodzi na górę, w miejsce „Ćwiczenie 2 z 5” i nazwy treningu. Ludzik zostaje, a wszystko pod nim zastępują objaśnienia.
- W Bibliotece i Szczegółach otwiera go stuknięcie ćwiczenia na liście, jak dziś; nie ma tam zegara ani nazwy treningu do zastąpienia. Z okna w Bibliotece trzeba przenieść to, co jest tam pod objaśnieniami. (założenie; wygląd do szkicu)
- Wyjście: X w tym samym rogu co w treningu, „Zamknij” na dole, „wstecz” w telefonie, pociągnięcie nazwy w dół.
- Wejście zatrzymuje zegar, wyjście go wznawia. Zegar zatrzymany wcześniej ręcznie zostaje zatrzymany. (drugie zdanie: założenie)
- X w objaśnieniach zamyka tylko je, a szybkie drugie stuknięcie nie może otworzyć „Zakończyć trening?”. (założenie)

**Wybrane 2026-12-30** (szkic i prototyp, powody w decyzjach): jedna strona przewijana pod stojącym ludzikiem, przejście „tekst od dołu”. Wszystko niżej to założenia agenta.

Na ekranie, od góry:

- X (dla czytnika „Zamknij objaśnienia”), nazwa ćwiczenia na środku, pod nią mała kreska jako znak, że da się pociągnąć. Stoi tam, gdzie w treningu pasek ćwiczeń, więc ludzik nie drgnie.
- Ludzik w tym samym miejscu i rozmiarze co w treningu, w tej samej chwili ruchu.
- Przewijane: wskazówka, „Jak zrobić”, „Najczęstszy błąd”, „Łatwiej”, „Trudniej”, „Twoja ścieżka”, a w Bibliotece jeszcze „W treningu”/„W treningach” oraz „Własne ćwiczenie” z „Zmień” i „Usuń”. Napisy bez zmian. „Co pracuje” wejdzie po „Jak zrobić” dopiero z krokiem C mapy.
- „Zamknij” zawsze na dole.
- Na listach nazwa i miniatura z wiersza jadą na swoje miejsca, jak w prototypie.
- W treningu własne ćwiczenie dalej się nie otwiera: jego wskazówkę widać w całości. Rozgrzewka otwiera się zawsze, a do kroku 5c ma tylko ludzika i wskazówkę.

Kroki budowy (testy najpierw, jeden podagent po kolei; Opus, niski), potem podgląd 360×640, `/code-review low` i commit (ja):

1. **Zegar.** W `przebieg.ts` osobne „zatrzymaj” i „rusz”, działające dla treningu i rozgrzewki. `przelaczPauze` się nie nadaje, bo przez pierwsze 0,6 s fazy nic nie robi, a po czasie przechodzi dalej. Zatrzymanie po czasie zostawia 0 ms i dopiero „rusz” prowadzi dalej. Ekran pamięta, czy to on zatrzymał zegar: ręcznie zatrzymany zostaje zatrzymany.
2. **Ekran.** `Objasnienia.svelte` zamiast `OknoCwiczenia.svelte`: `<dialog>` na cały ekran z `showModal()`, bo daje fokus, Escape i blokadę tła. `Scena` dostaje wskazówkę i otwieranie, więc trening i rozgrzewka mają ten sam kod.
3. **„Wstecz”.** Przy otwarciu `history.pushState` z tym samym adresem, przy `popstate` zamknięcie. Adres się nie zmienia, więc `zmianaAdresu()` nie potrzebuje wyjątku. Wpis zdejmuje jedna funkcja, dokładnie raz, także gdy ekran znika przez „Zmień” albo „Usuń”. Brave na Androidzie może sam zamknąć `<dialog>` bez ruszania historii: zdarzenie `close` też zdejmuje wpis. Odnośniki „W treningach” idą przez `location.replace`, żeby „wstecz” ze Szczegółów wracało do Biblioteki za pierwszym razem.
4. **Drugie stuknięcie.** Po X i „Zamknij” aplikacja pomija stuknięcia przez 0,6 s (nasłuch `click` na dokumencie w fazie przechwytywania, czas z `Date.now()`, bo ten udają testy). Pod „Zamknij” leży „Start treningu” w Szczegółach i pasek zakładek w Bibliotece, a pod X „Zakończ trening”.
5. **Ruch.** Web Animations API jak w `_prototyp/objasnienia/index.html` (280 ms): te same animacje grają do przodu, do tyłu i pod palcem, więc zamknięcie w trakcie otwierania zawraca bez skoku. Tło gaśnie do 40% drogi, tekst rusza od 30%. Puszczenie palca zamyka po 35% drogi albo przy szybkim ruchu w dół. Przy ograniczeniu ruchu zmiana jest natychmiastowa. Decyzja „zamknąć czy wrócić” to osobna funkcja z testem.

Do sprawdzenia testami klikania: zegar stoi i rusza z tym samym czasem (przerwa, seria na czas, rozgrzewka, także tuż po zmianie fazy i na 0:00); ręczna pauza zostaje; „wstecz” zamyka tylko objaśnienia, a drugie pyta „Zakończyć trening?”; szybkie drugie stuknięcie X i „Zamknij” nic nie robi, a po sekundzie działa; Biblioteka i Szczegóły zostają pod spodem; własne ćwiczenie ma samą wskazówkę.

**Do decyzji:** na ekranie 360×640 pole dotyku kresek przykrywa górne 20 z 91 px karty z ludzikiem. Stuknięcie w głowę ludzika może więc przeskoczyć do innego ćwiczenia, a niedokończona seria przepada. Rekomendacja: pole dotyku kresek kończy się przy karcie, więc ma 24 px zamiast 44 px. Druga opcja: zostaje, jak jest.

### 5. Podświetlanie na ludziku i brakujące objaśnienia

- Stuknięcie albo najechanie myszą na część objaśnień pokazuje na ludziku miejsca, o których mowa. Każdy z trzech kroków „Jak zrobić” ma własne miejsca. „Najczęstszy błąd” pulsuje na czerwono.
- Własne ćwiczenie pokazuje tylko wskazówkę użytkownika, bez podświetlania, bo zamiast ludzika ma literę.
- „Łatwiej” i „Trudniej” niczego nie podświetlają. Przy ograniczeniu ruchu miejsca świecą stale. (założenie)
- **5a. Mechanizm na jednym treningu, „Całe ciało 15”** (Opus, niski). Potem użytkownik ogląda.
- **5b. Miejsca dla wszystkich 77 objaśnień** (Opus, niski) i test, że żadnego nie brakuje.
- **5c. Objaśnienia 5 ruchów rozgrzewki** (Opus, średni; zrobione 2026-12-30). Gotowe ćwiczenia i ich wersje też je mają; ćwiczenia własne zostają przy wskazówce.

### 6. Przegląd i telefon (ja)

`/code-review low`, praca bez internetu w `podglad-gotowej`, potem `/na-telefonie`: stuknięcie w zegar, pociągnięcie w dół, płynność przejścia i mryganie.

**Podagenci:** kroki 1–4 po kolei, bo zmieniają te same pliki. 5c może iść równolegle z krokiem 2 albo 3, 5b dopiero po 5a.

## Dla agenta, który buduje

- `zmianaAdresu()` w `src/App.svelte` każdy adres inny niż `#trening` traktuje jak próbę wyjścia, więc objaśnienia nie mogą zmieniać adresu.
- Cichy odtwarzacz (`czuwa` w `App.svelte`) rusza teraz razem ze „Startem treningu” i głosem, a nie po ▶: sprawdź dźwięk na telefonie.
- Miejsca na ludziku podawaj nazwami części (kolana, biodra, dłonie), a położenie bierz ze `szkielet()`, żeby znak ruszał się razem z ciałem.
- Akcent aplikacji jest pomarańczowy (`#ff6b2c`), więc czerwień błędu musi się od niego wyraźnie różnić: nowa zmienna w `src/app.css`.
- Tryb treningu nie ma wolnej wysokości na ekranie 360×640.
