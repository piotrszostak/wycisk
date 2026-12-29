// Komentarze leżą tu, a nie w ćwiczeniach, bo treść treningu trafia do zapisu na telefonie.
// Napisane własnymi słowami; źródła techniki są w docs/decyzje.md (2026-12-29).

export type Komentarz = {
  jak: readonly [string, string, string];
  /** Najczęstszy błąd i jak go poprawić. */
  blad: string;
  latwiej: string;
  trudniej: string;
};

export const KOMENTARZE: Readonly<Record<string, Komentarz>> = {
  przysiad: {
    jak: [
      'Stań trochę szerzej niż biodra, palce stóp lekko na zewnątrz. Napnij brzuch.',
      'Z wdechem cofnij biodra i zejdź, aż uda będą mniej więcej poziomo. Ręce wyciągnij w przód.',
      'Z wydechem odepchnij się całymi stopami. Biodra i klatka idą w górę razem.',
    ],
    blad: 'Pięty się odrywają, a kolana uciekają do środka. Zejdź płycej i kieruj kolana tam, gdzie palce stóp.',
    latwiej: 'Siadaj na krześle i wstawaj z niego bez pomocy rąk.',
    trudniej: 'Schodź przez 3 sekundy i zatrzymaj się na chwilę na dole.',
  },
  'pompki-na-kolanach': {
    jak: [
      'Oprzyj kolana i dłonie, dłonie pod barkami. Napnij brzuch i pośladki.',
      'Z wdechem opuść klatkę tuż nad podłogę. Łokcie idą skosem w tył, nie prosto na boki.',
      'Z wydechem odepchnij podłogę, aż wyprostujesz ręce.',
    ],
    blad: 'Biodra zostają z tyłu albo opadają. Od kolan do głowy ma być jedna prosta linia.',
    latwiej: 'Oprzyj dłonie o ścianę albo stabilny blat.',
    trudniej: 'Opuszczaj się przez 3 sekundy, a potem spróbuj zwykłych pompek.',
  },
  'wykroki-naprzemienne': {
    jak: [
      'Stań prosto, stopy na szerokość bioder. Zrób długi krok w przód.',
      'Opuść biodra pionowo, aż tylne kolano będzie tuż nad podłogą. Przednia pięta zostaje na ziemi.',
      'Odepchnij się przednią nogą i wróć. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Stopy stoją w jednej linii i ciało się chwieje. Zostaw między nimi odstęp na szerokość bioder.',
    latwiej: 'Schodź płycej i trzymaj się ściany albo oparcia krzesła.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole każdego kroku.',
  },
  'most-biodrowy': {
    jak: [
      'Połóż się na plecach, kolana zgięte, stopy na szerokość bioder, blisko pośladków.',
      'Z wydechem wciśnij pięty w podłogę i unieś biodra, aż kolana, biodra i barki będą w linii.',
      'Spnij pośladki na sekundę i wolno opuść biodra.',
    ],
    blad: 'Plecy wyginają się w łuk, bo biodra idą za wysoko. Zatrzymaj się na prostej linii i napnij brzuch.',
    latwiej: 'Unoś biodra tylko do połowy.',
    trudniej: 'Na górze wyprostuj jedną nogę, raz lewą, raz prawą.',
  },
  'martwy-robak': {
    jak: [
      'Połóż się na plecach, ręce pionowo w górę, kolana nad biodrami. Dociśnij dół pleców do podłogi.',
      'Z wydechem opuszczaj wolno jedną rękę za głowę i prostuj przeciwną nogę.',
      'Wróć z wdechem i zmień stronę. Każda zmiana to jedno powtórzenie.',
    ],
    blad: 'Dół pleców odrywa się od podłogi. Opuszczaj rękę i nogę tylko tak nisko, jak plecy leżą.',
    latwiej: 'Ruszaj samą nogą albo samą ręką.',
    trudniej: 'Zatrzymaj wyprostowaną rękę i nogę na 3 sekundy.',
  },
  'przysiad-z-hantlami': {
    jak: [
      'Stań trochę szerzej niż biodra, hantle po bokach. Barki w dół, brzuch napięty.',
      'Z wdechem cofnij biodra i zejdź, aż uda będą mniej więcej poziomo. Hantle opadają pionowo.',
      'Z wydechem odepchnij się całymi stopami i wstań.',
    ],
    blad: 'Hantle ciągną barki w dół i plecy się zaokrąglają. Unieś klatkę, a gdy to nie pomaga, weź lżejsze.',
    latwiej: 'Odłóż hantle albo trzymaj jeden oburącz przy klatce.',
    trudniej: 'Dodaj kilogram, gdy wszystkie serie wychodzą równo.',
  },
  'wykroki-w-tyl-z-hantlami': {
    jak: [
      'Stań prosto, hantle po bokach, stopy na szerokość bioder.',
      'Zrób długi krok w tył i zejdź, aż tylne kolano będzie tuż nad podłogą.',
      'Wróć, odpychając się piętą przedniej nogi. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Odpychanie się tylną nogą. Trzymaj ciężar na przedniej stopie, tylna tylko pomaga w równowadze.',
    latwiej: 'Zrób to bez hantli albo schodź płycej.',
    trudniej: 'Dodaj kilogram albo zatrzymaj się na chwilę na dole.',
  },
  'martwy-ciag-z-hantlami': {
    jak: [
      'Stań na szerokość bioder, hantle przed udami, kolana lekko ugięte.',
      'Z wdechem cofaj biodra, jakby zamykały drzwi za Tobą. Hantle prowadź tuż przy nogach.',
      'Gdy poczujesz ciągnięcie z tyłu ud, wciśnij pięty i z wydechem wyprostuj biodra.',
    ],
    blad: 'Robi się z tego przysiad albo zaokrąglają się plecy. Ruszają się biodra; kolana prawie stoją w miejscu.',
    latwiej: 'Zatrzymuj hantle na wysokości kolan.',
    trudniej: 'Opuszczaj przez 3 sekundy albo dodaj kilogram.',
  },
  'most-biodrowy-z-hantlem': {
    jak: [
      'Połóż się na plecach, kolana zgięte. Hantel połóż na biodrach i trzymaj oburącz.',
      'Z wydechem wciśnij pięty i unieś biodra, aż kolana, biodra i barki będą w linii.',
      'Spnij pośladki na sekundę i wolno opuść biodra.',
    ],
    blad: 'Plecy wyginają się w łuk. Zatrzymaj się na prostej linii. Gdy hantel uwiera, podłóż ręcznik.',
    latwiej: 'Zrób to samo bez hantla.',
    trudniej: 'Dodaj kilogram albo trzymaj górę przez 3 sekundy.',
  },
  'krzeselko-przy-scianie': {
    jak: [
      'Oprzyj plecy o ścianę i wysuń stopy na około dwie długości stopy.',
      'Zjedź w dół, aż kolana będą zgięte mniej więcej pod kątem prostym, a golenie pionowe.',
      'Trzymaj całe plecy na ścianie i oddychaj spokojnie.',
    ],
    blad: 'Wstrzymany oddech i kolana przed palcami stóp. Wysuń stopy dalej i oddychaj równo.',
    latwiej: 'Usiądź wyżej albo skończ serię wcześniej.',
    trudniej: 'Dodawaj 5 sekund, gdy cała seria idzie spokojnie.',
  },
  'wykroki-w-tyl': {
    jak: [
      'Stań prosto, stopy na szerokość bioder, brzuch napięty.',
      'Zrób długi krok w tył i zejdź, aż tylne kolano będzie tuż nad podłogą.',
      'Wróć, odpychając się piętą przedniej nogi. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Za krótki krok, przez który odrywa się przednia pięta. Cofnij nogę dalej i zejdź pionowo.',
    latwiej: 'Schodź płycej i trzymaj się ściany albo oparcia krzesła.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
  },
  'przysiad-sumo': {
    jak: [
      'Stań dużo szerzej niż barki, palce stóp skosem na zewnątrz.',
      'Z wdechem opuść biodra prosto w dół. Klatka zostaje wysoko, kolana idą w stronę palców.',
      'Z wydechem odepchnij się całymi stopami i spnij pośladki.',
    ],
    blad: 'Kolana schodzą się do środka. Stań trochę węziej i pchaj je na zewnątrz przez cały ruch.',
    latwiej: 'Schodź płycej albo siadaj na brzegu krzesła.',
    trudniej: 'Trzymaj oburącz hantel między nogami.',
  },
  'wykroki-w-bok': {
    jak: [
      'Stań na szerokość bioder, palce stóp w przód. Zrób krok w bok.',
      'Cofnij biodra nad nogę, którą robisz krok. Druga noga zostaje prawie prosta, obie pięty na ziemi.',
      'Odepchnij się i wróć do środka. Zmień stronę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Za szeroki krok, przy którym kolano ucieka do środka. Skróć go, aż kolano stanie nad stopą.',
    latwiej: 'Rób mniejszy krok i schodź płycej.',
    trudniej: 'Trzymaj hantel przy klatce albo zostań 2 sekundy na dole.',
  },
  'wspiecia-na-palce': {
    jak: [
      'Stań na szerokość bioder, ciężar równo na obu stopach.',
      'Z wydechem unieś pięty jak najwyżej. Naciskaj też dużym palcem.',
      'Zatrzymaj się na sekundę na górze i opuszczaj pięty przez 2–3 sekundy.',
    ],
    blad: 'Odbijanie się od podłogi. Zwolnij i zatrzymuj ruch na górze.',
    latwiej: 'Trzymaj się ściany albo oparcia krzesła.',
    trudniej: 'Rób to na jednej nodze, z ręką na ścianie.',
  },
  pompki: {
    jak: [
      'Oprzyj dłonie pod barkami i wyprostuj nogi. Napnij brzuch, pośladki i uda.',
      'Z wdechem opuść klatkę tuż nad podłogę. Łokcie idą skosem w tył, nie prosto na boki.',
      'Z wydechem odepchnij podłogę, aż wyprostujesz ręce.',
    ],
    blad: 'Biodra opadają albo wystają w górę. Od pięt do głowy ma być jedna prosta linia.',
    latwiej: 'Oprzyj dłonie o stabilny blat albo zrób pompki na kolanach.',
    trudniej: 'Opuszczaj się przez 3 sekundy i zatrzymaj tuż nad podłogą.',
  },
  'pompki-przy-blacie': {
    jak: [
      'Oprzyj dłonie na brzegu stabilnego blatu, szerzej niż barki. Cofnij stopy, aż ciało będzie w linii.',
      'Z wdechem opuść klatkę do blatu. Łokcie idą skosem w tył, nie prosto na boki.',
      'Z wydechem odepchnij blat, aż wyprostujesz ręce.',
    ],
    blad: 'Biodra opadają albo zostają z tyłu. Napnij brzuch i pośladki, a blat sprawdź, zanim się oprzesz.',
    latwiej: 'Oprzyj dłonie o ścianę albo podejdź stopami bliżej blatu.',
    trudniej: 'Opuszczaj się przez 3 sekundy albo cofnij stopy.',
  },
  'pompki-wolne': {
    jak: [
      'Oprzyj dłonie pod barkami i wyprostuj nogi. Napnij brzuch, pośladki i uda.',
      'Z wdechem opuszczaj klatkę przez 3 sekundy, licząc w myślach, aż będzie tuż nad podłogą.',
      'Z wydechem odepchnij podłogę w zwykłym tempie, aż wyprostujesz ręce.',
    ],
    blad: 'Pierwsza połowa jest wolna, a druga to spadanie. Licz równo i zatrzymaj się tuż nad podłogą.',
    latwiej: 'Gdy zabraknie sił, dokończ serię pompkami na kolanach, też wolno.',
    trudniej: 'Postaw stopy wyżej, na stabilnym stopniu.',
  },
  'wyciskanie-nad-glowe': {
    jak: [
      'Stań na szerokość bioder, hantle przy barkach, łokcie pod dłońmi. Napnij brzuch i pośladki.',
      'Z wydechem wypchnij hantle w górę, aż ręce będą prawie proste.',
      'Opuszczaj trochę wolniej, z powrotem na wysokość barków.',
    ],
    blad: 'Plecy odchylają się w tył. Ściągnij żebra w dół, a gdy to nie pomaga, weź lżejsze hantle.',
    latwiej: 'Wyciskaj raz jedną, raz drugą ręką albo usiądź na krześle z oparciem.',
    trudniej: 'Dodaj kilogram, gdy wszystkie serie wychodzą bez odchylania.',
  },
  'wyciskanie-na-podlodze': {
    jak: [
      'Połóż się na plecach, kolana zgięte, hantle nad klatką. Ściągnij łopatki do tyłu.',
      'Z wdechem opuszczaj łokcie skosem od tułowia, aż ramiona lekko dotkną podłogi.',
      'Zatrzymaj się na sekundę i z wydechem wypchnij hantle w górę.',
    ],
    blad: 'Łokcie idą prosto na boki albo odbijają się od podłogi. Trzymaj je w połowie drogi do tułowia.',
    latwiej: 'Weź lżejsze hantle i obróć dłonie do siebie.',
    trudniej: 'Opuszczaj przez 3 sekundy albo dodaj kilogram.',
  },
  'unoszenie-hantli-bokiem': {
    jak: [
      'Stań prosto, hantle po bokach, łokcie lekko ugięte. Barki w dół.',
      'Z wydechem unieś ręce na boki, najwyżej do wysokości barków. Prowadź ruch łokciami.',
      'Z wdechem opuszczaj wolno, bez opadania rąk.',
    ],
    blad: 'Kołysanie tułowiem i barki przy uszach. To znak, że hantle są za ciężkie.',
    latwiej: 'Unoś po jednej ręce albo weź lżejsze hantle.',
    trudniej: 'Zatrzymaj ręce na 2 sekundy na górze.',
  },
  'wyprost-ramion-w-gore': {
    jak: [
      'Stań prosto i trzymaj jeden hantel oburącz nad głową. Napnij brzuch.',
      'Z wdechem zegnij łokcie i opuść hantel za głowę. Ramiona zostają przy głowie.',
      'Z wydechem wyprostuj ręce w górę.',
    ],
    blad: 'Łokcie rozjeżdżają się na boki, a plecy wyginają. Weź lżejszy hantel i ściągnij żebra w dół.',
    latwiej: 'Usiądź na krześle z oparciem i opuszczaj hantel płycej.',
    trudniej: 'Opuszczaj przez 3 sekundy albo dodaj kilogram.',
  },
  'wioslowanie-guma': {
    jak: [
      'Sprawdź, czy guma nie jest naderwana. Usiądź, kolana lekko ugięte, guma owinięta o stopy.',
      'Z wydechem ciągnij dłonie do pasa. Łokcie idą blisko ciała w tył, łopatki do siebie.',
      'Zatrzymaj się na sekundę i wolno wyprostuj ręce.',
    ],
    blad: 'Odchylanie się i zaokrąglone plecy. Siedź prosto; ruszają się tylko ręce i łopatki.',
    latwiej: 'Weź słabszą gumę albo chwyć ją dalej od stóp.',
    trudniej: 'Chwyć gumę bliżej stóp albo weź mocniejszą.',
  },
  'rozciaganie-gumy': {
    jak: [
      'Sprawdź, czy guma nie jest naderwana. Trzymaj ją przed klatką, ręce prawie proste.',
      'Opuść barki i z wydechem rozciągaj gumę na boki, aż łopatki się zbliżą.',
      'Wracaj wolno, nie puszczaj napięcia.',
    ],
    blad: 'Barki idą do uszu, a łokcie mocno się zginają. To znak, że guma jest za mocna.',
    latwiej: 'Chwyć gumę szerzej albo weź słabszą.',
    trudniej: 'Chwyć gumę węziej i zatrzymaj ręce rozłożone na 2 sekundy.',
  },
  'sciaganie-gumy-z-gory': {
    jak: [
      'Sprawdź, czy guma nie jest naderwana. Trzymaj ją nad głową, lekko napiętą.',
      'Opuść barki. Z wydechem rozciągaj gumę i prowadź łokcie w dół i na boki, aż guma dojdzie do klatki.',
      'Wracaj wolno nad głowę i cały czas trzymaj gumę napiętą.',
    ],
    blad: 'Barki przy uszach albo guma ciągnięta za kark. Prowadź ją przed twarzą, do górnej części klatki.',
    latwiej: 'Chwyć gumę szerzej albo weź słabszą.',
    trudniej: 'Chwyć gumę węziej i zatrzymaj ją 2 sekundy przy klatce.',
  },
  'martwy-ciag-z-guma': {
    jak: [
      'Sprawdź, czy guma nie jest naderwana. Stań na jej środku, stopy na szerokość bioder.',
      'Chwyć oba końce, ugnij lekko kolana i cofnij biodra. Plecy proste, guma już napięta.',
      'Z wydechem wciśnij pięty i wyprostuj biodra. Wracaj wolno.',
    ],
    blad: 'Robi się z tego przysiad albo zaokrąglają się plecy. Ruszają się biodra; kolana prawie stoją w miejscu.',
    latwiej: 'Weź słabszą gumę albo pochylaj się płycej.',
    trudniej: 'Chwyć gumę niżej albo weź mocniejszą.',
  },
  'unoszenie-tulowia': {
    jak: [
      'Połóż się na brzuchu, ręce wzdłuż ciała, wzrok w podłogę. Spnij pośladki.',
      'Z wydechem unieś klatkę o kilka centymetrów. Stopy zostają na podłodze.',
      'Zatrzymaj się na sekundę lub dwie i wolno opuść.',
    ],
    blad: 'Zadzieranie głowy i wyginanie się jak najwyżej. Ruch jest mały. Gdy bolą plecy, przerwij.',
    latwiej: 'Unoś się niżej i pomagaj sobie dłońmi.',
    trudniej: 'Wyciągnij ręce w przód.',
  },
  deska: {
    jak: [
      'Oprzyj przedramiona, łokcie pod barkami. Wyprostuj nogi i oprzyj się na palcach stóp.',
      'Napnij brzuch, pośladki i uda. Ciało tworzy linię od głowy do pięt.',
      'Patrz w podłogę i oddychaj spokojnie przez całą serię.',
    ],
    blad: 'Biodra opadają i czujesz dół pleców. Unieś je do linii, a gdy nie dajesz rady, skończ serię.',
    latwiej: 'Oprzyj kolana o podłogę.',
    trudniej: 'Dodaj 5–10 sekund albo unoś na zmianę po jednej stopie.',
  },
  brzuszki: {
    jak: [
      'Połóż się na plecach, kolana zgięte, dłonie na udach.',
      'Z wydechem suń dłonie w stronę kolan i oderwij łopatki od podłogi. Dół pleców leży.',
      'Zatrzymaj się na chwilę i wolno opuść.',
    ],
    blad: 'Szarpanie i ciągnięcie głową. Patrz na uda i trzymaj odstęp między brodą a klatką.',
    latwiej: 'Suń dłonie tylko do połowy ud.',
    trudniej: 'Skrzyżuj ręce na klatce i opuszczaj przez 3 sekundy.',
  },
  'ptak-pies': {
    jak: [
      'Uklęknij na czworakach: dłonie pod barkami, kolana pod biodrami. Napnij brzuch.',
      'Wyciągnij jedną rękę w przód i przeciwną nogę w tył, najwyżej do linii pleców.',
      'Zatrzymaj się na sekundę lub dwie i wróć. Każda zmiana to jedno powtórzenie.',
    ],
    blad: 'Biodra się skręcają, a dół pleców zapada. Unoś niżej i wolniej, jakby na plecach stała szklanka.',
    latwiej: 'Unoś samą nogę albo samą rękę.',
    trudniej: 'Trzymaj wyciągniętą rękę i nogę przez 5 sekund.',
  },
  'unoszenie-nog': {
    jak: [
      'Połóż się na plecach, dłonie przy biodrach. Dociśnij dół pleców do podłogi.',
      'Z wydechem unieś lekko ugięte nogi, aż będą prawie pionowo.',
      'Opuszczaj przez 2–3 sekundy i zatrzymaj, zanim plecy się oderwą.',
    ],
    blad: 'Plecy wyginają się przy opuszczaniu. Skróć ruch albo mocniej zegnij kolana.',
    latwiej: 'Zegnij kolana pod kątem prostym albo unoś po jednej nodze.',
    trudniej: 'Wyprostuj nogi i opuszczaj je przez 4 sekundy.',
  },
  wspinaczka: {
    jak: [
      'Ustaw się jak do pompki: dłonie pod barkami, ciało w linii, brzuch napięty.',
      'Przyciągnij jedno kolano do klatki, nie unosząc bioder.',
      'Zmień nogi. Zacznij wolno; każde kolano to jedno powtórzenie.',
    ],
    blad: 'Biodra idą w górę i podskakują. Zwolnij, aż ruszają się tylko nogi.',
    latwiej: 'Oprzyj dłonie o stabilny blat i rób kroki powoli.',
    trudniej: 'Przyspiesz, ale tylko dopóki biodra stoją w miejscu.',
  },
};
