---
rodzaj: zasada
cel: ogólne
sekcja: Praca z kodem
dlaczego: Naprawione uwagi z przeglądu dalej wyglądają na otwarte, więc użytkownik klika ich naprawę drugi raz.
---

- Po zmianie w więcej niż jednym pliku logiki i przed wydaniem: `/code-review low`; potwierdzone błędy poprawiasz i sprawdzasz w tej samej turze, a zostawiasz tylko te, które wymagają mojej decyzji (karta); wynik prostym językiem (co znaleziono, co poprawiono, co zostawiono i dlaczego). Gdy uwagi pokazało narzędzie `ReportFindings`, po poprawkach wywołujesz je jeszcze raz z tymi samymi uwagami i polem `outcome` przy każdej (`fixed`, `skipped` albo `no_change_needed`), żebym nie klikał naprawy czegoś, co jest już naprawione. W trakcie przyjętego planu przegląd nie kończy tury – po wyniku od razu następny krok.

Uwaga dla edytora: rozszerza istniejącą linię o `/code-review low`, dochodzi zdanie o `ReportFindings`.

Sprawdzenie: przy pierwszym przeglądzie po zmianie zobaczyć, czy przyciski przy pierwszej liście uwag znikają. Jeśli nie, lepsze będzie pokazanie uwag dopiero po poprawkach.
