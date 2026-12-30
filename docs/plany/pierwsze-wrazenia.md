# Plan: poprawki po pierwszych wrażeniach

Uwagi użytkownika z 2026-12-30, uporządkowane przez agenta. „(założenie)” to propozycja agenta, której użytkownik nie potwierdził. Napisy na ekranie też są propozycją: każdy krok zaczyna się od krótkiego planu z ich dosłownym brzmieniem.

## Pytania do użytkownika

Budowa kroku czeka na odpowiedź tylko tam, gdzie jest podany jego numer.

1. **Czas serii na powtórzenia doszedł do zera (krok 2).** Rekomendacja: zegar staje na 0:00 i czeka na „Zrobione”, bez dźwięku, bo aplikacja nie wie, ile powtórzeń wyszło. Inaczej: seria kończy się sama z liczbą z planu.
2. **Stuknięcie w zegar jako pauza (krok 1).** Rekomendacja: wszędzie, gdzie jest zegar (przerwa, „Przygotuj się”, serie, rozgrzewka), a środkowy przycisk zawsze idzie dalej. Inaczej: tylko w przerwie.
3. **Podświetlanie miejsc na ludziku (krok 5).** Rekomendacja: każdy z trzech kroków „Jak zrobić” osobno, bo jeden mówi o stopach, a drugi o biodrach. Inaczej: cała grupa naraz.
4. **Nowy widok objaśnień (krok 4).** Rekomendacja: w treningu i rozgrzewce; w Bibliotece i Szczegółach zostaje okno, ale z tym samym podświetlaniem. Inaczej: nowy widok wszędzie.
5. **Własne ćwiczenia (krok 5).** Rekomendacja: tylko wskazówka wpisana przez użytkownika, bez podświetlania, bo zamiast ludzika mają literę. Inaczej: dodatkowe pola w formularzu, czyli zmiana zapisu danych.

## Kroki

Każdy krok: testy, podgląd 360×640, commit.

### 1. Przerwa i rozgrzewka (Opus, niski)

- Stuknięcie w zegar zatrzymuje i wznawia. Środkowy duży przycisk to „Pomiń przerwę”. Prawy boczny przycisk znika (założenie).
- Zatrzymany zegar lekko mryga. Kreska następnej serii już nie mryga, świeci stałym, przygaszonym kolorem.
- Przy ograniczeniu ruchu w telefonie zatrzymany zegar jest tylko przygaszony. (założenie)
- Zegar jest przyciskiem także dla czytnika ekranu („Zatrzymaj przerwę”, „Wznów przerwę”) i ma znak, że da się go stuknąć, np. małe ⏸ w kółku. (założenie)
- Rozgrzewka rusza od razu po „Start treningu”, bez ▶. Głos zapowiada wtedy pierwszy ruch, a X i „wstecz” zawsze pytają „Przerwać rozgrzewkę?”. (drugie zdanie: założenie)

### 2. Zegar w ćwiczeniach na powtórzenia (najpierw `/szkic`; Opus, niski)

- Seria na powtórzenia ma zegar z szacowanym czasem, który rusza sam i da się zatrzymać. „Zrobione” zostaje na środku i działa w każdej chwili.
- Szacunek: 3 s na powtórzenie, jak w minutach treningu, a w wersjach „3 s w dół” około 5 s. Jedna funkcja dla zegara i minut na Szczegółach. (założenie)
- Do szkicu: gdzie zmieścić zegar obok dużej liczby i −/+. Rekomendacja: kółko wokół liczby powtórzeń, a czas mały pod nią.

### 3. Pominięte i częściowo zrobione (najpierw `/szkic` paska i ekranu; Opus, niski)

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

- Stuknięcie w ludzika. Wskazówka ze strzałką pod nazwą otwiera to samo. (drugie zdanie: założenie)
- Nazwa ćwiczenia płynnie przechodzi na górę, w miejsce „Ćwiczenie 2 z 5” i nazwy treningu. Ludzik zostaje, a wszystko pod nim zastępują objaśnienia.
- Wyjście: X w tym samym rogu co w treningu, „Zamknij” na dole, „wstecz” w telefonie, pociągnięcie nazwy w dół.
- Wejście zatrzymuje zegar, wyjście go wznawia. Zegar zatrzymany wcześniej ręcznie zostaje zatrzymany. (drugie zdanie: założenie)
- X w objaśnieniach zamyka tylko je, a szybkie drugie stuknięcie nie może otworzyć „Zakończyć trening?”. (założenie)

### 5. Podświetlanie na ludziku i brakujące objaśnienia

- Stuknięcie albo najechanie myszą na część objaśnień pokazuje na ludziku miejsca, o których mowa. „Najczęstszy błąd” pulsuje na czerwono.
- „Łatwiej” i „Trudniej” niczego nie podświetlają. Przy ograniczeniu ruchu miejsca świecą stale. (założenie)
- **5a. Mechanizm na jednym treningu, „Całe ciało 15”** (Opus, niski). Potem użytkownik ogląda.
- **5b. Miejsca dla wszystkich 77 objaśnień** (Opus, niski) i test, że żadnego nie brakuje.
- **5c. Objaśnienia 5 ruchów rozgrzewki** (Opus, średni). Gotowe ćwiczenia i ich wersje już je mają, brakuje ich tylko rozgrzewce i ćwiczeniom własnym.

### 6. Przegląd i telefon (ja)

`/code-review low`, praca bez internetu w `podglad-gotowej`, potem `/na-telefonie`: stuknięcie w zegar, pociągnięcie w dół, płynność przejścia i mryganie.

**Podagenci:** kroki 1–4 po kolei, bo zmieniają te same pliki. 5c może iść równolegle z krokiem 2 albo 3, 5b dopiero po 5a.

## Dla agenta, który buduje

- `uplynelo()` w `src/przebieg.ts` sam zapisuje serię, gdy minie `doKiedy`, a `TrybTreningu.svelte` po `doKiedy` poznaje, czy środkowy przycisk to pauza, czy „Zrobione”. Zegar serii na powtórzenia wymaga rozdzielenia obu rzeczy.
- Pominięte wracają same, bo `niegotowe()` szuka od bieżącego ćwiczenia do końca, a potem od początku. Korzysta z tego też `poSerii()` (kafelek „Następne”).
- `zmianaAdresu()` w `src/App.svelte` każdy adres inny niż `#trening` traktuje jak próbę wyjścia. Objaśnienia zamykane przez „wstecz” potrzebują tam wyjątku.
- Po usunięciu ▶ z rozgrzewki pole `ruszyla` traci sens. Zależy od niego cichy odtwarzacz (`czuwa` w `App.svelte`): po zmianie sprawdź dźwięk na telefonie.
- Miejsca na ludziku podawaj nazwami części (kolana, biodra, dłonie), a położenie bierz ze `szkielet()`, żeby znak ruszał się razem z ciałem.
- Akcent aplikacji jest pomarańczowy (`#ff6b2c`), więc czerwień błędu musi się od niego wyraźnie różnić: nowa zmienna w `src/app.css`.
- Tryb treningu nie ma wolnej wysokości na ekranie 360×640.
