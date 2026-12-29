# wycisk

Aplikacja na telefon, która prowadzi przez trening w domu: mówi, co ćwiczyć, odlicza przerwy i zapisuje, co zrobione. Dla jednej osoby, bez konta i serwera. Po pierwszym otwarciu działa bez internetu, a dane zostają w telefonie.

## Na telefonie (Android, Chrome)

1. Otwórz <https://piotrszostak.github.io/wycisk/>.
2. Menu ⋮ → „Dodaj do ekranu głównego” → „Zainstaluj”.

Kopia danych: Historia → „Zapisz kopię”. Plik trafia do pobranych, więc prześlij go też poza telefon.

## Dla programistów

Potrzebny jest Podman; komendy wypisuje `./zbuduj`. Bez kontenera: `npm ci`, `npm run sprawdz`, `npx vite build` (Node.js 26).

Licencja: MIT. Źródła dźwięku i ikon: `src/zasoby/ZRODLA.md`.
