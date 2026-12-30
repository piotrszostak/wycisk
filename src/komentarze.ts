// Komentarze leżą tu, a nie w ćwiczeniach, bo treść treningu trafia do zapisu na telefonie.
// Napisane własnymi słowami; źródła techniki są w docs/decyzje.md (2026-12-29).

import type { Miejsce } from './ludziki';

/** To, na co uważać; dwa miejsca tylko wtedy, gdy obu trzeba pilnować naraz. */
type Miejsca = readonly [Miejsce] | readonly [Miejsce, Miejsce];

export type Komentarz = {
  jak: readonly [string, string, string];
  /** Najczęstszy błąd i jak go poprawić. */
  blad: string;
  latwiej: string;
  trudniej: string;
  /** Co podświetlić na ludziku przy każdym kroku i przy błędzie. */
  miejsca: { jak: readonly [Miejsca, Miejsca, Miejsca]; blad: Miejsca };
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
    miejsca: {
      jak: [['brzuch'], ['biodra'], ['stopy']],
      blad: ['piety', 'kolana'],
    },
  },
  'przysiad-na-krzeslo': {
    jak: [
      'Stań tyłem do stabilnego krzesła, stopy trochę szerzej niż biodra. Napnij brzuch.',
      'Z wdechem cofnij biodra i usiądź lekko na brzegu. Ręce wyciągnij w przód.',
      'Z wydechem odepchnij się całymi stopami i wstań bez pomocy rąk.',
    ],
    blad: 'Opadanie na krzesło. Schodź równo i tylko dotknij siedziska, a krzesło dosuń do ściany, żeby nie odjechało.',
    latwiej: 'Połóż na krześle twardą poduszkę, żeby siadać wyżej.',
    trudniej: 'Dotknij krzesła i od razu wstań, bez siadania.',
    miejsca: {
      jak: [['brzuch'], ['biodra'], ['stopy']],
      blad: ['biodra'],
    },
  },
  'przysiad-wolny': {
    jak: [
      'Stań trochę szerzej niż biodra, palce stóp lekko na zewnątrz. Napnij brzuch.',
      'Z wdechem schodź przez 3 sekundy, licząc w myślach, aż uda będą mniej więcej poziomo.',
      'Z wydechem wstań w zwykłym tempie, odpychając się całymi stopami.',
    ],
    blad: 'Początek jest wolny, a końcówka to spadanie. Licz równo i nie odrywaj pięt.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['brzuch'], ['biodra'], ['stopy']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['brzuch'], ['lokcie'], ['rece']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['przednia-stopa'], ['tylne-kolano', 'przednia-pieta'], ['przednia-noga']],
      blad: ['stopy'],
    },
  },
  'wykroki-plytkie': {
    jak: [
      'Stań bokiem do ściany i oprzyj o nią dłoń. Zrób krok w przód.',
      'Opuść biodra pionowo, mniej więcej do połowy. Przednia pięta zostaje na ziemi.',
      'Odepchnij się przednią nogą i wróć. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Tułów leci w przód, bo krok jest za krótki. Zrób go dłuższy i schodź prosto w dół.',
    latwiej: 'Zrób płytszy ruch i oprzyj się mocniej.',
    trudniej: 'Schodź niżej, a ściany tylko dotykaj palcami.',
    miejsca: {
      jak: [['przednia-stopa'], ['przednia-pieta'], ['przednia-noga']],
      blad: ['tulow'],
    },
  },
  'wykroki-wolne': {
    jak: [
      'Stań prosto, stopy na szerokość bioder. Zrób długi krok w przód.',
      'Opuść biodra pionowo i zatrzymaj się na 2 sekundy, z tylnym kolanem tuż nad podłogą.',
      'Odepchnij się przednią nogą i wróć. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Tylne kolano opiera się o podłogę i nogi odpoczywają. Zatrzymaj je tuż nad nią i oddychaj.',
    latwiej: 'Gdy zabraknie sił, dokończ serię bez zatrzymywania.',
    trudniej: 'Schodź przez 3 sekundy, a dopiero potem się zatrzymaj.',
    miejsca: {
      jak: [['przednia-stopa'], ['tylne-kolano'], ['przednia-noga']],
      blad: ['tylne-kolano'],
    },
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
    miejsca: {
      jak: [['stopy'], ['biodra'], ['biodra']],
      blad: ['dol-plecow'],
    },
  },
  'most-biodrowy-niski': {
    jak: [
      'Połóż się na plecach, kolana zgięte, stopy na szerokość bioder, blisko pośladków.',
      'Z wydechem wciśnij pięty w podłogę i unieś biodra mniej więcej do połowy.',
      'Spnij pośladki na sekundę i wolno opuść biodra.',
    ],
    blad: 'Pracują plecy zamiast pośladków. Najpierw spnij pośladki, dopiero potem unoś biodra.',
    latwiej: 'Unieś biodra tylko trochę i od razu opuść.',
    trudniej: 'Unoś wyżej, aż kolana, biodra i barki będą w linii.',
    miejsca: {
      jak: [['stopy'], ['biodra'], ['biodra']],
      blad: ['biodra'],
    },
  },
  'most-na-jednej-nodze': {
    jak: [
      'Połóż się na plecach, kolana zgięte, stopy blisko pośladków. Unieś biodra do linii z barkami.',
      'Wyprostuj jedną nogę na sekundę. Biodra zostają na tej samej wysokości.',
      'Odstaw stopę i wolno opuść biodra. Potem druga noga; każde uniesienie to jedno powtórzenie.',
    ],
    blad: 'Biodro opada po stronie wyprostowanej nogi. Napnij brzuch i mocniej wciśnij drugą piętę.',
    latwiej: 'Oderwij stopę tylko trochę, bez prostowania nogi.',
    trudniej: 'Trzymaj wyprostowaną nogę przez 3 sekundy.',
    miejsca: {
      jak: [['biodra'], ['prostowana-noga'], ['biodra']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [
        ['dol-plecow'],
        ['wyciagana-dlon', 'prostowana-stopa'],
        ['wyciagana-dlon', 'prostowana-stopa'],
      ],
      blad: ['dol-plecow'],
    },
  },
  'martwy-robak-nogi': {
    jak: [
      'Połóż się na plecach, ręce pionowo w górę, kolana nad biodrami. Dociśnij dół pleców do podłogi.',
      'Z wydechem prostuj wolno jedną nogę tuż nad podłogą. Ręce zostają w górze.',
      'Wróć z wdechem i zmień nogę. Każda zmiana to jedno powtórzenie.',
    ],
    blad: 'Dół pleców odrywa się od podłogi. Prostuj nogę wyżej, tylko tak nisko, jak plecy leżą.',
    latwiej: 'Nie prostuj nogi, tylko dotknij piętą podłogi.',
    trudniej: 'Opuszczaj razem z nogą przeciwną rękę.',
    miejsca: {
      jak: [['dol-plecow'], ['prostowana-noga'], ['prostowana-noga']],
      blad: ['dol-plecow'],
    },
  },
  'martwy-robak-wolny': {
    jak: [
      'Połóż się na plecach, ręce pionowo w górę, kolana nad biodrami. Dociśnij dół pleców do podłogi.',
      'Z wydechem opuść jedną rękę za głowę i wyprostuj przeciwną nogę. Trzymaj tak 3 sekundy.',
      'Wróć z wdechem i zmień stronę. Każda zmiana to jedno powtórzenie.',
    ],
    blad: 'Wstrzymany oddech przy zatrzymaniu. Wypuszczaj powietrze powoli przez całe 3 sekundy.',
    latwiej: 'Zatrzymuj się tylko na sekundę.',
    trudniej: 'Zatrzymaj wyprostowaną rękę i nogę na 5 sekund.',
    miejsca: {
      jak: [
        ['dol-plecow'],
        ['wyciagana-dlon', 'prostowana-stopa'],
        ['wyciagana-dlon', 'prostowana-stopa'],
      ],
      blad: ['klatka'],
    },
  },
  'przysiad-z-hantlami': {
    jak: [
      'Stań trochę szerzej niż biodra, hantle po bokach. Barki w dół, brzuch napięty.',
      'Z wdechem cofnij biodra i zejdź, aż uda będą mniej więcej poziomo. Hantle opadają pionowo.',
      'Z wydechem odepchnij się całymi stopami i wstań.',
    ],
    blad: 'Hantle ciągną barki w dół i plecy się zaokrąglają. Unieś klatkę, a gdy to nie pomaga, weź lżejsze.',
    latwiej: 'Odłóż hantle albo trzymaj jeden oburącz przy klatce.',
    trudniej: 'Schodź przez 3 sekundy i zatrzymaj się na chwilę na dole.',
    miejsca: {
      jak: [['brzuch'], ['biodra'], ['stopy']],
      blad: ['klatka'],
    },
  },
  'przysiad-z-hantlami-wolny': {
    jak: [
      'Stań trochę szerzej niż biodra, hantle po bokach. Barki w dół, brzuch napięty.',
      'Z wdechem schodź przez 3 sekundy, licząc w myślach, aż uda będą mniej więcej poziomo.',
      'Z wydechem wstań w zwykłym tempie, odpychając się całymi stopami.',
    ],
    blad: 'Początek jest wolny, a końcówka to spadanie z ciężarem. Licz równo i nie odrywaj pięt.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['brzuch'], ['biodra'], ['stopy']],
      blad: ['biodra'],
    },
  },
  'wykroki-w-tyl-z-hantlami': {
    jak: [
      'Stań prosto, hantle po bokach, stopy na szerokość bioder.',
      'Zrób długi krok w tył i zejdź, aż tylne kolano będzie tuż nad podłogą.',
      'Wróć, odpychając się piętą przedniej nogi. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Odpychanie się tylną nogą. Trzymaj ciężar na przedniej stopie, tylna tylko pomaga w równowadze.',
    latwiej: 'Zrób to bez hantli albo schodź płycej.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['stopy'], ['tylne-kolano'], ['przednia-pieta']],
      blad: ['przednia-stopa'],
    },
  },
  'wykroki-w-tyl-z-hantlami-wolne': {
    jak: [
      'Stań prosto, hantle po bokach, stopy na szerokość bioder.',
      'Zrób długi krok w tył, zejdź tuż nad podłogę i zostań tam 2 sekundy.',
      'Wróć, odpychając się piętą przedniej nogi. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Tylne kolano odpoczywa na podłodze. Trzymaj je tuż nad nią, a ciężar na przedniej stopie.',
    latwiej: 'Gdy zabraknie sił, dokończ serię bez zatrzymania.',
    trudniej: 'Zostań na dole 3 sekundy.',
    miejsca: {
      jak: [['stopy'], ['tylne-kolano'], ['przednia-pieta']],
      blad: ['tylne-kolano'],
    },
  },
  'martwy-ciag-z-hantlami': {
    jak: [
      'Stań na szerokość bioder, hantle przed udami, kolana lekko ugięte.',
      'Z wdechem cofaj biodra, jakby zamykały drzwi za Tobą. Hantle prowadź tuż przy nogach.',
      'Gdy poczujesz ciągnięcie z tyłu ud, wciśnij pięty i z wydechem wyprostuj biodra.',
    ],
    blad: 'Robi się z tego przysiad albo zaokrąglają się plecy. Ruszają się biodra; kolana prawie stoją w miejscu.',
    latwiej: 'Zatrzymuj hantle na wysokości kolan.',
    trudniej: 'Opuszczaj hantle przez 3 sekundy.',
    miejsca: {
      jak: [['kolana'], ['biodra'], ['biodra']],
      blad: ['kolana', 'tulow'],
    },
  },
  'martwy-ciag-z-hantlami-wolny': {
    jak: [
      'Stań na szerokość bioder, hantle przed udami, kolana lekko ugięte.',
      'Z wdechem cofaj biodra przez 3 sekundy, licząc w myślach. Hantle prowadź tuż przy nogach.',
      'Gdy poczujesz ciągnięcie z tyłu ud, wciśnij pięty i z wydechem wyprostuj biodra.',
    ],
    blad: 'Hantle odjeżdżają od nóg i ciągną plecy w łuk. Prowadź je po udach i kończ ruch, zanim plecy się zaokrąglą.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole, z prostymi plecami.',
    miejsca: {
      jak: [['kolana'], ['biodra'], ['biodra']],
      blad: ['dlonie'],
    },
  },
  'most-biodrowy-z-hantlem': {
    jak: [
      'Połóż się na plecach, kolana zgięte. Hantel połóż na biodrach i trzymaj oburącz.',
      'Z wydechem wciśnij pięty i unieś biodra, aż kolana, biodra i barki będą w linii.',
      'Spnij pośladki na sekundę i wolno opuść biodra.',
    ],
    blad: 'Plecy wyginają się w łuk. Zatrzymaj się na prostej linii. Gdy hantel uwiera, podłóż ręcznik.',
    latwiej: 'Zrób to samo bez hantla.',
    trudniej: 'Trzymaj biodra w górze przez 3 sekundy.',
    miejsca: {
      jak: [['biodra'], ['biodra'], ['biodra']],
      blad: ['dol-plecow'],
    },
  },
  'krzeselko-przy-scianie': {
    jak: [
      'Oprzyj plecy o ścianę i wysuń stopy na około dwie długości stopy.',
      'Zjedź w dół, aż kolana będą zgięte mniej więcej pod kątem prostym, a golenie pionowe.',
      'Trzymaj całe plecy na ścianie i oddychaj spokojnie.',
    ],
    blad: 'Wstrzymany oddech i kolana przed palcami stóp. Wysuń stopy dalej i oddychaj równo.',
    latwiej: 'Usiądź wyżej albo skończ serię wcześniej.',
    trudniej: 'Odrywaj na zmianę po jednej stopie od podłogi.',
    miejsca: {
      jak: [['stopy'], ['kolana'], ['tulow']],
      blad: ['klatka', 'kolana'],
    },
  },
  'krzeselko-wysokie': {
    jak: [
      'Oprzyj plecy o ścianę i wysuń stopy na około dwie długości stopy.',
      'Zjedź w dół mniej więcej do połowy. Biodra zostają wyraźnie wyżej niż kolana.',
      'Trzymaj całe plecy na ścianie i oddychaj spokojnie.',
    ],
    blad: 'Odpychanie się dłońmi od ud. Oprzyj ręce luźno, żeby pracowały nogi.',
    latwiej: 'Usiądź jeszcze wyżej albo skończ serię wcześniej.',
    trudniej: 'Zjeżdżaj niżej, aż uda będą poziomo.',
    miejsca: {
      jak: [['stopy'], ['biodra'], ['tulow']],
      blad: ['dlonie'],
    },
  },
  'krzeselko-z-marszem': {
    jak: [
      'Oprzyj plecy o ścianę, wysuń stopy i zjedź w dół, aż uda będą poziomo.',
      'Oderwij jedną stopę o kilka centymetrów na 1–2 sekundy i odstaw ją.',
      'Zmień nogę i rób tak przez całą serię. Oddychaj spokojnie.',
    ],
    blad: 'Biodra przechylają się na jedną stronę. Przyciśnij całe plecy do ściany i unoś stopę niżej.',
    latwiej: 'Odrywaj same pięty, palce zostają na podłodze.',
    trudniej: 'Trzymaj każdą stopę w górze przez 5 sekund.',
    miejsca: {
      jak: [['uda'], ['unoszona-stopa'], ['unoszona-stopa']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['brzuch'], ['tylne-kolano'], ['przednia-pieta']],
      blad: ['przednia-pieta'],
    },
  },
  'wykroki-w-tyl-plytkie': {
    jak: [
      'Stań bokiem do ściany i oprzyj o nią dłoń, brzuch napięty.',
      'Zrób krok w tył i zejdź mniej więcej do połowy. Ciężar zostaje na przedniej nodze.',
      'Wróć, odpychając się piętą przedniej nogi. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Ciężar przechodzi na tylną nogę. Trzymaj go nad przednią stopą, a tylną tylko łap równowagę.',
    latwiej: 'Zrób płytszy ruch i oprzyj się mocniej.',
    trudniej: 'Schodź niżej, a ściany tylko dotykaj palcami.',
    miejsca: {
      jak: [['brzuch'], ['przednia-stopa'], ['przednia-pieta']],
      blad: ['przednia-stopa'],
    },
  },
  'wykroki-w-tyl-wolne': {
    jak: [
      'Stań prosto, stopy na szerokość bioder, brzuch napięty.',
      'Zrób długi krok w tył i zatrzymaj się na 2 sekundy, z tylnym kolanem tuż nad podłogą.',
      'Wróć, odpychając się piętą przedniej nogi. Zmień nogę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Tylne kolano opiera się o podłogę i nogi odpoczywają. Zatrzymaj je tuż nad nią i oddychaj.',
    latwiej: 'Gdy zabraknie sił, dokończ serię bez zatrzymywania.',
    trudniej: 'Schodź przez 3 sekundy, a dopiero potem się zatrzymaj.',
    miejsca: {
      jak: [['brzuch'], ['tylne-kolano'], ['przednia-pieta']],
      blad: ['tylne-kolano'],
    },
  },
  'przysiad-w-wykroku': {
    jak: [
      'Stań w długim rozkroku przód–tył, stopy na szerokość bioder, tylna na palcach. Stopy zostają w miejscu.',
      'Z wdechem opuść biodra pionowo, aż tylne kolano będzie tuż nad podłogą.',
      'Z wydechem wstań, wciskając przednią stopę w podłogę. W połowie serii zmień nogę.',
    ],
    blad: 'Przednia pięta się odrywa, a kolano ucieka do środka. Wydłuż rozkrok i kieruj kolano tam, gdzie palce stopy.',
    latwiej: 'Schodź płycej i trzymaj się ściany albo oparcia krzesła.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['stopy'], ['tylne-kolano'], ['przednia-stopa']],
      blad: ['przednia-pieta', 'przednie-kolano'],
    },
  },
  'przysiad-bulgarski': {
    jak: [
      'Dosuń stabilne krzesło albo kanapę do ściany. Stań tyłem i oprzyj na nim tylną stopę grzbietem w dół.',
      'Przednią stopę wysuń tak daleko, żeby pięta została na podłodze. Z wdechem opuść tylne kolano w dół.',
      'Z wydechem wstań, odpychając się całą przednią stopą. W połowie serii zmień nogę.',
    ],
    blad: 'Przednia stopa stoi za blisko i pięta się odrywa. Przesuń ją dalej od krzesła. Gdy boli kolano, przerwij.',
    latwiej: 'Schodź płycej i przytrzymuj się ściany albo oparcia drugiego krzesła.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['tylna-stopa'], ['tylne-kolano', 'przednia-pieta'], ['przednia-stopa']],
      blad: ['przednia-stopa'],
    },
  },
  'przysiad-bulgarski-z-hantlami': {
    jak: [
      'Krzesło albo kanapę dosuń do ściany. Z hantlami wzdłuż tułowia oprzyj na siedzisku grzbiet tylnej stopy.',
      'Przednią stopę wysuń tak, żeby pięta została na podłodze. Z wdechem opuść tylne kolano w dół.',
      'Z wydechem wstań, odpychając się całą przednią stopą. W połowie serii zmień nogę.',
    ],
    blad: 'Ciężar przechodzi na tylną nogę. Trzymaj go nad przednią stopą, tylna tylko pomaga w równowadze.',
    latwiej: 'Zrób to bez hantli i przytrzymuj się ściany.',
    trudniej: 'Schodź przez 3 sekundy.',
    miejsca: {
      jak: [['tylna-stopa'], ['tylne-kolano', 'przednia-pieta'], ['przednia-stopa']],
      blad: ['przednia-stopa'],
    },
  },
  'przysiad-bulgarski-wolny': {
    jak: [
      'Krzesło albo kanapę dosuń do ściany. Z hantlami wzdłuż tułowia oprzyj na siedzisku grzbiet tylnej stopy.',
      'Z wdechem opuszczaj tylne kolano przez 3 sekundy, licząc w myślach. Przednia pięta zostaje na podłodze.',
      'Z wydechem wstań w zwykłym tempie. W połowie serii zmień nogę.',
    ],
    blad: 'Początek jest wolny, a końcówka to spadanie z ciężarem. Licz równo i nie opieraj kolana o podłogę.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['tylna-stopa'], ['tylne-kolano', 'przednia-pieta'], ['biodra']],
      blad: ['tylne-kolano'],
    },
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
    miejsca: {
      jak: [['stopy'], ['kolana'], ['stopy']],
      blad: ['kolana'],
    },
  },
  'przysiad-sumo-plytki': {
    jak: [
      'Stań dużo szerzej niż barki, palce stóp skosem na zewnątrz.',
      'Z wdechem opuść biodra prosto w dół, mniej więcej do połowy zwykłego przysiadu.',
      'Z wydechem odepchnij się całymi stopami i spnij pośladki.',
    ],
    blad: 'Tułów pochyla się w przód. Trzymaj klatkę wysoko i kieruj kolana w stronę palców.',
    latwiej: 'Trzymaj się oparcia krzesła.',
    trudniej: 'Schodź coraz niżej, aż uda będą prawie poziomo.',
    miejsca: {
      jak: [['stopy'], ['biodra'], ['stopy']],
      blad: ['tulow'],
    },
  },
  'przysiad-sumo-wolny': {
    jak: [
      'Stań dużo szerzej niż barki, palce stóp skosem na zewnątrz.',
      'Z wdechem opuszczaj biodra prosto w dół przez 3 sekundy, licząc w myślach.',
      'Z wydechem wstań w zwykłym tempie i spnij pośladki.',
    ],
    blad: 'Kolana schodzą się do środka, gdy nogi się męczą. Pchaj je na zewnątrz przez całe 3 sekundy.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj się na 2 sekundy na dole.',
    miejsca: {
      jak: [['stopy'], ['biodra'], ['biodra']],
      blad: ['kolana'],
    },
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
    miejsca: {
      jak: [['stopy'], ['biodra'], ['stopy']],
      blad: ['kolana'],
    },
  },
  'wykroki-w-bok-krotkie': {
    jak: [
      'Stań na szerokość bioder, palce stóp w przód. Zrób mały krok w bok.',
      'Cofnij lekko biodra nad nogę, którą robisz krok. Obie pięty zostają na ziemi.',
      'Odepchnij się i wróć do środka. Zmień stronę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Pochylanie tułowia zamiast cofania bioder. Patrz przed siebie i usiądź lekko w tył.',
    latwiej: 'Trzymaj się oparcia krzesła, które stoi przed Tobą.',
    trudniej: 'Wydłużaj krok i schodź coraz niżej.',
    miejsca: {
      jak: [['stopy'], ['biodra'], ['stopy']],
      blad: ['tulow'],
    },
  },
  'wykroki-w-bok-wolne': {
    jak: [
      'Stań na szerokość bioder, palce stóp w przód. Zrób krok w bok.',
      'Cofnij biodra nad nogę, którą robisz krok, i zatrzymaj się na 2 sekundy. Druga noga prawie prosta.',
      'Odepchnij się i wróć do środka. Zmień stronę; każdy krok to jedno powtórzenie.',
    ],
    blad: 'Kolano ucieka do środka, gdy stoisz na dole. Trzymaj je nad stopą albo skróć krok.',
    latwiej: 'Gdy zabraknie sił, dokończ serię bez zatrzymywania.',
    trudniej: 'Schodź przez 3 sekundy, a dopiero potem się zatrzymaj.',
    miejsca: {
      jak: [['stopy'], ['biodra'], ['stopy']],
      blad: ['kolana'],
    },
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
    miejsca: {
      jak: [['stopy'], ['piety'], ['piety']],
      blad: ['piety'],
    },
  },
  'wspiecia-przy-scianie': {
    jak: [
      'Stań przodem do ściany i oprzyj o nią dłonie. Stopy na szerokość bioder.',
      'Z wydechem unieś pięty jak najwyżej. Naciskaj też dużym palcem.',
      'Zatrzymaj się na sekundę na górze i opuszczaj pięty przez 2–3 sekundy.',
    ],
    blad: 'Opieranie się całym ciężarem o ścianę. Dłonie pomagają tylko w równowadze.',
    latwiej: 'Unoś pięty niżej.',
    trudniej: 'Dotykaj ściany samymi palcami.',
    miejsca: {
      jak: [['dlonie'], ['piety'], ['piety']],
      blad: ['dlonie'],
    },
  },
  'wspiecia-jednonoz': {
    jak: [
      'Stań przodem do ściany, oprzyj o nią dłonie i unieś jedną stopę.',
      'Z wydechem unieś piętę jak najwyżej. Naciskaj też dużym palcem.',
      'Zatrzymaj się na sekundę i opuszczaj przez 2–3 sekundy. W połowie serii zmień nogę.',
    ],
    blad: 'Pięta idzie coraz niżej z każdym powtórzeniem. Zwolnij albo pomóż sobie dłońmi.',
    latwiej: 'Dotykaj podłogi palcami drugiej stopy.',
    trudniej: 'Opuszczaj piętę przez 4 sekundy.',
    miejsca: {
      jak: [['unoszona-stopa'], ['przednia-pieta'], ['przednia-pieta']],
      blad: ['przednia-pieta'],
    },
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
    miejsca: {
      jak: [['brzuch'], ['lokcie'], ['rece']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['stopy'], ['lokcie'], ['rece']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['brzuch'], ['klatka'], ['rece']],
      blad: ['klatka'],
    },
  },
  'wyciskanie-nad-glowe': {
    jak: [
      'Stań na szerokość bioder, hantle przy barkach, łokcie pod dłońmi. Napnij brzuch i pośladki.',
      'Z wydechem wypchnij hantle w górę, aż ręce będą prawie proste.',
      'Opuszczaj trochę wolniej, z powrotem na wysokość barków.',
    ],
    blad: 'Plecy odchylają się w tył. Ściągnij żebra w dół, a gdy to nie pomaga, weź lżejsze hantle.',
    latwiej: 'Wyciskaj raz jedną, raz drugą ręką albo usiądź na krześle z oparciem.',
    trudniej: 'Opuszczaj hantle przez 3 sekundy, bez odchylania pleców.',
    miejsca: {
      jak: [['brzuch'], ['rece'], ['rece']],
      blad: ['tulow'],
    },
  },
  'wyciskanie-nad-glowe-wolne': {
    jak: [
      'Stań na szerokość bioder, hantle przy barkach, łokcie pod dłońmi. Napnij brzuch i pośladki.',
      'Z wydechem wypchnij hantle w górę, aż ręce będą prawie proste.',
      'Opuszczaj przez 3 sekundy, licząc w myślach, z powrotem na wysokość barków.',
    ],
    blad: 'Przy wolnym opuszczaniu plecy odchylają się w tył. Ściągnij żebra w dół i trzymaj pośladki napięte.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj hantle na 2 sekundy przy barkach, bez opierania.',
    miejsca: {
      jak: [['brzuch'], ['rece'], ['rece']],
      blad: ['tulow'],
    },
  },
  'wyciskanie-nad-glowe-oburacz': {
    jak: [
      'Stań na szerokość bioder, jeden hantel oburącz przed klatką, łokcie w dole. Napnij brzuch.',
      'Z wydechem wypchnij hantel nad głowę, aż ręce będą prawie proste.',
      'Opuszczaj trochę wolniej, z powrotem przed klatkę.',
    ],
    blad: 'Plecy odchylają się w tył. Ściągnij żebra w dół, napnij pośladki i prowadź hantel blisko twarzy.',
    latwiej: 'Usiądź na krześle z oparciem.',
    trudniej: 'Opuszczaj hantel przez 3 sekundy, bez odchylania pleców.',
    miejsca: {
      jak: [['brzuch'], ['rece'], ['rece']],
      blad: ['tulow'],
    },
  },
  'wyciskanie-na-podlodze': {
    jak: [
      'Połóż się na plecach, kolana zgięte, hantle nad klatką. Ściągnij łopatki do tyłu.',
      'Z wdechem opuszczaj łokcie skosem od tułowia, aż ramiona lekko dotkną podłogi.',
      'Zatrzymaj się na sekundę i z wydechem wypchnij hantle w górę.',
    ],
    blad: 'Łokcie idą prosto na boki albo odbijają się od podłogi. Trzymaj je w połowie drogi do tułowia.',
    latwiej: 'Obróć dłonie do siebie albo weź lżejsze hantle.',
    trudniej: 'Opuszczaj hantle przez 3 sekundy.',
    miejsca: {
      jak: [['barki'], ['lokcie'], ['rece']],
      blad: ['lokcie'],
    },
  },
  'wyciskanie-na-podlodze-wolne': {
    jak: [
      'Połóż się na plecach, kolana zgięte, hantle nad klatką. Ściągnij łopatki do tyłu.',
      'Z wdechem opuszczaj łokcie przez 3 sekundy, skosem od tułowia, aż ramiona lekko dotkną podłogi.',
      'Zatrzymaj się na sekundę i z wydechem wypchnij hantle w górę.',
    ],
    blad: 'Pod koniec łokcie spadają na podłogę. Licz równo do trzech i dotknij jej lekko.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj łokcie na 2 sekundy tuż nad podłogą.',
    miejsca: {
      jak: [['barki'], ['lokcie'], ['rece']],
      blad: ['lokcie'],
    },
  },
  'wyciskanie-na-podlodze-oburacz': {
    jak: [
      'Połóż się na plecach, kolana zgięte, jeden hantel oburącz nad klatką. Ściągnij łopatki do tyłu.',
      'Z wdechem opuszczaj hantel nad klatkę, aż ramiona lekko dotkną podłogi.',
      'Zatrzymaj się na sekundę i z wydechem wypchnij hantel w górę.',
    ],
    blad: 'Łokcie odbijają się od podłogi, a hantel wędruje nad twarz. Prowadź go prosto nad klatką.',
    latwiej: 'Gdy zabraknie sił, opuszczaj hantel płycej.',
    trudniej: 'Opuszczaj hantel przez 3 sekundy.',
    miejsca: {
      jak: [['barki'], ['lokcie'], ['rece']],
      blad: ['lokcie', 'dlonie'],
    },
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
    miejsca: {
      jak: [['barki'], ['lokcie'], ['rece']],
      blad: ['barki'],
    },
  },
  'unoszenie-hantli-bokiem-wolne': {
    jak: [
      'Stań prosto, hantle po bokach, łokcie lekko ugięte. Barki w dół.',
      'Z wydechem unieś ręce na boki, najwyżej do wysokości barków, i zostań tam 2 sekundy.',
      'Z wdechem opuszczaj wolno, bez opadania rąk.',
    ],
    blad: 'W zatrzymaniu barki idą do uszu, a tułów się odchyla. Opuść barki i trzymaj ręce trochę niżej.',
    latwiej: 'Gdy zabraknie sił, dokończ serię bez zatrzymania.',
    trudniej: 'Po zatrzymaniu opuszczaj ręce przez 3 sekundy.',
    miejsca: {
      jak: [['barki'], ['rece'], ['rece']],
      blad: ['barki'],
    },
  },
  'wyprost-ramion-w-gore': {
    jak: [
      'Stań prosto i trzymaj jeden hantel oburącz nad głową. Napnij brzuch.',
      'Z wdechem zegnij łokcie i opuść hantel za głowę. Ramiona zostają przy głowie.',
      'Z wydechem wyprostuj ręce w górę.',
    ],
    blad: 'Łokcie rozjeżdżają się na boki, a plecy wyginają. Weź lżejszy hantel i ściągnij żebra w dół.',
    latwiej: 'Usiądź na krześle z oparciem i opuszczaj hantel płycej.',
    trudniej: 'Opuszczaj hantel przez 3 sekundy.',
    miejsca: {
      jak: [['brzuch'], ['lokcie'], ['rece']],
      blad: ['lokcie', 'tulow'],
    },
  },
  'wyprost-ramion-w-gore-wolny': {
    jak: [
      'Stań prosto i trzymaj jeden hantel oburącz nad głową. Napnij brzuch.',
      'Z wdechem zginaj łokcie przez 3 sekundy, licząc w myślach, aż hantel będzie za głową.',
      'Z wydechem wyprostuj ręce w górę w zwykłym tempie.',
    ],
    blad: 'Pod koniec hantel spada za głowę, a plecy się wyginają. Licz równo i ściągnij żebra w dół.',
    latwiej: 'Gdy zabraknie sił, dokończ serię w zwykłym tempie.',
    trudniej: 'Zatrzymaj hantel na 2 sekundy za głową.',
    miejsca: {
      jak: [['brzuch'], ['lokcie'], ['rece']],
      blad: ['dlonie', 'tulow'],
    },
  },
  'wioslowanie-guma': {
    jak: [
      'Sprawdź, czy guma nie jest naderwana. Usiądź, kolana lekko ugięte, guma owinięta o stopy.',
      'Z wydechem ciągnij dłonie do pasa. Łokcie idą blisko ciała w tył, łopatki do siebie.',
      'Zatrzymaj się na sekundę i wolno wyprostuj ręce.',
    ],
    blad: 'Odchylanie się i zaokrąglone plecy. Siedź prosto; ruszają się tylko ręce i łopatki.',
    latwiej: 'Weź słabszą gumę albo chwyć ją dalej od stóp.',
    trudniej: 'Chwyć gumę bliżej stóp i zatrzymaj łokcie z tyłu na 2 sekundy.',
    miejsca: {
      jak: [['stopy'], ['lokcie'], ['rece']],
      blad: ['tulow'],
    },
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
    miejsca: {
      jak: [['rece'], ['barki'], ['rece']],
      blad: ['barki', 'lokcie'],
    },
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
    miejsca: {
      jak: [['dlonie'], ['lokcie'], ['rece']],
      blad: ['barki', 'dlonie'],
    },
  },
  'martwy-ciag-z-guma': {
    jak: [
      'Sprawdź, czy guma nie jest naderwana. Stań na jej środku, stopy na szerokość bioder.',
      'Chwyć oba końce, ugnij lekko kolana i cofnij biodra. Plecy proste, guma już napięta.',
      'Z wydechem wciśnij pięty i wyprostuj biodra. Wracaj wolno.',
    ],
    blad: 'Robi się z tego przysiad albo zaokrąglają się plecy. Ruszają się biodra; kolana prawie stoją w miejscu.',
    latwiej: 'Weź słabszą gumę albo pochylaj się płycej.',
    trudniej: 'Chwyć gumę niżej i wracaj przez 3 sekundy.',
    miejsca: {
      jak: [['stopy'], ['tulow'], ['biodra']],
      blad: ['kolana', 'tulow'],
    },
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
    miejsca: {
      jak: [['biodra'], ['klatka'], ['klatka']],
      blad: ['glowa', 'dol-plecow'],
    },
  },
  'unoszenie-tulowia-latwe': {
    jak: [
      'Połóż się na brzuchu, dłonie na podłodze obok barków, wzrok w podłogę. Spnij pośladki.',
      'Z wydechem unieś klatkę o kilka centymetrów. Dłonie tylko lekko pomagają.',
      'Zatrzymaj się na sekundę lub dwie i wolno opuść.',
    ],
    blad: 'Wypychanie się rękami jak w pompce. Ruch jest mały. Gdy bolą plecy, przerwij.',
    latwiej: 'Unieś tylko głowę i barki.',
    trudniej: 'Na górze oderwij na chwilę dłonie od podłogi.',
    miejsca: {
      jak: [['biodra'], ['klatka'], ['klatka']],
      blad: ['rece'],
    },
  },
  'unoszenie-tulowia-rece-w-przod': {
    jak: [
      'Połóż się na brzuchu, ręce wyciągnięte w przód, wzrok w podłogę. Spnij pośladki.',
      'Z wydechem unieś klatkę i ręce o kilka centymetrów. Stopy zostają na podłodze.',
      'Zatrzymaj się na sekundę lub dwie i wolno opuść.',
    ],
    blad: 'Ręce idą wyżej niż głowa, a plecy mocno się wyginają. Unoś niżej. Gdy bolą plecy, przerwij.',
    latwiej: 'Zegnij łokcie i trzymaj dłonie przy uszach.',
    trudniej: 'Zatrzymaj się na 3 sekundy na górze.',
    miejsca: {
      jak: [['biodra'], ['klatka'], ['klatka']],
      blad: ['dlonie', 'dol-plecow'],
    },
  },
  deska: {
    jak: [
      'Oprzyj przedramiona, łokcie pod barkami. Wyprostuj nogi i oprzyj się na palcach stóp.',
      'Napnij brzuch, pośladki i uda. Ciało tworzy linię od głowy do pięt.',
      'Patrz w podłogę i oddychaj spokojnie przez całą serię.',
    ],
    blad: 'Biodra opadają i czujesz dół pleców. Unieś je do linii, a gdy nie dajesz rady, skończ serię.',
    latwiej: 'Oprzyj kolana o podłogę.',
    trudniej: 'Unoś na zmianę po jednej stopie.',
    miejsca: {
      jak: [['lokcie'], ['brzuch'], ['klatka']],
      blad: ['biodra'],
    },
  },
  'deska-na-kolanach': {
    jak: [
      'Oprzyj przedramiona, łokcie pod barkami, i kolana. Kolana cofnij za biodra.',
      'Napnij brzuch i pośladki. Ciało tworzy linię od głowy do kolan.',
      'Patrz w podłogę i oddychaj spokojnie przez całą serię.',
    ],
    blad: 'Biodra zostają w górze jak na czworakach. Opuść je do linii i cofnij kolana.',
    latwiej: 'Skończ serię wcześniej albo oprzyj przedramiona wyżej, na stabilnej kanapie.',
    trudniej: 'Na kilka sekund unieś kolana do zwykłej deski.',
    miejsca: {
      jak: [['kolana'], ['brzuch'], ['klatka']],
      blad: ['biodra'],
    },
  },
  'deska-z-unoszeniem-stop': {
    jak: [
      'Oprzyj przedramiona, łokcie pod barkami. Wyprostuj nogi, stopy na szerokość bioder.',
      'Napnij brzuch i pośladki. Unieś jedną stopę o kilka centymetrów na 1–2 sekundy.',
      'Odstaw ją i zmień nogę. Rób tak przez całą serię i oddychaj spokojnie.',
    ],
    blad: 'Biodra kołyszą się albo opadają. Rozstaw stopy szerzej i unoś je niżej.',
    latwiej: 'Rób przerwy w zwykłej desce między uniesieniami.',
    trudniej: 'Trzymaj każdą stopę w górze przez 5 sekund.',
    miejsca: {
      jak: [['lokcie'], ['unoszona-stopa'], ['unoszona-stopa']],
      blad: ['biodra'],
    },
  },
  'deska-bokiem-na-kolanach': {
    jak: [
      'Połóż się na boku, oprzyj na przedramieniu, łokieć pod barkiem. Zegnij kolana, jedno na drugim.',
      'Unieś biodra, aż ciało od kolan do głowy utworzy linię. Napnij brzuch i pośladki.',
      'Trzymaj i oddychaj spokojnie. W połowie czasu, na sygnał, przejdź na drugi bok.',
    ],
    blad: 'Biodra opadają albo uciekają w tył. Wypchnij je w przód i w górę. Gdy boli bark, przerwij.',
    latwiej: 'Opuść biodra na chwilę, odetchnij i unieś je znowu.',
    trudniej: 'Wyprostuj górną nogę i oprzyj jej stopę o podłogę.',
    miejsca: {
      jak: [['oparty-lokiec'], ['biodra'], ['klatka']],
      blad: ['biodra'],
    },
  },
  'deska-bokiem': {
    jak: [
      'Połóż się na boku, oprzyj na przedramieniu, łokieć pod barkiem. Wyprostuj nogi, stopa na stopie.',
      'Unieś biodra, aż ciało od stóp do głowy utworzy linię. Napnij brzuch i pośladki.',
      'Trzymaj i oddychaj spokojnie. W połowie czasu, na sygnał, przejdź na drugi bok.',
    ],
    blad: 'Biodra opadają, a górny bark leci w przód. Unieś biodra i ustaw bark nad barkiem. Gdy boli bark, przerwij.',
    latwiej: 'Postaw jedną stopę przed drugą albo oprzyj kolana o podłogę.',
    trudniej: 'Unieś górną rękę pionowo i nie trać linii ciała.',
    miejsca: {
      jak: [['oparty-lokiec'], ['biodra'], ['klatka']],
      blad: ['biodra', 'barki'],
    },
  },
  'deska-bokiem-z-noga': {
    jak: [
      'Połóż się na boku, oprzyj na przedramieniu, łokieć pod barkiem. Wyprostuj nogi, stopa na stopie.',
      'Unieś biodra do linii od stóp do głowy. Unoś i opuszczaj górną nogę, nie ruszając bioder.',
      'Oddychaj spokojnie. W połowie czasu, na sygnał, przejdź na drugi bok.',
    ],
    blad: 'Biodra opadają albo obracają się, gdy noga idzie w górę. Unoś ją niżej i wolniej. Gdy boli bark, przerwij.',
    latwiej: 'Między uniesieniami odkładaj górną nogę na dolną i odpocznij.',
    trudniej: 'Unieś też górną rękę pionowo w górę.',
    miejsca: {
      jak: [['oparty-lokiec'], ['unoszona-noga'], ['klatka']],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['dlonie'], ['dol-plecow'], ['barki']],
      blad: ['glowa'],
    },
  },
  'brzuszki-plytkie': {
    jak: [
      'Połóż się na plecach, kolana zgięte, dłonie na udach.',
      'Z wydechem suń dłonie do połowy ud i unieś głowę z barkami. Dół pleców leży.',
      'Zatrzymaj się na chwilę i wolno opuść.',
    ],
    blad: 'Broda przyciśnięta do klatki. Patrz na uda i zostaw między brodą a klatką odstęp na pięść.',
    latwiej: 'Zatrzymuj ruch, gdy tylko barki się oderwą.',
    trudniej: 'Suń dłonie dalej, aż do kolan.',
    miejsca: {
      jak: [['dlonie'], ['dol-plecow'], ['barki']],
      blad: ['glowa'],
    },
  },
  'brzuszki-wolne': {
    jak: [
      'Połóż się na plecach, kolana zgięte, ręce skrzyżowane na klatce.',
      'Z wydechem unieś głowę i łopatki. Dół pleców leży na podłodze.',
      'Opuszczaj przez 3 sekundy, licząc w myślach.',
    ],
    blad: 'Zamach rękami albo głową. Ręce leżą na klatce, a ruch zaczyna brzuch.',
    latwiej: 'Gdy zabraknie sił, dokończ serię z dłońmi na udach.',
    trudniej: 'Zatrzymaj się na 2 sekundy na górze.',
    miejsca: {
      jak: [['dlonie'], ['dol-plecow'], ['barki']],
      blad: ['brzuch'],
    },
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
    miejsca: {
      jak: [
        ['brzuch'],
        ['wyciagana-dlon', 'prostowana-stopa'],
        ['wyciagana-dlon', 'prostowana-stopa'],
      ],
      blad: ['dol-plecow'],
    },
  },
  'ptak-pies-nogi': {
    jak: [
      'Uklęknij na czworakach: dłonie pod barkami, kolana pod biodrami. Napnij brzuch.',
      'Wyciągnij jedną nogę w tył, najwyżej do linii pleców. Obie dłonie zostają na podłodze.',
      'Zatrzymaj się na sekundę lub dwie i wróć. Każda zmiana to jedno powtórzenie.',
    ],
    blad: 'Noga idzie za wysoko i dół pleców się zapada. Zatrzymaj ją na wysokości bioder.',
    latwiej: 'Wysuń nogę w tył, ale palce zostaw na podłodze.',
    trudniej: 'Wyciągaj razem z nogą przeciwną rękę.',
    miejsca: {
      jak: [['brzuch'], ['unoszona-noga'], ['unoszona-noga']],
      blad: ['unoszona-noga'],
    },
  },
  'ptak-pies-wolny': {
    jak: [
      'Uklęknij na czworakach: dłonie pod barkami, kolana pod biodrami. Napnij brzuch.',
      'Wyciągnij jedną rękę w przód i przeciwną nogę w tył, najwyżej do linii pleców.',
      'Trzymaj 5 sekund, oddychając spokojnie, i wróć. Każda zmiana to jedno powtórzenie.',
    ],
    blad: 'Biodra skręcają się pod koniec zatrzymania. Unieś rękę i nogę niżej i patrz w podłogę.',
    latwiej: 'Zatrzymuj się tylko na 2 sekundy.',
    trudniej: 'Między powtórzeniami nie odstawiaj ręki i nogi, tylko zbliż łokieć do kolana.',
    miejsca: {
      jak: [
        ['brzuch'],
        ['wyciagana-dlon', 'prostowana-stopa'],
        ['wyciagana-dlon', 'prostowana-stopa'],
      ],
      blad: ['biodra'],
    },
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
    miejsca: {
      jak: [['dol-plecow'], ['nogi'], ['dol-plecow']],
      blad: ['dol-plecow'],
    },
  },
  'unoszenie-zgietych-nog': {
    jak: [
      'Połóż się na plecach, dłonie przy biodrach, kolana zgięte. Dociśnij dół pleców do podłogi.',
      'Z wydechem unieś zgięte nogi, aż kolana będą nad biodrami.',
      'Opuszczaj przez 2–3 sekundy, aż pięty lekko dotkną podłogi.',
    ],
    blad: 'Nogi idą w górę zamachem. Zwolnij i zacznij ruch od napięcia brzucha.',
    latwiej: 'Unoś po jednej nodze.',
    trudniej: 'Prostuj kolana trochę bardziej przy opuszczaniu.',
    miejsca: {
      jak: [['dol-plecow'], ['kolana'], ['piety']],
      blad: ['brzuch'],
    },
  },
  'unoszenie-prostych-nog': {
    jak: [
      'Połóż się na plecach, dłonie przy biodrach, nogi proste. Dociśnij dół pleców do podłogi.',
      'Z wydechem unieś proste nogi, aż będą prawie pionowo.',
      'Opuszczaj przez 4 sekundy i zatrzymaj, zanim plecy się oderwą.',
    ],
    blad: 'Plecy wyginają się pod koniec opuszczania. Zatrzymuj nogi wyżej albo lekko ugnij kolana.',
    latwiej: 'Gdy zabraknie sił, dokończ serię z ugiętymi kolanami.',
    trudniej: 'Zatrzymaj nogi na 2 sekundy w najniższym miejscu.',
    miejsca: {
      jak: [['dol-plecow'], ['nogi'], ['dol-plecow']],
      blad: ['dol-plecow'],
    },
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
    miejsca: {
      jak: [['brzuch'], ['przednie-kolano', 'biodra'], ['przednie-kolano']],
      blad: ['biodra'],
    },
  },
  'wspinaczka-przy-blacie': {
    jak: [
      'Oprzyj dłonie na brzegu stabilnego blatu i cofnij stopy, aż ciało będzie w linii. Napnij brzuch.',
      'Przyciągnij wolno jedno kolano w stronę klatki, nie unosząc bioder.',
      'Odstaw stopę i zmień nogę. Każde kolano to jedno powtórzenie.',
    ],
    blad: 'Biodra idą w górę albo w tył. Trzymaj linię, a blat sprawdź, zanim się oprzesz.',
    latwiej: 'Podejdź stopami bliżej blatu.',
    trudniej: 'Cofnij stopy albo zatrzymaj kolano na sekundę.',
    miejsca: {
      jak: [['brzuch'], ['przednie-kolano', 'biodra'], ['przednie-kolano']],
      blad: ['biodra'],
    },
  },
  'wspinaczka-szybka': {
    jak: [
      'Ustaw się jak do pompki: dłonie pod barkami, ciało w linii, brzuch napięty.',
      'Przyciągnij jedno kolano do klatki, a potem zmień nogi jednym szybkim ruchem.',
      'Oddychaj równo i trzymaj stałe tempo. Każde kolano to jedno powtórzenie.',
    ],
    blad: 'Biodra podskakują razem z nogami. Zwolnij, aż znowu ruszają się tylko nogi.',
    latwiej: 'Zwolnij albo dostawiaj stopy bez podskoku.',
    trudniej: 'Przyciągaj kolana dalej, w tym samym tempie.',
    miejsca: {
      jak: [['brzuch'], ['przednie-kolano'], ['klatka']],
      blad: ['biodra'],
    },
  },
  'rozgrzewka-marsz': {
    jak: [
      'Stań prosto, stopy na szerokość bioder. Ugnij łokcie i zwiń dłonie w luźne pięści.',
      'Maszeruj w miejscu. Gdy unosisz lewą nogę, w przód idzie prawa ręka, i odwrotnie.',
      'Po chwili rób też po kilka kroków w przód i w tył. Oddychaj spokojnie.',
    ],
    blad: 'Szuranie stopami i sztywne ręce. Odrywaj całe stopy od podłogi i rozluźnij barki.',
    latwiej: 'Unoś stopy niżej i trzymaj się jedną ręką oparcia krzesła.',
    trudniej: 'Unoś kolana trochę wyżej i maszeruj żywiej, ale tak, żeby dało się swobodnie mówić.',
    miejsca: {
      jak: [['lokcie'], ['unoszona-stopa', 'wyciagana-dlon'], ['stopy']],
      blad: ['stopy', 'barki'],
    },
  },
  'rozgrzewka-piety': {
    jak: [
      'Stań prosto, ręce luźno wzdłuż ciała. Ugnij lekko nogę, na której stoisz.',
      'Drugą nogę wysuń energicznie przed siebie i oprzyj piętę o podłogę. Palce stopy zadrzyj.',
      'Wróć i zmień nogę. Rób mniej więcej jeden ruch na sekundę i oddychaj równo.',
    ],
    blad: 'Tułów odchyla się w tył, a noga, na której stoisz, sztywnieje. Stój prosto i ugnij ją lekko.',
    latwiej: 'Wysuwaj piętę bliżej i wolniej, z dłonią na ścianie albo oparciu krzesła.',
    trudniej: 'Wysuwaj piętę trochę dalej, w tym samym tempie.',
    miejsca: {
      jak: [['tylne-kolano'], ['przednia-pieta'], ['przednia-noga']],
      blad: ['tulow', 'tylne-kolano'],
    },
  },
  'rozgrzewka-kolana': {
    jak: [
      'Stań prosto i napnij brzuch. Nogę, na której stoisz, trzymaj lekko ugiętą.',
      'Unieś drugie kolano przed siebie i dotknij go ręką z przeciwnej strony. Plecy zostają proste.',
      'Odstaw stopę i zmień nogę. Rób mniej więcej jeden ruch na sekundę i oddychaj równo.',
    ],
    blad: 'Garbienie się, żeby dosięgnąć kolana. Stój prosto; to kolano idzie do ręki, a nie ręka do kolana.',
    latwiej: 'Unoś kolana niżej, bez dotykania ich, i trzymaj się ściany albo oparcia krzesła.',
    trudniej: 'Unoś kolana trochę wyżej, najwyżej do wysokości bioder.',
    miejsca: {
      jak: [['tylne-kolano'], ['przednie-kolano'], ['przednie-kolano']],
      blad: ['tulow'],
    },
  },
  'rozgrzewka-barki': {
    jak: [
      'Maszeruj w miejscu przez cały czas. Ręce zwisają luźno wzdłuż ciała.',
      'Zatocz barkami 5 spokojnych kół w przód, a potem 5 w tył.',
      'Powtórz całość jeszcze raz. Gdy zostanie czas, maszeruj dalej i oddychaj spokojnie.',
    ],
    blad: 'Kręcenie całymi rękami i kiwanie głową. Ruszaj samymi barkami, a głowę trzymaj w miejscu.',
    latwiej: 'Zataczaj mniejsze koła, a gdy trudno o równowagę, stój zamiast maszerować.',
    trudniej: 'Zataczaj większe koła, wolno i płynnie.',
    miejsca: {
      jak: [['rece'], ['barki'], ['barki']],
      blad: ['dlonie', 'glowa'],
    },
  },
  'rozgrzewka-ugiecia': {
    jak: [
      'Stań prosto, stopy na szerokość barków. Wyciągnij ręce przed siebie, na wysokość barków.',
      'Z wdechem ugnij kolana i opuść biodra o kilka centymetrów. Całe stopy zostają na podłodze.',
      'Z wydechem wstań i powtórz. Jedno ugięcie trwa około 3 sekund.',
    ],
    blad: 'Schodzenie nisko, jak w zwykłym przysiadzie. Tu ruch jest mały: 10 cm w dół to już koniec.',
    latwiej: 'Schodź jeszcze płycej i trzymaj się oparcia krzesła.',
    trudniej: 'Schodź przez 2 sekundy, ale nadal najwyżej 10 cm.',
    miejsca: {
      jak: [['rece'], ['stopy'], ['biodra']],
      blad: ['biodra'],
    },
  },
};
