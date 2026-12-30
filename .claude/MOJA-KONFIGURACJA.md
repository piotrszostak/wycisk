# Mapa konfiguracji projektu wycisk

Założony z centrali, dopasowany 2026-12-27 według formularza startu. Następny przegląd (`/przeglad-zasad`): 2027-01-27.

| Co | Gdzie leży | Co robi | Jak wyłączyć |
| -- | ---------- | ------- | ------------ |
| Zasady pracy z agentem | `~/.claude/CLAUDE.md` (ogólne, od 2026-12-28 tylko tam) i `CLAUDE.md` (dodatki projektu) | styl rozmowy, karty decyzji, małe kroki z commitem, granice pracy | usuń linię |
| Naprawy błędów bez pytania | `CLAUDE.md`, „Praca z kodem” (od 2026-12-29) | agent sam naprawia błędy, także gdy dochodzi opcjonalne pole w zapisie danych | usuń linię |
| Treść treningowa porównana ze źródłami | `CLAUDE.md`, „Praca z kodem” (od 2026-12-30) | przed budową nowej treści treningowej agent porównuje ją z 2–3 źródłami, w planie podaje różnice, a źródła zapisuje w `docs/decyzje.md`; literówek i samego wyglądu to nie dotyczy | usuń linię |
| Długa rozmowa: tylko zapis decyzji | `CLAUDE.md`, „Jak ze mną pracować” (od 2026-12-29) | od około 200 tys. tokenów po wypytaniu, ocenie albo odpowiedziach agent zapisuje decyzje i plan, a budowę zostawia nowej sesji | usuń linię |
| Zajęty telefon obowiązuje do odwołania | `CLAUDE.md`, „Jak ze mną pracować” (od 2026-12-30) | agent zapisuje w `HANDOVER.md`, że telefon jest zajęty, i pamięta to w następnych sesjach; robi kroki bez telefonu, a próby zbiera w jedną listę | usuń linię |
| Notatka dla następnej sesji | `HANDOVER.md` (poza gitem), wczytywana przez `@HANDOVER.md` w `CLAUDE.md` | nowa sesja zaczyna tam, gdzie skończyła poprzednia | usuń linię `@HANDOVER.md` |
| Skille ogólne | `~/.claude/skills/` (wspólne dla projektów, kopiuje je `./wgraj-ogolne` centrali) | procedury na `/nazwa` albo same, gdy pasują; spis w centrali (`KATALOG.md`) | w tym projekcie: `"<nazwa>": "off"` w `skillOverrides` w `.claude/settings.json` |
| Skille obsługi centrali | `.claude/skills/` | `/nowy-projekt`, `/aktualizuj-projekt`, `/sprawdz-izolacje` | usuń folder skilla |
| Blokada odczytu i zapisu poza projektem | `.claude/settings.json`, `permissions.block…OutsideWorkingDirectories` | narzędzia plikowe nie wychodzą poza projekt | usuń klucz (osłabia izolację) |
| Sandbox Basha | `.claude/settings.json`, `sandbox` | polecenia powłoki nie widzą `~/` (poza `~/.gitconfig` oraz `~/.claude/skills` i `~/.claude/projects`, otwartymi w `~/.claude/settings.json`) ani dysków w `/mnt`, `/media`, `/run/media`, ani gniazd pulpitu i usług użytkownika (`/run/user`, `/tmp/.X11-unix`), nie dostają zmiennych z tokenami (`sandbox.credentials.envVars`), idą bez pytania o zgodę | `"enabled": false` (osłabia izolację) |
| Dane konta w `~/.claude` | `.claude/settings.json`, `permissions.deny` (`Read(~/.claude/…)`) | narzędzia plikowe nie czytają kopii `.claude.json`, migawek powłoki, historii plików i innych danych sesji (Claude Code sam przepuszcza odczyt `~/.claude`) | usuń wpis (osłabia izolację) |
| Wyjątki spod sandboxa | `.claude/settings.json`, `sandbox.excludedCommands` | domyślnie `git merge`, `git worktree remove`, `git worktree prune`, `git config --remove-section` i `adb` (od 2026-12-01); z kontenerem także `./zbuduj …` i `git commit …` (Podman) działają poza sandboxem | usuń wpis |
| Strażnik wyjątku | `.claude/settings.json`, `permissions.ask` i `sandbox.filesystem.denyWrite` | Bash nie zmieni `zbuduj`, `narzedzia/`, `.githooks/` (a `.claude/hooks` i `.claude/skills` chroni sam Claude Code); Edit i Write pytają o zgodę; plików ustawień agent nie zmienia wcale, zmieniasz je sam | usuń wpis |
| Blokada gita | `.claude/hooks/blokada-gita.js` | zatrzymuje `push`, kasowanie zmian i historii, omijanie bramki | usuń wpis `PreToolUse` w ustawieniach |
| Hook adb | `.claude/hooks/adb-poza-sandboksem.js` (tylko poziom izolacji) | zatrzymuje adb z potokiem, przekierowaniem, `$(…)` albo inną komendą w linii, bo trafia wtedy do sandboksa i nie widzi telefonu; w odmowie podaje poprawną postać | usuń jego wpis `PreToolUse` w ustawieniach |
| Bez podpisu Claude | `.claude/settings.json`, `attribution` | commity i PR bez `Co-Authored-By` | usuń klucz |
| Bramka przed commitem | `.githooks/pre-commit`, włączona przez `./zaloz-projekt` | od początku zatrzymuje sekrety; sprawdzanie kodu ustawia `/nowy-projekt` | `git config --unset core.hooksPath` |
| Autor commitów | `.git/config` projektu, `user.name` i `user.email` | kopia z `~/.gitconfig`, bo sandbox go nie widzi; wpisują skrypty centrali | `git config --unset user.name` (commit agenta przestanie działać) |
| Wersja centrali | `.claude/centrala-wersja` | commit centrali, z którego pochodzi wzór; od niego `./aktualizuj-projekt` liczy zmiany wzoru | usuń plik (aktualizacje z centrali przestaną działać) |
| Dziennik decyzji | `docs/decyzje.md` | decyzje o aplikacji z powodem i odrzuconymi opcjami | — |
| Kontener narzędzi | `zbuduj`, `narzedzia/Containerfile`, `narzedzia/polaczenia.py`; obraz i pamięć w `~/.cache/wycisk-narzedzia` | budowanie, sprawdzanie i podgląd bez internetu; sieć tylko przy komendach „pobierz…” i budowie obrazu, z raportem w `.narzedzia/logi/` | `./zbuduj usun-narzedzia` (usuwa obraz i pobrane narzędzia) |
| Sprawdzanie kodu w bramce | `.githooks/pre-commit` (`SPRAWDZANE`, `SPRAWDZENIE`), skrypt `sprawdz` w `package.json` | przed commitem: formatowanie, pomyłki, typy i testy w kontenerze | wyczyść obie zmienne (zostanie ochrona sekretów i stylów) |
| Panel podglądu | `.claude/launch.json` | wpis `podglad` uruchamia `./zbuduj podglad`, a `podglad-gotowej` – `./zbuduj podglad-gotowej` | usuń wpis |
| Skille tylko na `/nazwa` | `.claude/settings.json`, `skillOverrides` (propozycja z 2026-12-27) | agent nie uruchamia sam: szkic, prototyp, makiety, szybki-start, symulacja-uzytkownikow, na-telefonie, przeglad-zasad, ocena-projektu | usuń wpis |
| Praktyki „proponuj” | `CLAUDE.md`, punkt „Zaproponuj w porę” | agent tylko podpowiada: szkic, prototyp, makiety, słownik, kopia w prywatnym repozytorium, testy w przeglądarce, symulowani użytkownicy, telefon, nauka, szybki start, przegląd zasad, ocena projektu | usuń pozycję z punktu |

Wyłączone przy starcie: nic.
