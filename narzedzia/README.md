# Narzędzia projektu

Kontener uruchamia `./zbuduj` (bez argumentów wypisuje komendy): `Containerfile` to przepis (Node.js 26), a `polaczenia.py` robi raport, z czym łączyły się komendy z siecią. Bash w sandboxie nie może zmieniać tego folderu ani `zbuduj` i `.githooks/`, bo działają one poza sandboxem.

Style (`style-zmienne.js`, uruchamia go bramka przed commitem): kolory, odstępy i zaokrąglenia w `.css` i w `<style>` plików `.svelte`, `.vue` i `.html` tylko ze zmiennych w `:root`. Blokuje tylko nowe miejsca; stare są w `style-wyjatki.txt` (plik: właściwość: wartość). Sprawdzenie całego projektu: `node narzedzia/style-zmienne.js`. `package.json` w tym folderze trzyma narzędzia w CommonJS, także gdy projekt ma `"type": "module"`.
