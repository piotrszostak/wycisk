# Plan: wycisk, wersja 1

Ustalone w wypytaniu 2026-12-27 i potwierdzone przez użytkownika. Własne założenia agenta są oznaczone „(założenie)”.

Makieta: artefakt „wycisk” (8 ekranów), <https://claude.ai/artifact/6Q8yY9MTpgdvCB3w8N3J4R>. Gdy makieta mówi co innego niż ten plan, wygrywa plan.

## Stan (2026-12-30)

- **Zrobione:** wersja 1 (kroki 1–8 niżej), [postęp od początkującego do zaawansowanego](postep.md), [poprawki progresji](progresja.md) i [zapowiedzi głosem](zapowiedzi.md) (jeszcze nieopublikowane, bez próby na telefonie).
- **Następne:** [poprawki po pierwszych wrażeniach](pierwsze-wrazenia.md).
- **Czeka na telefon:** próba opublikowanej wersji `ea5b1b6` na telefonie. Czeka na użytkownika, który 2026-12-30 ją odłożył. W przeglądarce w rozmiarze telefonu sprawdzona: cały trening, Start, Plan, Biblioteka, Kreator, Historia i kopia danych. Jedyny znaleziony błąd (napis dotykał pierścienia odliczania) jest poprawiony, ale jeszcze nieopublikowany.
- **Później, tylko po decyzji użytkownika:** „Później albo nie” w [postep.md](postep.md) i „Poza wersją 1” na końcu tego planu.

## Cel

Aplikacja prowadzi przez trening w domu: mówi, co teraz ćwiczyć, odlicza przerwy i zapisuje, co zostało zrobione. Tylko dla jednej osoby, bez kont i serwera. Używana głównie na telefonie.

## Ustalenia

### Forma i wygląd

- Najpierw strona dodawana do ekranu telefonu (PWA), działająca bez internetu. Aplikacja na Androida później. *Odrzucone na start:* od razu Android; Android i komputer.
- 8 ekranów z makiety: Start, Biblioteka, Szczegóły, Tryb treningu, Podsumowanie, Planer, Kreator, Historia. *Odrzucone:* najpierw sam trening; dołożenie kroków, snu i tętna.
- Tylko ciemny wygląd, po polsku. (założenie)

### Tryb treningu

- Ćwiczenie na powtórzenia: duży środkowy przycisk to „Zrobione” (✓). Kończy serię i sam włącza przerwę. *Odrzucone:* osobny przycisk pod pauzą.
- Ćwiczenie na czas: seria kończy się sama, a środkowy przycisk to pauza.
- Stuknięcie w ciężar otwiera −/+. Następnym razem ćwiczenie startuje od ostatniej wartości. *Odrzucone:* −/+ zawsze na ekranie; poprawianie dopiero w Podsumowaniu.
- Koniec przerwy oraz początek i koniec serii na czas: dźwięk i wibracja, z wyłącznikiem. Ekran nie gaśnie przez cały trening.
- Każda seria zapisuje się od razu. Przerwany trening czeka, a Start pokazuje „Wróć do treningu”. X pyta: wróć, zakończ i zapisz albo odrzuć.

### Ćwiczenia i treningi

- 31 ćwiczeń i 8 gotowych treningów, które można zmieniać: Całe ciało 15, Całe ciało A, Całe ciało B, Nogi i pośladki, Przysiady i wykroki, Góra – push, Plecy z gumą, Core 20.
- Sprzęt: bez sprzętu, hantle, guma. *Odrzucone:* siłownia.
- Obrazki to animowane ludziki jak w makiecie, rysowane przez agenta. To wyjątek od ogólnej zasady „grafik nie generujesz”, wybrany przez użytkownika. *Odrzucone:* zdjęcia z free-exercise-db; brak obrazków.
- Własne ćwiczenie dodaje użytkownik w Kreatorze: nazwa, partia, na czas albo na powtórzenia. Do czasu następnej wersji ma prosty znak (założenie), potem agent przerabia je tak, by pasowało do reszty, z ludzikiem.

### Planer i Start

- Plan nie powtarza się sam. Nowy tydzień to „Skopiuj poprzedni” albo wybór szablonu.
- Szablon to własny tydzień zapisany pod nazwą. Na start są 2 gotowe: 3 i 4 treningi. (założenie)
- Przypomnienie dodaje trening do kalendarza telefonu i ma inną ikonę niż dzwonek z makiety. Dzwonek wraca w wersji na Androida. Powód: zamknięta strona nie wyśle powiadomienia o czasie (sprawdzone w projekcie „przepisy”).
- Kafelek „Seria” liczy tygodnie z rzędu z wykonanym całym planem, a nie dni jak w makiecie. Bieżący tydzień nie zeruje licznika przed końcem, a tydzień bez planu niczego nie zmienia. (drugie zdanie: założenie)

### Dane

- Pamięć przeglądarki na telefonie oraz „Zapisz kopię” i „Wczytaj kopię” w pliku. Aplikacja przypomina o kopii.
- Podział danych jak w makiecie: ćwiczenia, treningi, plan tygodnia, sesje. Postępy liczone tylko z sesji.
- Folder Syncthing dopiero w wersji na Androida. Dane mają się dać do niej przenieść z pliku kopii. (drugie zdanie: założenie)

## Kroki

Każdy krok kończy się sprawdzeniem w podglądzie w rozmiarze telefonu i commitem.

1. **Założenie projektu.** Użytkownik uruchamia `zaloz-projekt`, agent dopasowuje projekt. Osobne karty: narzędzie do ekranów i biblioteki. Ustalenia z tego planu trafiają do `docs/decyzje.md`.
2. **Jeden trening od początku do końca.** (zrobione 2026-12-27) „Całe ciało 15”: Start → Szczegóły → Tryb treningu → Podsumowanie → wpis w Historii. *Sprawdzenie:* po zamknięciu i otwarciu strony wpis dalej jest.
3. **Pełny Tryb treningu.** (zrobione 2026-12-27; sygnał gra na telefonie także przy zgaszonym ekranie, sprawdzone 2026-12-29 pod ładowarką; wibrację odrzuca telefon z wyłączonymi wibracjami przy dotyku) Drugi trening „Nogi i pośladki”, ciężar, ćwiczenia na czas, sygnał, niegasnący ekran, powrót do przerwanego treningu. Bez pomijania i cofania serii. *Sprawdzenie:* przerwanie w połowie serii i powrót; próba na telefonie użytkownika.
   - **Zaraz potem: 4 pozostałe gotowe treningi** z ludzikami (część kroku 5 przeniesiona przed krok 4). (zrobione 2026-12-27)
4. **Bez internetu i kopia danych.** (zrobione i opublikowane 2026-12-27; otwieranie bez serwera, aktualizacja, instalacja z Brave i start w trybie samolotowym sprawdzone na telefonie 2026-12-29) Dodanie do ekranu telefonu, zapis i wczytanie kopii. *Sprawdzenie:* tryb samolotowy; kopia wczytana na pustej aplikacji. Od tego kroku można ćwiczyć z aplikacją na co dzień.
5. **Biblioteka.** (zrobione 2026-12-28; na telefonie sprawdzone tylko dodanie własnego ćwiczenia, poprawione po próbie) Lista ćwiczeń i treningów z filtrami; treningi są już po kroku 3. *Sprawdzenie:* każdy ludzik obejrzany w ruchu.
6. **Kreator.** (zrobione 2026-12-28; na telefonie sprawdzone tylko dodanie własnego ćwiczenia, poprawione po próbie) Nowy trening, zmiana gotowego, przestawianie, własne ćwiczenie. *Sprawdzenie:* ułożony trening da się przejść do końca.
7. **Planer.** (zrobione 2026-12-28; na telefonie wpis trafia do Kalendarza Google, ale z jego własnym przypomnieniem; reszta bez próby) Tydzień, kopiowanie, szablony, dodanie do kalendarza. *Sprawdzenie:* wpis pojawia się w kalendarzu telefonu o dobrej godzinie.
8. **Start i Historia w całości.** Seria tygodni, ten tydzień, wykres 8 tygodni, postęp ciężaru. *Sprawdzenie:* liczby policzone testami na stałych przykładach, także na przełomie roku.
   - Zrobione 2026-12-29: kafelki „Seria” i „Ten tydzień”, wykres 8 tygodni, postęp ciężaru, „Objętość” na Podsumowaniu. Bez próby na telefonie.

## Poza wersją 1

Kroki, sen i tętno; konta; wersja na komputer; aplikacja na Androida z dzwonkiem i folderem Syncthing.
