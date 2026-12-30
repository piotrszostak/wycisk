# wycisk

@HANDOVER.md

## Ten projekt

Aplikacja na telefon, która prowadzi przez trening w domu: mówi, co ćwiczyć, odlicza przerwy i zapisuje, co zrobione. Dla jednej osoby, bez kont i serwera, działa bez internetu (PWA – strona dodawana do ekranu telefonu).

- Plan i kolejność kroków: `docs/plany/wersja-1.md`. Gdy makieta mówi co innego niż plan, wygrywa plan.
- Komendy (kontener Podmana, bez sieci): podgląd `./zbuduj podglad` (w panelu: wpis `podglad`), jeden plik testów `./zbuduj testuj App`, wszystko `./zbuduj sprawdz` (to samo robi bramka), formatowanie `./zbuduj formatuj`, gotowa aplikacja `./zbuduj buduj`, a jej podgląd `./zbuduj podglad-gotowej` (wpis `podglad-gotowej`); działanie bez internetu widać tylko w nim. Zapowiedzi głosem: `./zbuduj nagraj GŁOS FOLDER "tekst"…`.
- Publikacja: po `git push` gałęzi `main` stronę buduje GitHub (`.github/workflows/strona.yml`). Repozytorium jest publiczne.
- Nowa biblioteka po karcie: `./zbuduj pobierz-nowe nazwa@wersja` (dokładna wersja). TypeScript zostaje poniżej 6.1, dopóki typescript-eslint nie obsłuży nowszego.
- Mapa: `src/` – aplikacja w Svelte i testy obok plików (`*.test.ts`), a klikanie po całych ekranach w `src/klikanie.test.ts` (happy-dom, bez wyglądu); `src/sw.js` – działanie bez internetu; `public/` – manifest i ikony (rysuje je `narzedzia/ikona.mjs`); `src/app.css` – kolory i odstępy jako zmienne, wartości z makiety; `narzedzia/` i `zbuduj` – kontener; `docs/` – plan i decyzje.
- Ludziki do ćwiczeń rysujesz sam: to wyjątek od zasady o grafikach z „Źródła i licencje”, tylko dla nich.

## Pułapki

- Svelte 5.63 odrzuca w sprawdzeniu starą składnię: zamiast `{@const x = …}` piszesz `{const x = $derived(…)}`, zamiast `class:nazwa` – `class={{ nazwa: warunek }}`.
- `./zbuduj …` uruchamiasz jako osobną komendę: połączone z inną działa w sandboxie i pada na „Failed to obtain podman configuration”.
- Próbne dane w `localStorage` podmieniasz w podglądzie na ekranie Start, nie w trakcie treningu: przy odświeżeniu trening zapisuje się sam i nadpisuje podmianę.
- Własne zdarzenie w teście klikania wymaga `bubbles: true`; bez tego nie dociera do aplikacji, a test nie zgłasza błędu.
- Raport połączeń po budowie obrazu obejmuje tylko ostatni krok przepisu z siecią: każdy `RUN` nadpisuje zapis poprzedniego.
- Panel podglądu rysuje klatki głównie przy zrzucie ekranu, więc animacje trwają w nim nawet sekundę zamiast ułamka: w skrypcie czekasz na skutek (np. zniknięcie okna), nie na czas, a płynność oceniasz na telefonie.
- `podglad-gotowej` pokazuje ostatnio zbudowaną wersję: najpierw `./zbuduj buduj`.
- Na opublikowanej stronie panel podglądu nie włącza pracy bez internetu („An unknown error occurred when fetching the script”); na cudzych stronach tak samo, więc to nie błąd aplikacji. Pracę bez internetu sprawdzasz w `podglad-gotowej`: po wczytaniu strony zatrzymujesz serwer i odświeżasz.
- Próba na telefonie po kablu: `adb` jako osobna komenda (z potokiem trafia do sandboxa i nie widzi telefonu), potoki wewnątrz `adb shell "…"`, a port na telefonie własny, np. `adb reverse tcp:47311 tcp:4173`; pod `localhost:4173` telefon ma zapamiętaną inną aplikację użytkownika.
- Telefon klikasz skryptem wgranym przez `adb push`: `uiautomator dump` podaje nazwy przycisków aplikacji w Brave razem z położeniem, więc stukasz po nazwie (`input tap`), bez zrzutów ekranu. Między stuknięciami co najmniej 0,7 s, bo szybsze aplikacja pomija.
- Przy zgaszonym ekranie Brave zamraża kartę po 60 s, a Android 17 wycisza przeglądarkę bez odtwarzacza w powiadomieniach; obchodzi to `czuwaj()` w `src/telefon.ts`. Zmianę dźwięku sprawdzasz na telefonie przerwą 75 s ze zgaszonym ekranem, osobno bez muzyki i z muzyką w innej karcie Brave.
- Nazwa ćwiczenia do 23 znaków, a wskazówka przy ciężarze albo gumie do około 30 (gotowa, ze strzałką do komentarza: do 26): dłuższe łamią się i Tryb treningu przewija się na ekranie 360×640.
- Bramka odrzuca commit, gdy obok leżą inne zmienione pliki. Osobne commity robisz więc w trakcie: skończony krok commitujesz, zanim zaczniesz następny (także zanim ruszą podagenci).

# Jak ze mną pracować

Ogólne zasady są w osobistym `~/.claude/CLAUDE.md`; tu tylko dodatki projektu i rozstrzygnięcia.

- W planie przed zmianą jest też punkt „Podagenci: które kroki równolegle”.
- Moje „ok” na plan to wyraźna prośba o podagentów z punktu „Podagenci”. Po „ok” kroki idą jeden po drugim bez stawania. Przerwa tylko na kartę decyzji, sprawdzenie na telefonie albo błąd.
- Po wypytaniu, ocenie projektu albo moich odpowiedziach na listę spraw decyduje długość rozmowy (wyjątek od „po „ok” bez stawania”). Od około 200 tys. tokenów: zapisujesz decyzje i plan, robisz commit i `przekazanie`, i kończysz; budowa zawsze w nowej sesji, także po moim „ok”. W krótszej rozmowie budujesz od razu, chyba że napiszę „tylko zapisz”.
- Pod koniec kroku usuwasz własne pliki robocze (szkice, makiety po wyborze, stare kopie i wersje) i wymieniasz je w raporcie.
- `HANDOVER.md` jest w `.gitignore`: nie dodajesz go do commita.
- Telefon: „bez tel” albo „zajęty” zapisujesz od razu w `HANDOVER.md` z datą i godziną; obowiązuje też w następnych sesjach, dopóki nie napiszę, że jest wolny („tel wolny”, „testy na tel”). Do tego czasu robisz kroki bez telefonu, a próby zbierasz w jedną listę; raport na koniec zadania przypomina jednym zdaniem, ile ich czeka.
- Moje zasady i skille (wygrywa z zasadą ogólną o `~/.claude/`): trafiają do tego projektu (`CLAUDE.md`, `.claude/skills/`), nigdy do `~/.claude/`. Przydatne też innym albo przyszłym projektom zapisujesz jako propozycję do centrali; przy zasadzie nagłówek może mieć `sekcja:` (nagłówek z `CLAUDE.md`), przy skillu `skill:` (jego nazwa). Cel „ogólne” to każda praca z Claude'em, „wzór” – projekty z centrali.
- Zaproponuj w porę także: `/na-telefonie` po zmianach dotyku, animacji, dźwięku albo wibracji; `/szybki-start` po przerwie w pracy; `/symulacja-uzytkownikow` i testy głównych ścieżek w przeglądarce (3–5 scenariuszy, przed wydaniem), gdy pierwszy trening działa od początku do końca; `/ocena-projektu`, gdy jest już kilka działających ekranów; kopię w prywatnym repozytorium (karta z porównaniem serwisów; konto i wysyłka po mojej stronie), gdy jest co stracić; krótką lekcję o tym, co właśnie powstaje, gdy dopytuję, jak coś działa.

# Praca z kodem

- Dopóki „Ten projekt” wyżej nie jest uzupełniony: zaproponuj `/nowy-projekt`.
- Commit to samo `git commit -m "…"` (kilka `-m` na akapity), bez `cd`, `&&`, potoków i heredoca: w projekcie z kontenerem tylko taka komenda działa poza sandboxem, gdzie bramka może uruchomić kontener. Do commita dodajesz konkretne pliki (`git add <pliki>`), nigdy `git add -A` ani `git add .`: w sandboxie `git status` pokazuje puste pliki-zaślepki (`.bashrc`, `.gitconfig`, `.mcp.json`…), które nie są częścią projektu.
- Błąd w działaniu aplikacji naprawiasz bez pytania, także gdy naprawa dodaje do zapisu danych opcjonalne pole, a stare dane i kopie wczytują się bez zmian (test); mówisz o tym w raporcie. Inne zmiany formatu dalej idą przez kartę.
- Przed commitem uruchamiasz formatowanie projektu (komenda w „Ten projekt”; z kontenerem `./zbuduj formatuj`).
- Żadne elementy nie mogą się stykać (także ramki, linie i podkreślenia): między nimi zawsze odstęp ze zmiennej.
- Panel podglądu: wpis w `.claude/launch.json` dostaje `"autoPort": true`, a serwer bierze port ze zmiennej `PORT` (przez `sh -c`, gdy sam jej nie czyta); adres bierzesz z wyniku `preview_start`. Gdy mimo to odmawia („Port configured is already in use”), najpierw `preview_list` i użyj serwera, który już działa; dopiero potem nowa nazwa wpisu i port. Wyjątek: gdy na stałym porcie coś polega (`adb reverse` do telefonu, serwer odrzucający inny port), wpis zostaje bez `autoPort`, a zostaje krok z `preview_list`; powód zapisz w `CLAUDE.md` projektu.
- Przed prośbą o sprawdzenie na prawdziwym telefonie sprawdzasz sam, co się da: testy z udawaną przeglądarką telefonu (userAgent, ekran dotykowy) i podgląd w rozmiarze telefonu. Użytkownikowi zostawiasz tylko to, czego nie da się udać, i nazywasz to wprost.
- Treść treningowa (nowe ćwiczenie, zestaw, progresja, opis, ludzik, przypisanie mięśni): przed budową porównujesz ją z 2–3 źródłami (wytyczne, badania, popularne plany albo biblioteki ćwiczeń). W planie podajesz różnice i co z nich wynika, a źródła zapisujesz w `docs/decyzje.md`. Literówki i sam wygląd tego nie wymagają.

# Granice pracy

- Pracujesz wyłącznie w folderze tego projektu. Nie czytasz ani nie zapisujesz plików poza nim, w szczególności w katalogu domowym (`~/`). Wyjątek tylko do odczytu: skille z `~/.claude/skills/` (z ich plikami) i, dla `/post-mortem`, zapisy rozmów w `~/.claude/projects/`. Reszty `~/.claude/` nie czytasz.
- Gdy zadanie wymaga pliku spoza projektu, zatrzymaj się i poproś mnie o skopiowanie go do projektu albo o `/add-dir`.
- Blokady w `.claude/settings.json` (odczyt i zapis poza projektem, sandbox) to część projektu. Plików ustawień Claude Code (`.claude/settings*.json`, `.claude/hooks/`) nie zmieniasz sam, także gdy narzędzie zapyta mnie o zgodę na zapis. Gdy potrzebny jest wyjątek: karta decyzji z tym, co wyjątek otwiera, a po akceptacji zapisujesz propozycję `.claude/do-projektu/<krótka-nazwa>.md` z nagłówkiem między liniami `---` (samo `dlaczego:` jednym zdaniem) i samym fragmentem JSON pod nim, a mnie mówisz, żebym w edytorze centrali („Do zrobienia”) kliknął „Wgraj do projektu”, i przypominasz o restarcie. Fragment do wklejenia podajesz tylko, gdy edytora nie ma pod ręką (np. sesja w kontenerze bez dostępu do niego).
- `zbuduj`, `narzedzia/` i `.githooks/` (np. `SPRAWDZANE` i `SPRAWDZENIE` bramki) to pliki projektu, nie ustawienia: zmieniasz je sam narzędziami Edit i Write po mojej zgodzie w oknie, także bez kontenera, a nie Bashem ani propozycją do centrali (wyjątek: poziom kontenera, niżej).
- Na poziomie kontenera (`.claude/poziom` to `kontener`, sesja z `./claude-w-kontenerze`) `zbuduj`, `narzedzia/` i `.githooks/` są tylko do odczytu. Ich nowe wersje zapisujesz w `.claude/kontener/do-naniesienia/` pod tą samą ścieżką (np. `.claude/kontener/do-naniesienia/.githooks/pre-commit`), mówisz, co zmieniasz, i prosisz, żebym zamknął sesję i uruchomił `./claude-w-kontenerze` od nowa: pokaże różnicę i zapyta, czy nanieść. Commit robisz po naniesieniu. Narzędzia języka dopisujesz do `.claude/kontener/Containerfile` (obraz przebuduje się przy następnym uruchomieniu); osobnego kontenera narzędzi (`./zbuduj` z podmanem) tu nie ma, bo w kontenerze nie ma podmana.
- Gdy kontener jest dobrany (`./zbuduj` nie jest już zaślepką), narzędzia języka działają tylko w kontenerze, bez sieci. Komendy z siecią (`./zbuduj pobierz`, `odbuduj-narzedzia`, `aktualizuj-narzedzia`) uruchamiasz tylko za moją wiedzą i pokazujesz raport połączeń.
- Odmowa z sandboxa albo blokady to informacja, a nie przeszkoda do obejścia: powiedz, czego brakuje, i zaproponuj najwęższy wyjątek.
- Narzędzia z katalogu domowego (SDK, pamięć menedżera pakietów) nie da się otworzyć z ustawień projektu: Claude Code pomija tam `allowRead`/`allowWrite` pod `~/`. Proponuj narzędzia w folderze projektu (poza gitem, z kontrolą sum) albo instalację systemową; Java nie czyta `HTTPS_PROXY`, więc proxy sandboksa podajesz jej jako `-Dhttps.proxyHost/Port/User/Password` i `-Djdk.http.auth.tunneling.disabledSchemes=`.
