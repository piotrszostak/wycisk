# Plan: zapowiedzi głosem

Telefon mówi, co teraz ćwiczyć, np. „Deska, seria druga”. Ustalone w wypytaniu 2026-12-30 i potwierdzone przez użytkownika; decyzje z powodami są w [decyzje.md](../decyzje.md), „Zapowiedzi głosem”. Budowa i sprawdzenie bez telefonu.

## Co zobaczy i usłyszy użytkownik

- Start treningu: „Deska, seria pierwsza”. Przerwa sama dobiegła końca: ksylofon, potem „Deska, seria druga”. Rozgrzewka: nazwa każdego ruchu.
- Cisza po stuknięciu („Pomiń”, skok na pasku), po powrocie do przerwanego treningu i w połowie serii na dwie strony (zostaje sam ksylofon).
- Głośnik w Trybie treningu wycisza ksylofon i głos, także w trakcie zapowiedzi.
- Na ekranie nic nowego, zapis danych bez zmian.

## Kroki

1. **Wybór głosu.** (zrobione 2026-12-30) „mc_speech”.
2. **Komplet nagrań** (zrobione 2026-12-30) w `src/zasoby/glos/`: 82 nazwy ćwiczeń i ruchów oraz „seria pierwsza” do „seria dziesiąta”, razem 617 KB. `src/glos.test.ts` pilnuje, żeby żadnego nie brakowało i żaden nie był zbędny. Nagrania wczytuje `src/nagrania.ts`, a nazwy plików i teksty daje `src/glos.ts`.
3. **Głos w treningu i rozgrzewce** (zrobione 2026-12-30). Zapowiedź to dwa nagrania po kolei: nazwa i numer serii. Nagrania w treści aplikacji, jak ksylofon, ale w osobnej części wczytywanej później, żeby start nie zwolnił (`import('./nagrania')`, ok. 0,8 MB w treści aplikacji). Ksylofon z zapowiedzią trwa 2–3 s, mieści się w 5 s „Przygotuj się”.
4. **Przegląd, pełne sprawdzenie i praca bez internetu** w `podglad-gotowej` (zrobione 2026-12-30). Na telefonie zostały: wymowa nazw i głośność.
5. **Dźwięk po długiej przerwie przy zgaszonym ekranie** (do zrobienia). Próba na telefonie 2026-12-30: po 30 s z muzyką z innej karty ksylofon i głos zagrały, po 75 s bez muzyki dopiero po odblokowaniu. Niesłyszalny ton z Web Audio (30 Hz, głośność 0,001) nie pomógł.

Podagenci: żaden, kroki zależą od siebie.

## Ustalenia do kroku 3 (agent)

- Zapowiedź, gdy to zegar zaczyna nową serię: z przerwy albo prosto z serii, gdy trening nie ma przerw. Nie przy przejściu z „Przygotuj się” do serii.
- Start treningu zapowiada się zawsze, także po „Pomiń rozgrzewkę”. Pierwszy ruch rozgrzewki: po pierwszym ▶, bez ksylofonu.
- Stuknięcie, które zmienia fazę, ćwiczenie albo ruch, urywa trwającą zapowiedź; tak samo głośnik, wyjście z rozgrzewki i zakończenie treningu.
- Zapowiedź startu gra po ksylofonie kończącym rozgrzewkę, więc nie może go urwać: `sygnal()` zaczyna od nowa, a `powiedz()` dokłada się na koniec.
- Gdy nagrania się nie wczytają, trening idzie dalej z samym ksylofonem i wpisem w konsoli.
