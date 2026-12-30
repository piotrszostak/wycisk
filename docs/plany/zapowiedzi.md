# Plan: zapowiedzi głosem

Telefon mówi, co teraz ćwiczyć, np. „Deska, seria druga”. Ustalone w wypytaniu 2026-12-30 i potwierdzone przez użytkownika; decyzje z powodami są w [decyzje.md](../decyzje.md), „Zapowiedzi głosem”. Budowa i sprawdzenie bez telefonu.

## Co zobaczy i usłyszy użytkownik

- Start treningu: „Deska, seria pierwsza”. Przerwa sama dobiegła końca: ksylofon, potem „Deska, seria druga”. Rozgrzewka: nazwa każdego ruchu.
- Cisza po stuknięciu („Pomiń”, skok na pasku), po powrocie do przerwanego treningu i w połowie serii na dwie strony (zostaje sam ksylofon).
- Głośnik w Trybie treningu wycisza ksylofon i głos, także w trakcie zapowiedzi.
- Na ekranie nic nowego, zapis danych bez zmian.

## Kroki

1. **Wybór głosu.** (w toku) Próbki „mc_speech” są w `_prototyp/glos/` (strona `index.html`, w podglądzie pod `/_prototyp/glos/index.html`). Dograć te same zdania głosami kandydatów, w tym „seria trzecia”, i zapytać kartą. Potem w `narzedzia/glos/` zostaje tylko wybrany głos.
2. **Komplet nagrań** w `src/zasoby/glos/`: nazwy ze wszystkich treningów, stopni i rozgrzewki (ok. 110) oraz „seria pierwsza” do „seria czwarta” (więcej serii żadne ćwiczenie nie ma). Test pilnuje, żeby żadnej nazwy nie brakowało. Źródło i licencja głosu do `src/zasoby/ZRODLA.md`.
3. **Głos w treningu i rozgrzewce.** Najpierw testy. Zapowiedź to dwa nagrania po kolei: nazwa i numer serii. Nagrania w treści aplikacji, jak ksylofon, ale w osobnej części wczytywanej później, żeby start nie zwolnił (ok. 0,8 MB, szacunek z próbek). Ksylofon z zapowiedzią trwa 2–3 s, mieści się w 5 s „Przygotuj się”.
4. **Przegląd, pełne sprawdzenie i praca bez internetu** w `podglad-gotowej`.

Podagenci: żaden, kroki zależą od siebie.

## Kandydaci na głos

Oba sprawdzone tylko w opisach autorów, bez uruchamiania i odsłuchu.

- **MikołAI 143M 0.4** (`cpral/MikolAI-143M-v0.4-Polish-PL-TTS`, wersja `baa3077cd9d2ed7b0e41fb1a1442fa89cdd8e9ec`): polski projekt, jeden męski głos syntetyczny, 48 kHz, wagi 572 MB. Wagi na OpenMDW 1.1 (żadnych warunków dla nagrań), [program](https://github.com/adamo1139/mikolai) na MIT, v0.3.0, commit `42a7d90f51d2808714354ca028f22c1b0be1bccf`. Wymaga PyTorcha (wystarczy wersja na procesor), numpy, soundfile, safetensors, huggingface_hub. Zalecane `cfg=1.0`; to samo ziarno daje to samo nagranie.
- **Folx, trzy głosy w jednym modelu** (`Folx/piper-tts-pl-multi`, wersja `62665195c679301e2d137ace6e01b6288a5b491f`): `glos3` kobiecy, `design` głęboki męski, `lektor` jasny męski; 24 kHz, 128 MB, format Pipera, licencja MIT. Suma `pl_multi.onnx`: `fe97124faaeae79f635af8b46c0b829432d394adb74a7d4dcc8e4482e3167070`. Potrzebny moduł wymowy [pltts](https://github.com/krzynio/piper/tree/master/pltts) (commit `e31a8cc6a70442af84b1567267f2464dd76404fa`): z samym Piperem „trzecia” brzmi jak „czecia”. **Do wyjaśnienia przed wyborem:** autor nie podaje, czyje nagrania posłużyły do nauki.
