import { element } from './lista';
import type { Cwiczenie, Opor, Rodzaj, Trening } from './treningi';
import type { Sesja, Zapis } from './zapis';

/** Ciężar jednego hantla albo guma, z którymi robi się ten stopień. */
type Obciazenie = { kg?: number; opor?: Opor };

/** Wersja ćwiczenia; pod jej `id` są ludzik i komentarz. */
type Wersja = Pick<Cwiczenie, 'id' | 'nazwa' | 'wskazowka'>;

type Stopien = Wersja &
  Obciazenie & {
    /** Krótko, do listy stopni w oknie ćwiczenia. */
    skrot: string;
    /** Góra zakresu, gdy inna niż na całej ścieżce. */
    do?: number;
  };

/** Stopnie od najłatwiejszego i zakres, w którym rośnie cel. */
export type Sciezka = { od: number; do: number; stopnie: readonly Stopien[] };

const POMPKI: Sciezka = {
  od: 8,
  do: 12,
  stopnie: [
    {
      id: 'pompki-przy-blacie',
      nazwa: 'Pompki przy blacie',
      wskazowka: 'dłonie na blacie, ciało w linii',
      skrot: 'przy blacie',
    },
    {
      id: 'pompki-na-kolanach',
      nazwa: 'Pompki na kolanach',
      wskazowka: 'ciało w linii od kolan do głowy',
      skrot: 'na kolanach',
    },
    {
      id: 'pompki',
      nazwa: 'Pompki',
      wskazowka: 'ciało w linii od pięt do głowy',
      skrot: 'zwykłe',
    },
    {
      id: 'pompki-wolne',
      nazwa: 'Wolne pompki',
      wskazowka: 'opuszczaj się przez 3 sekundy',
      skrot: 'wolne, 3 s w dół',
    },
  ],
};

const PRZYSIAD: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'przysiad-na-krzeslo',
      nazwa: 'Przysiad na krzesło',
      wskazowka: 'usiądź lekko, wstań bez pomocy rąk',
      skrot: 'na krzesło',
    },
    {
      id: 'przysiad',
      nazwa: 'Przysiad',
      wskazowka: 'plecy proste, kolana nad stopami',
      skrot: 'zwykły',
    },
    {
      id: 'przysiad-wolny',
      nazwa: 'Wolny przysiad',
      wskazowka: 'schodź przez 3 sekundy',
      skrot: 'wolny, 3 s w dół',
    },
  ],
};

const PRZYSIAD_SUMO: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'przysiad-sumo-plytki',
      nazwa: 'Płytki przysiad sumo',
      wskazowka: 'zejdź tylko do połowy',
      skrot: 'płytko',
    },
    {
      id: 'przysiad-sumo',
      nazwa: 'Przysiad sumo',
      wskazowka: 'stopy szeroko, palce na zewnątrz',
      skrot: 'zwykły',
    },
    {
      id: 'przysiad-sumo-wolny',
      nazwa: 'Wolny przysiad sumo',
      wskazowka: 'schodź przez 3 sekundy',
      skrot: 'wolny, 3 s w dół',
    },
  ],
};

const WYKROKI: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'wykroki-plytkie',
      nazwa: 'Płytkie wykroki',
      wskazowka: 'ręka na ścianie; licz każdy krok',
      skrot: 'płytko, przy ścianie',
    },
    {
      id: 'wykroki-naprzemienne',
      nazwa: 'Wykroki naprzemienne',
      wskazowka: 'raz lewa, raz prawa noga; licz każdy krok',
      skrot: 'zwykłe',
    },
    {
      id: 'wykroki-wolne',
      nazwa: 'Wolne wykroki',
      wskazowka: '2 sekundy na dole; licz każdy krok',
      skrot: '2 s na dole',
    },
  ],
};

const WYKROKI_W_TYL: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'wykroki-w-tyl-plytkie',
      nazwa: 'Płytkie wykroki w tył',
      wskazowka: 'ręka na ścianie; licz każdy krok',
      skrot: 'płytko, przy ścianie',
    },
    {
      id: 'wykroki-w-tyl',
      nazwa: 'Wykroki w tył',
      wskazowka: 'na zmianę nogi; licz każdy krok',
      skrot: 'zwykłe',
    },
    {
      id: 'wykroki-w-tyl-wolne',
      nazwa: 'Wolne wykroki w tył',
      wskazowka: '2 sekundy na dole; licz każdy krok',
      skrot: '2 s na dole',
    },
  ],
};

const WYKROKI_W_BOK: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'wykroki-w-bok-krotkie',
      nazwa: 'Krótkie wykroki w bok',
      wskazowka: 'mały krok, raz w prawo, raz w lewo',
      skrot: 'mały krok',
    },
    {
      id: 'wykroki-w-bok',
      nazwa: 'Wykroki w bok',
      wskazowka: 'raz w prawo, raz w lewo',
      skrot: 'zwykłe',
    },
    {
      id: 'wykroki-w-bok-wolne',
      nazwa: 'Wolne wykroki w bok',
      wskazowka: '2 sekundy na dole; licz każdy krok',
      skrot: '2 s na dole',
    },
  ],
};

const MOST: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'most-biodrowy-niski',
      nazwa: 'Niski most biodrowy',
      wskazowka: 'unieś biodra tylko do połowy',
      skrot: 'do połowy',
    },
    {
      id: 'most-biodrowy',
      nazwa: 'Most biodrowy',
      wskazowka: 'biodra w górę, na szczycie spnij pośladki',
      skrot: 'zwykły',
    },
    {
      id: 'most-na-jednej-nodze',
      nazwa: 'Most na jednej nodze',
      wskazowka: 'na górze prostuj nogi na zmianę',
      skrot: 'na jednej nodze',
    },
  ],
};

const WSPIECIA: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'wspiecia-przy-scianie',
      nazwa: 'Wspięcia przy ścianie',
      wskazowka: 'dłonie na ścianie, wolno w dół',
      skrot: 'przy ścianie',
    },
    {
      id: 'wspiecia-na-palce',
      nazwa: 'Wspięcia na palce',
      wskazowka: 'pięty wysoko, wolno w dół',
      skrot: 'bez podparcia',
    },
    {
      id: 'wspiecia-jednonoz',
      nazwa: 'Wspięcia jednonóż',
      wskazowka: 'w połowie serii zmień nogę',
      skrot: 'na jednej nodze',
    },
  ],
};

const KRZESELKO: Sciezka = {
  od: 20,
  do: 45,
  stopnie: [
    {
      id: 'krzeselko-wysokie',
      nazwa: 'Wysokie krzesełko',
      wskazowka: 'plecy na ścianie, biodra nad kolanami',
      skrot: 'wyżej',
    },
    {
      id: 'krzeselko-przy-scianie',
      nazwa: 'Krzesełko przy ścianie',
      wskazowka: 'plecy na ścianie, uda poziomo',
      skrot: 'uda poziomo',
    },
    {
      id: 'krzeselko-z-marszem',
      nazwa: 'Krzesełko z marszem',
      wskazowka: 'unoś stopy na zmianę, plecy na ścianie',
      skrot: 'na zmianę stopa w górę',
    },
  ],
};

const DESKA: Sciezka = {
  od: 20,
  do: 45,
  stopnie: [
    {
      id: 'deska-na-kolanach',
      nazwa: 'Deska na kolanach',
      wskazowka: 'łokcie pod barkami, biodra w linii',
      skrot: 'na kolanach',
    },
    {
      id: 'deska',
      nazwa: 'Deska',
      wskazowka: 'łokcie pod barkami, brzuch napięty',
      skrot: 'zwykła',
    },
    {
      id: 'deska-z-unoszeniem-stop',
      nazwa: 'Deska z unoszeniem stóp',
      wskazowka: 'unoś stopy na zmianę, biodra w miejscu',
      skrot: 'na zmianę stopa w górę',
    },
  ],
};

const MARTWY_ROBAK: Sciezka = {
  od: 8,
  do: 12,
  stopnie: [
    {
      id: 'martwy-robak-nogi',
      nazwa: 'Martwy robak, same nogi',
      wskazowka: 'ręce w górze, nogi na zmianę',
      skrot: 'same nogi',
    },
    {
      id: 'martwy-robak',
      nazwa: 'Martwy robak',
      wskazowka: 'przeciwna ręka i noga, plecy przy podłodze',
      skrot: 'ręka i noga',
    },
    {
      id: 'martwy-robak-wolny',
      nazwa: 'Wolny martwy robak',
      wskazowka: 'wyprostowane trzymaj 3 sekundy',
      skrot: '3 s zatrzymania',
    },
  ],
};

const PTAK_PIES: Sciezka = {
  od: 8,
  do: 12,
  stopnie: [
    {
      id: 'ptak-pies-nogi',
      nazwa: 'Ptak-pies, same nogi',
      wskazowka: 'dłonie na podłodze, nogi na zmianę',
      skrot: 'same nogi',
    },
    {
      id: 'ptak-pies',
      nazwa: 'Ptak-pies',
      wskazowka: 'przeciwna ręka i noga; licz każdą zmianę',
      skrot: 'ręka i noga',
    },
    {
      id: 'ptak-pies-wolny',
      nazwa: 'Wolny ptak-pies',
      wskazowka: 'trzymaj każdą stronę 5 sekund',
      skrot: '5 s zatrzymania',
    },
  ],
};

const BRZUSZKI: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'brzuszki-plytkie',
      nazwa: 'Płytkie brzuszki',
      wskazowka: 'dłonie suń tylko do połowy ud',
      skrot: 'do połowy ud',
    },
    {
      id: 'brzuszki',
      nazwa: 'Brzuszki',
      wskazowka: 'dłonie suń po udach do kolan',
      skrot: 'zwykłe',
    },
    {
      id: 'brzuszki-wolne',
      nazwa: 'Wolne brzuszki',
      wskazowka: 'ręce na klatce, 3 sekundy w dół',
      skrot: 'ręce na klatce, 3 s w dół',
    },
  ],
};

const UNOSZENIE_NOG: Sciezka = {
  od: 8,
  do: 12,
  stopnie: [
    {
      id: 'unoszenie-zgietych-nog',
      nazwa: 'Unoszenie zgiętych nóg',
      wskazowka: 'kolana zgięte, plecy przy podłodze',
      skrot: 'kolana zgięte',
    },
    {
      id: 'unoszenie-nog',
      nazwa: 'Unoszenie nóg',
      wskazowka: 'plecy przy podłodze, wolno w dół',
      skrot: 'lekko ugięte',
    },
    {
      id: 'unoszenie-prostych-nog',
      nazwa: 'Unoszenie prostych nóg',
      wskazowka: 'opuszczaj przez 4 sekundy',
      skrot: 'proste, 4 s w dół',
    },
  ],
};

const UNOSZENIE_TULOWIA: Sciezka = {
  od: 8,
  do: 12,
  stopnie: [
    {
      id: 'unoszenie-tulowia-latwe',
      nazwa: 'Łatwe unoszenie tułowia',
      wskazowka: 'dłonie przy barkach lekko pomagają',
      skrot: 'z pomocą dłoni',
    },
    {
      id: 'unoszenie-tulowia',
      nazwa: 'Unoszenie tułowia',
      wskazowka: 'leżąc, wzrok w podłogę',
      skrot: 'zwykłe',
    },
    {
      id: 'unoszenie-tulowia-rece-w-przod',
      nazwa: 'Unoszenie, ręce w przód',
      wskazowka: 'wyciągnij ręce, wzrok w podłogę',
      skrot: 'ręce w przód',
    },
  ],
};

const WSPINACZKA: Sciezka = {
  od: 12,
  do: 20,
  stopnie: [
    {
      id: 'wspinaczka-przy-blacie',
      nazwa: 'Wspinaczka przy blacie',
      wskazowka: 'wolno, kolana na zmianę; licz każde',
      skrot: 'przy blacie',
    },
    {
      id: 'wspinaczka',
      nazwa: 'Wspinaczka',
      wskazowka: 'kolana na zmianę; licz każde',
      skrot: 'zwykła, wolno',
    },
    {
      id: 'wspinaczka-szybka',
      nazwa: 'Szybka wspinaczka',
      wskazowka: 'biodra w miejscu; licz każde kolano',
      skrot: 'szybciej',
    },
  ],
};

// Z 2 kg na 6 kg to trzy razy więcej, więc z samym gryfem najpierw do 20 powtórzeń.
const SAM_GRYF = { kg: 2, do: 20 };

/** Dwa hantle: talerzy starcza na 6 kg w każdym, więc trzeci stopień to trudniejszy ruch. */
function dwaHantle(zwykla: Wersja, trudniejsza: Wersja, jak: string): Sciezka {
  return {
    od: 8,
    do: 12,
    stopnie: [
      { ...zwykla, ...SAM_GRYF, skrot: '2 × 2 kg' },
      { ...zwykla, kg: 6, skrot: '2 × 6 kg' },
      { ...trudniejsza, kg: 6, skrot: `2 × 6 kg, ${jak}` },
    ],
  };
}

function jedenHantel(wersja: Wersja): Sciezka {
  return {
    od: 8,
    do: 12,
    stopnie: [
      { ...wersja, ...SAM_GRYF, skrot: '2 kg' },
      { ...wersja, kg: 6, skrot: '6 kg' },
      { ...wersja, kg: 10, skrot: '10 kg' },
    ],
  };
}

function zGuma(wersja: Wersja): Sciezka {
  return {
    od: 8,
    do: 12,
    stopnie: [
      { ...wersja, opor: 'lekka', skrot: 'lekka guma' },
      { ...wersja, opor: 'srednia', skrot: 'średnia guma' },
      { ...wersja, opor: 'mocna', skrot: 'mocna guma' },
    ],
  };
}

const PRZYSIAD_Z_HANTLAMI = dwaHantle(
  {
    id: 'przysiad-z-hantlami',
    nazwa: 'Przysiad z hantlami',
    wskazowka: 'plecy proste, pięty na podłodze',
  },
  {
    id: 'przysiad-z-hantlami-wolny',
    nazwa: 'Wolny przysiad, hantle',
    wskazowka: 'schodź przez 3 sekundy',
  },
  '3 s w dół',
);

const WYKROKI_Z_HANTLAMI = dwaHantle(
  {
    id: 'wykroki-w-tyl-z-hantlami',
    nazwa: 'Wykroki w tył z hantlami',
    wskazowka: 'na zmianę nogi; licz każdy krok',
  },
  {
    id: 'wykroki-w-tyl-z-hantlami-wolne',
    nazwa: 'Wolne wykroki, hantle',
    wskazowka: '2 s na dole; licz kroki',
  },
  '2 s na dole',
);

const MARTWY_CIAG_Z_HANTLAMI = dwaHantle(
  {
    id: 'martwy-ciag-z-hantlami',
    nazwa: 'Martwy ciąg z hantlami',
    wskazowka: 'biodra w tył, plecy proste',
  },
  {
    id: 'martwy-ciag-z-hantlami-wolny',
    nazwa: 'Wolny martwy ciąg',
    wskazowka: 'opuszczaj przez 3 sekundy',
  },
  '3 s w dół',
);

const WYCISKANIE_NAD_GLOWE = dwaHantle(
  {
    id: 'wyciskanie-nad-glowe',
    nazwa: 'Wyciskanie nad głowę',
    wskazowka: 'brzuch napięty, plecy proste',
  },
  {
    id: 'wyciskanie-nad-glowe-wolne',
    nazwa: 'Wolne wyciskanie w górę',
    wskazowka: 'opuszczaj przez 3 sekundy',
  },
  '3 s w dół',
);

const WYCISKANIE_NA_PODLODZE = dwaHantle(
  {
    id: 'wyciskanie-na-podlodze',
    nazwa: 'Wyciskanie na podłodze',
    wskazowka: 'łokcie lekko dotykają podłogi',
  },
  {
    id: 'wyciskanie-na-podlodze-wolne',
    nazwa: 'Wolne wyciskanie leżąc',
    wskazowka: 'opuszczaj przez 3 sekundy',
  },
  '3 s w dół',
);

const UNOSZENIE_BOKIEM = dwaHantle(
  {
    id: 'unoszenie-hantli-bokiem',
    nazwa: 'Unoszenie hantli bokiem',
    wskazowka: 'do barków, wolno w dół',
  },
  {
    id: 'unoszenie-hantli-bokiem-wolne',
    nazwa: 'Wolne unoszenie bokiem',
    wskazowka: '2 sekundy na górze',
  },
  '2 s na górze',
);

const MOST_Z_HANTLEM = jedenHantel({
  id: 'most-biodrowy-z-hantlem',
  nazwa: 'Most biodrowy z hantlem',
  wskazowka: 'hantel na biodrach, trzymaj go',
});

const WYPROST_RAMION = jedenHantel({
  id: 'wyprost-ramion-w-gore',
  nazwa: 'Wyprost ramion w górę',
  wskazowka: 'jeden hantel oburącz, za głowę',
});

const WIOSLOWANIE = zGuma({
  id: 'wioslowanie-guma',
  nazwa: 'Wiosłowanie gumą',
  wskazowka: 'guma o stopy, łokcie w tył',
});

const ROZCIAGANIE = zGuma({
  id: 'rozciaganie-gumy',
  nazwa: 'Rozciąganie gumy',
  wskazowka: 'ręce proste, łopatki razem',
});

const SCIAGANIE = zGuma({
  id: 'sciaganie-gumy-z-gory',
  nazwa: 'Ściąganie gumy z góry',
  wskazowka: 'szeroko, w dół do klatki',
});

const MARTWY_CIAG_Z_GUMA = zGuma({
  id: 'martwy-ciag-z-guma',
  nazwa: 'Martwy ciąg z gumą',
  wskazowka: 'biodra w tył, plecy proste',
});

/** Ścieżki pod id ćwiczenia. Ćwiczenie bez ścieżki trzyma liczbę z treningu. */
export const SCIEZKI: Readonly<Partial<Record<string, Sciezka>>> = {
  pompki: POMPKI,
  'pompki-na-kolanach': POMPKI,
  przysiad: PRZYSIAD,
  'przysiad-sumo': PRZYSIAD_SUMO,
  'wykroki-naprzemienne': WYKROKI,
  'wykroki-w-tyl': WYKROKI_W_TYL,
  'wykroki-w-bok': WYKROKI_W_BOK,
  'most-biodrowy': MOST,
  'wspiecia-na-palce': WSPIECIA,
  'krzeselko-przy-scianie': KRZESELKO,
  deska: DESKA,
  'martwy-robak': MARTWY_ROBAK,
  'ptak-pies': PTAK_PIES,
  brzuszki: BRZUSZKI,
  'unoszenie-nog': UNOSZENIE_NOG,
  'unoszenie-tulowia': UNOSZENIE_TULOWIA,
  wspinaczka: WSPINACZKA,
  'przysiad-z-hantlami': PRZYSIAD_Z_HANTLAMI,
  'wykroki-w-tyl-z-hantlami': WYKROKI_Z_HANTLAMI,
  'martwy-ciag-z-hantlami': MARTWY_CIAG_Z_HANTLAMI,
  'wyciskanie-nad-glowe': WYCISKANIE_NAD_GLOWE,
  'wyciskanie-na-podlodze': WYCISKANIE_NA_PODLODZE,
  'unoszenie-hantli-bokiem': UNOSZENIE_BOKIEM,
  'most-biodrowy-z-hantlem': MOST_Z_HANTLEM,
  'wyprost-ramion-w-gore': WYPROST_RAMION,
  'wioslowanie-guma': WIOSLOWANIE,
  'rozciaganie-gumy': ROZCIAGANIE,
  'sciaganie-gumy-z-gory': SCIAGANIE,
  'martwy-ciag-z-guma': MARTWY_CIAG_Z_GUMA,
};

type Dane = Pick<Zapis, 'sesje' | 'stopnie'>;
type Wynik = Sesja['cwiczenia'][number];

const DO_PYTANIA = 2;
/** Po takiej przerwie bez żadnego treningu dawne wyniki nic już nie mówią o sile. */
const PRZERWA_MS = 21 * 24 * 60 * 60 * 1000;
/** O ile rośnie cel po treningu: powtórzenia albo sekundy. */
const KROK: Record<Rodzaj, number> = { powtorzenia: 1, czas: 5 };

type NaSciezce = Pick<Cwiczenie, 'id' | 'stopien'>;

const stopienCwiczenia = ({ id, stopien }: NaSciezce) =>
  stopien ? SCIEZKI[id]?.stopnie[stopien - 1] : undefined;

/** Pod jakim id szukać ludzika i komentarza. */
export function wyglad(c: NaSciezce): string {
  return stopienCwiczenia(c)?.id ?? c.id;
}

/** Ciężar albo guma ze stopnia; puste bez sprzętu i poza ścieżką. */
export function obciazenie(c: NaSciezce): Obciazenie {
  const { kg, opor } = stopienCwiczenia(c) ?? {};
  return { ...(kg && { kg }), ...(opor && { opor }) };
}

/** Powtórzenia albo sekundy, po których czas na następny stopień. */
export function goraZakresu(sciezka: Sciezka, stopien: number): number {
  return sciezka.stopnie[stopien - 1]?.do ?? sciezka.do;
}

/** Serie zrobione z ciężarem i gumą ze stopnia. */
export function serieStopnia({
  cwiczenieId: id,
  stopien,
  serie,
}: Pick<Wynik, 'cwiczenieId' | 'stopien' | 'serie'>) {
  const { kg, opor } = obciazenie({ id, stopien });
  return serie.filter(
    (s) => (kg === undefined || s.kg === kg) && (opor === undefined || s.opor === opor),
  );
}

/** Sesje od najnowszej do ostatniej długiej przerwy, także tej, która trwa do teraz. */
function poPrzerwie(sesje: readonly Sesja[], teraz: number): readonly Sesja[] {
  let nowsza = teraz;
  const koniec = sesje.findIndex(({ poczatek }) => {
    const starsza = Date.parse(poczatek);
    const przerwa = nowsza - starsza >= PRZERWA_MS;
    nowsza = starsza;
    return przerwa;
  });
  return koniec === -1 ? sesje : sesje.slice(0, koniec);
}

/** Czy cele w tym treningu są niższe, bo od ostatniej sesji minęła długa przerwa. */
export function poDlugiejPrzerwie(t: Trening, sesje: readonly Sesja[], teraz: number): boolean {
  return (
    sesje.length > 0 &&
    poPrzerwie(sesje, teraz).length === 0 &&
    t.cwiczenia.some((c) => SCIEZKI[c.id])
  );
}

/** Wyniki ćwiczenia w tym treningu od najnowszego, tylko z wszystkimi seriami takimi jak na stopniu. */
function pelneWyniki(sesje: readonly Sesja[], treningId: string, id: string) {
  return sesje
    .filter((s) => s.treningId === treningId)
    .flatMap((s) =>
      s.cwiczenia
        .filter((c) => c.cwiczenieId === id && serieStopnia(c).length >= c.plan.serie)
        .map((c) => ({ ...c, poczatek: s.poczatek })),
    );
}

const najslabsza = ({ serie }: Pick<Wynik, 'serie'>) => Math.min(...serie.map((s) => s.ile));

const wpis = ({ stopnie = [] }: Dane, treningId: string, id: string) =>
  stopnie.find((s) => s.treningId === treningId && s.cwiczenieId === id);

function naStopniu(c: Cwiczenie, sciezka: Sciezka, stopien: number, ile: number) {
  const { nazwa, wskazowka } = element(sciezka.stopnie, stopien - 1);
  return { ...c, nazwa, wskazowka, ile, stopien };
}

function dzisiejsze(c: Cwiczenie, treningId: string, dane: Dane, teraz: number): Cwiczenie {
  const sciezka = SCIEZKI[c.id];
  if (!sciezka) return c;
  const stopien = Math.min(wpis(dane, treningId, c.id)?.stopien ?? 1, sciezka.stopnie.length);
  const gora = goraZakresu(sciezka, stopien);
  // Wyniki sprzed zmiany stopnia się nie liczą, więc powrót też zaczyna od dołu zakresu.
  const [ostatni] = pelneWyniki(poPrzerwie(dane.sesje, teraz), treningId, c.id);
  const cel = ostatni?.stopien === stopien ? najslabsza(ostatni) + KROK[c.rodzaj] : sciezka.od;
  return naStopniu(c, sciezka, stopien, Math.min(gora, Math.max(sciezka.od, cel)));
}

/** Trening na dziś: ćwiczenia ze ścieżką w wersji ze swojego stopnia i z celem z ostatniego razu. */
export function naStopniach(t: Trening, dane: Dane, teraz: number): Trening {
  return { ...t, cwiczenia: t.cwiczenia.map((c) => dzisiejsze(c, t.id, dane, teraz)) };
}

export type PytanieOStopien = {
  kierunek: 'wyzej' | 'nizej';
  obecne: Cwiczenie & { stopien: number };
  nowe: Cwiczenie & { stopien: number };
  /** Góra zakresu, która wyszła w każdej serii, albo dół, do którego któraś nie doszła. */
  granica: number;
};

/** Pierwsze ćwiczenie, w którym czas zapytać o następny stopień albo o powrót do łatwiejszego. */
export function pytanieOStopien(t: Trening, dane: Dane, teraz: number): PytanieOStopien | null {
  const sesje = poPrzerwie(dane.sesje, teraz);
  for (const c of naStopniach(t, dane, teraz).cwiczenia) {
    const sciezka = SCIEZKI[c.id];
    const { stopien } = c;
    if (!sciezka || !stopien) continue;
    const ostatnie = pelneWyniki(sesje, t.id, c.id).slice(0, DO_PYTANIA);
    const odlozone = wpis(dane, t.id, c.id)?.odlozone;
    if (
      ostatnie.length < DO_PYTANIA ||
      ostatnie.some((w) => w.stopien !== stopien) ||
      (odlozone !== undefined && element(ostatnie, 0).poczatek <= odlozone)
    )
      continue;
    const pytanie = (kierunek: PytanieOStopien['kierunek'], nowy: number, granica: number) => ({
      kierunek,
      obecne: { ...c, stopien },
      nowe: naStopniu(c, sciezka, nowy, sciezka.od),
      granica,
    });
    const gora = goraZakresu(sciezka, stopien);
    if (stopien < sciezka.stopnie.length && ostatnie.every((w) => najslabsza(w) >= gora))
      return pytanie('wyzej', stopien + 1, gora);
    if (stopien > 1 && ostatnie.every((w) => najslabsza(w) < sciezka.od))
      return pytanie('nizej', stopien - 1, sciezka.od);
  }
  return null;
}

/** Odpowiedź na pytanie: nowy stopień albo odłożenie do nowszego treningu z takim samym wynikiem. */
export function odpowiedz(
  dane: Dane,
  treningId: string,
  { obecne, nowe }: PytanieOStopien,
  tak: boolean,
): Pick<Zapis, 'stopnie'> {
  const cwiczenieId = obecne.id;
  const ostatnia = pelneWyniki(dane.sesje, treningId, cwiczenieId)[0]?.poczatek;
  return {
    stopnie: [
      ...(dane.stopnie ?? []).filter(
        (s) => s.treningId !== treningId || s.cwiczenieId !== cwiczenieId,
      ),
      {
        treningId,
        cwiczenieId,
        stopien: (tak ? nowe : obecne).stopien,
        ...(!tak && ostatnia && { odlozone: ostatnia }),
      },
    ],
  };
}
