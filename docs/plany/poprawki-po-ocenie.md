# Plan: poprawki po ocenie projektu

Ocena z 2026-12-29 (`/ocena-projektu`). Użytkownik przyjął wszystkie poprawki. Numery w nawiasach to numery uwag z oceny.

Każdy krok kończy się sprawdzeniem i commitem. Zapis danych się nie zmienia.

## Kroki bez pytania

1. **Okno „Zakończyć trening?” (9).** (zrobione 2026-12-29) Błąd: gdy okno jest otwarte, a kończy się ostatnia seria na czas, okno zmienia się w „Odrzucić sesję?” i „Odrzuć” wchodzi częściowo w miejsce „Zakończ i zapisz”. Stuknięcie kasuje trening bez dalszych pytań (`src/App.svelte`, okno `pytanie`). Dotyczy „Całe ciało z hantlami” i „Nogi i pośladki”, bo kończą się serią na czas.
   - Naprawa: gdy trening skończy się pod otwartym oknem, okno się zamyka i widać Podsumowanie.
   - _Sprawdzenie:_ test oraz podgląd 360×640: trening w toku z jedną pozostałą serią na czas, „Wróć do treningu”, X i czekanie do końca serii.
2. **Napisy (7, 10).** (zrobione 2026-12-29) W „Unoszenie tułowia” (`src/komentarze.ts`): „Gdy bolą plecy, przerwij” zamiast przejścia do innego ćwiczenia. Po zapisaniu kopii rada, żeby przesłać plik poza telefon; przypomnienie na Starcie nie może sugerować, że plik w pobranych chroni przed utratą telefonu.
3. **Dokumenty (14).** (zrobione 2026-12-29) W `wersja-1.md`: 7 treningów i 29 ćwiczeń zamiast 6 i około 20, a przy krokach 3–8 to, co naprawdę przeszło próbę na telefonie (`docs/decyzje.md`, 2026-12-29). W `README.md` adres opublikowanej strony.
4. **Szablon „4 treningi” (6).** (zrobione 2026-12-29) W czwartek „Całe ciało z hantlami” zamiast „Core 20”. Powód: klatka i przysiady są dziś raz w tygodniu, a WHO zaleca co najmniej 2 dni na każdą główną partię; z tego samego powodu zmieniono szablon „3 treningi”. Zapisane tygodnie zostają, jakie były.
5. **Sygnał startu serii na czas (11).** (zrobione 2026-12-29) Ten sam dźwięk i wibracja, gdy kończy się „Przygotuj się” (`src/TrybTreningu.svelte`). Powód: w desce patrzy się w podłogę.

## Kroki z decyzją po drodze

Kierunek jest przyjęty. Wygląd kroków 6–8 użytkownik wybiera przed budowaniem (`/szkic` albo karta).

6. **Szczegóły sesji w Historii (3).** (zrobione 2026-12-29) Stuknięcie sesji otwiera okno z ćwiczeniami, seriami, ciężarem i „Usuń” (z pytaniem). Najbliższy wzór: lista ćwiczeń na Podsumowaniu.
7. **Ostatni wynik w Trybie treningu (4).** (zrobione 2026-12-29) Wybrane: wynik tej samej serii obok jej numeru, np. „Seria 3 z 3 · ostatnio 10”, także bez hantli. Musi się zmieścić na ekranie 360×640 bez przewijania.
8. **Rozgrzewka (5).** (zrobione 2026-12-29) Karta przed pierwszą serią, którą da się pominąć. Źródło: [NHS](https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/), co najmniej 6 minut. Dowody na mniej kontuzji przy treningu siłowym są słabe, więc aplikacja tego nie obiecuje. Wybrane: pełny zestaw NHS za każdym razem, najpierw karta z listą, potem ruchy z odliczaniem (`docs/decyzje.md`).
9. **Testy klikania po ekranach (12).** (zrobione 2026-12-29) Wybrane: happy-dom (`docs/decyzje.md`). Powód: obecne testy ekranów tylko sprawdzają gotowy HTML i nie mogły złapać błędu z kroku 1.

## Potem

Wersja na Androida dopiero po tym, jak użytkownik zrobi dwa treningi z [openGym](https://github.com/DuarteSantos8/openGym) (rekomendacja z oceny; użytkownik jeszcze się do niej nie odniósł osobno). Porównanie gotowych aplikacji: `docs/decyzje.md`, 2026-12-29.
