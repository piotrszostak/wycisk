import { tempo } from './sciezki';

export type Rodzaj = 'powtorzenia' | 'czas';

/** Gumy od najsłabszej do najmocniejszej. */
export const OPORY = ['lekka', 'srednia', 'mocna'] as const;
export type Opor = (typeof OPORY)[number];

export type Cwiczenie = {
  id: string;
  nazwa: string;
  wskazowka: string;
  rodzaj: Rodzaj;
  serie: number;
  /** Powtórzenia albo sekundy, zależnie od rodzaju. */
  ile: number;
  /** Ile hantli naraz; 0 to ćwiczenie bez ciężaru. */
  hantle: 0 | 1 | 2;
  guma?: true;
  /** Stopień ścieżki od 1; brak w treści treningu, ćwiczeniach bez ścieżki i starszych zapisach. */
  stopien?: number;
};

export const PARTIE = ['Nogi', 'Góra', 'Core'] as const;
export type Partia = (typeof PARTIE)[number];

/** Ćwiczenie dodane w Kreatorze. Serie i liczba to wartości, z którymi trafia do nowego treningu. */
export type WlasneCwiczenie = Cwiczenie & { partia: Partia };

export type Trening = {
  id: string;
  nazwa: string;
  partia: string;
  sprzet: string;
  poziom: string;
  /** Sekundy przerwy po każdej serii. */
  przerwa: number;
  cwiczenia: Cwiczenie[];
};

export const CALE_CIALO_15: Trening = {
  id: 'cale-cialo-15',
  nazwa: 'Całe ciało 15',
  partia: 'całe ciało',
  sprzet: 'bez sprzętu',
  poziom: 'łatwy',
  przerwa: 30,
  cwiczenia: [
    {
      id: 'przysiad',
      nazwa: 'Przysiad',
      wskazowka: 'plecy proste, kolana nad stopami',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 0,
    },
    {
      id: 'pompki-na-kolanach',
      nazwa: 'Pompki na kolanach',
      wskazowka: 'ciało w linii od kolan do głowy',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 8,
      hantle: 0,
    },
    {
      id: 'wykroki-naprzemienne',
      nazwa: 'Wykroki naprzemienne',
      wskazowka: 'raz lewa, raz prawa noga; licz każdy krok',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
    },
    {
      id: 'most-biodrowy',
      nazwa: 'Most biodrowy',
      wskazowka: 'biodra w górę, na szczycie spnij pośladki',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
    },
    {
      id: 'martwy-robak',
      nazwa: 'Martwy robak',
      wskazowka: 'przeciwna ręka i noga, plecy przy podłodze',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 8,
      hantle: 0,
    },
  ],
};

export const CALE_CIALO_Z_HANTLAMI: Trening = {
  id: 'cale-cialo-z-hantlami',
  nazwa: 'Całe ciało A',
  partia: 'całe ciało',
  sprzet: 'hantle i guma',
  poziom: 'średni',
  przerwa: 75,
  cwiczenia: [
    {
      id: 'przysiad-z-hantlami',
      nazwa: 'Przysiad z hantlami',
      wskazowka: 'plecy proste, pięty na podłodze',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'wyciskanie-na-podlodze',
      nazwa: 'Wyciskanie na podłodze',
      wskazowka: 'łokcie lekko dotykają podłogi',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'martwy-ciag-z-hantlami',
      nazwa: 'Martwy ciąg z hantlami',
      wskazowka: 'biodra w tył, plecy proste',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'wioslowanie-guma',
      nazwa: 'Wiosłowanie gumą',
      wskazowka: 'guma o stopy, łokcie w tył',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
      guma: true,
    },
    {
      id: 'deska',
      nazwa: 'Deska',
      wskazowka: 'łokcie pod barkami, brzuch napięty',
      rodzaj: 'czas',
      serie: 3,
      ile: 30,
      hantle: 0,
    },
  ],
};

export const CALE_CIALO_B: Trening = {
  id: 'cale-cialo-b',
  nazwa: 'Całe ciało B',
  partia: 'całe ciało',
  sprzet: 'hantle i guma',
  poziom: 'średni',
  przerwa: 75,
  cwiczenia: [
    {
      id: 'przysiad-bulgarski',
      nazwa: 'Przysiad bułgarski',
      wskazowka: 'w połowie serii zmień nogę',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'wyciskanie-nad-glowe',
      nazwa: 'Wyciskanie nad głowę',
      wskazowka: 'brzuch napięty, plecy proste',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 2,
    },
    {
      id: 'most-biodrowy-z-hantlem',
      nazwa: 'Most biodrowy z hantlem',
      wskazowka: 'hantel na biodrach, trzymaj go',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 1,
    },
    {
      id: 'sciaganie-gumy-z-gory',
      nazwa: 'Ściąganie gumy z góry',
      wskazowka: 'szeroko, w dół do klatki',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
      guma: true,
    },
    {
      id: 'deska-bokiem',
      nazwa: 'Deska bokiem',
      wskazowka: 'w połowie zmień stronę',
      rodzaj: 'czas',
      serie: 3,
      ile: 40,
      hantle: 0,
    },
  ],
};

export const NOGI_I_POSLADKI: Trening = {
  id: 'nogi-i-posladki',
  nazwa: 'Nogi i pośladki',
  partia: 'nogi i pośladki',
  sprzet: 'hantle',
  poziom: 'średni',
  przerwa: 75,
  cwiczenia: [
    {
      id: 'przysiad-z-hantlami',
      nazwa: 'Przysiad z hantlami',
      wskazowka: 'plecy proste, pięty na podłodze',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'wykroki-w-tyl-z-hantlami',
      nazwa: 'Wykroki w tył z hantlami',
      wskazowka: 'na zmianę nogi; licz każdy krok',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 16,
      hantle: 2,
    },
    {
      id: 'martwy-ciag-z-hantlami',
      nazwa: 'Martwy ciąg z hantlami',
      wskazowka: 'biodra w tył, plecy proste',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'most-biodrowy-z-hantlem',
      nazwa: 'Most biodrowy z hantlem',
      wskazowka: 'hantel na biodrach, trzymaj go',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 1,
    },
    {
      id: 'krzeselko-przy-scianie',
      nazwa: 'Krzesełko przy ścianie',
      wskazowka: 'plecy na ścianie, uda poziomo',
      rodzaj: 'czas',
      serie: 3,
      ile: 30,
      hantle: 0,
    },
  ],
};

export const PRZYSIADY_I_WYKROKI: Trening = {
  id: 'przysiady-i-wykroki',
  nazwa: 'Przysiady i wykroki',
  partia: 'nogi',
  sprzet: 'bez sprzętu',
  poziom: 'średni',
  przerwa: 75,
  cwiczenia: [
    {
      id: 'przysiad',
      nazwa: 'Przysiad',
      wskazowka: 'plecy proste, kolana nad stopami',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 15,
      hantle: 0,
    },
    {
      id: 'wykroki-w-tyl',
      nazwa: 'Wykroki w tył',
      wskazowka: 'na zmianę nogi; licz każdy krok',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 16,
      hantle: 0,
    },
    {
      id: 'most-biodrowy',
      nazwa: 'Most biodrowy',
      wskazowka: 'biodra w górę, na szczycie spnij pośladki',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
    },
    {
      id: 'wykroki-w-bok',
      nazwa: 'Wykroki w bok',
      wskazowka: 'raz w prawo, raz w lewo',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 16,
      hantle: 0,
    },
    {
      id: 'wspiecia-na-palce',
      nazwa: 'Wspięcia na palce',
      wskazowka: 'pięty wysoko, wolno w dół',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 15,
      hantle: 0,
    },
  ],
};

export const GORA_PUSH: Trening = {
  id: 'gora-push',
  nazwa: 'Góra – push',
  partia: 'klatka, barki, triceps',
  sprzet: 'hantle',
  poziom: 'średni',
  przerwa: 75,
  cwiczenia: [
    {
      id: 'pompki',
      nazwa: 'Pompki',
      wskazowka: 'ciało w linii od pięt do głowy',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 8,
      hantle: 0,
    },
    {
      id: 'wyciskanie-nad-glowe',
      nazwa: 'Wyciskanie nad głowę',
      wskazowka: 'brzuch napięty, plecy proste',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 2,
    },
    {
      id: 'wyciskanie-na-podlodze',
      nazwa: 'Wyciskanie na podłodze',
      wskazowka: 'łokcie lekko dotykają podłogi',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'unoszenie-hantli-bokiem',
      nazwa: 'Unoszenie hantli bokiem',
      wskazowka: 'do barków, wolno w dół',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 2,
    },
    {
      id: 'wyprost-ramion-w-gore',
      nazwa: 'Wyprost ramion w górę',
      wskazowka: 'jeden hantel oburącz, za głowę',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 1,
    },
  ],
};

export const PLECY_Z_GUMA: Trening = {
  id: 'plecy-z-guma',
  nazwa: 'Plecy z gumą',
  partia: 'plecy',
  sprzet: 'guma',
  poziom: 'łatwy',
  przerwa: 75,
  cwiczenia: [
    {
      id: 'wioslowanie-guma',
      nazwa: 'Wiosłowanie gumą',
      wskazowka: 'guma o stopy, łokcie w tył',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
      guma: true,
    },
    {
      id: 'rozciaganie-gumy',
      nazwa: 'Rozciąganie gumy',
      wskazowka: 'ręce proste, łopatki razem',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
      guma: true,
    },
    {
      id: 'sciaganie-gumy-z-gory',
      nazwa: 'Ściąganie gumy z góry',
      wskazowka: 'szeroko, w dół do klatki',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 12,
      hantle: 0,
      guma: true,
    },
    {
      id: 'deska',
      nazwa: 'Deska',
      wskazowka: 'łokcie pod barkami, brzuch napięty',
      rodzaj: 'czas',
      serie: 3,
      ile: 30,
      hantle: 0,
    },
    {
      id: 'unoszenie-tulowia',
      nazwa: 'Unoszenie tułowia',
      wskazowka: 'leżąc, wzrok w podłogę',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 0,
    },
  ],
};

export const CORE_20: Trening = {
  id: 'core-20',
  nazwa: 'Core 20',
  partia: 'brzuch i plecy',
  sprzet: 'bez sprzętu',
  poziom: 'średni',
  przerwa: 30,
  cwiczenia: [
    {
      id: 'martwy-robak',
      nazwa: 'Martwy robak',
      wskazowka: 'przeciwna ręka i noga, plecy przy podłodze',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 0,
    },
    {
      id: 'deska',
      nazwa: 'Deska',
      wskazowka: 'łokcie pod barkami, brzuch napięty',
      rodzaj: 'czas',
      serie: 3,
      ile: 30,
      hantle: 0,
    },
    {
      id: 'brzuszki',
      nazwa: 'Brzuszki',
      wskazowka: 'dłonie suń po udach do kolan',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 15,
      hantle: 0,
    },
    {
      id: 'ptak-pies',
      nazwa: 'Ptak-pies',
      wskazowka: 'przeciwna ręka i noga; licz każdą zmianę',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 0,
    },
    {
      id: 'deska-bokiem',
      nazwa: 'Deska bokiem',
      wskazowka: 'w połowie zmień stronę',
      rodzaj: 'czas',
      serie: 3,
      ile: 40,
      hantle: 0,
    },
    {
      id: 'wspinaczka',
      nazwa: 'Wspinaczka',
      wskazowka: 'kolana na zmianę; licz każde',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 20,
      hantle: 0,
    },
  ],
};

export const TRENINGI: readonly Trening[] = [
  CALE_CIALO_15,
  CALE_CIALO_Z_HANTLAMI,
  CALE_CIALO_B,
  NOGI_I_POSLADKI,
  PRZYSIADY_I_WYKROKI,
  GORA_PUSH,
  PLECY_Z_GUMA,
  CORE_20,
];

/** Gotowe ćwiczenia, których nie ma w żadnym gotowym treningu; można je dodać w Kreatorze. */
export const CWICZENIA_POZA_TRENINGAMI: readonly Cwiczenie[] = [
  {
    id: 'przysiad-sumo',
    nazwa: 'Przysiad sumo',
    wskazowka: 'stopy szeroko, palce na zewnątrz',
    rodzaj: 'powtorzenia',
    serie: 3,
    ile: 12,
    hantle: 0,
  },
  {
    id: 'unoszenie-nog',
    nazwa: 'Unoszenie nóg',
    wskazowka: 'plecy przy podłodze, wolno w dół',
    rodzaj: 'powtorzenia',
    serie: 3,
    ile: 10,
    hantle: 0,
  },
  {
    id: 'martwy-ciag-z-guma',
    nazwa: 'Martwy ciąg z gumą',
    wskazowka: 'biodra w tył, plecy proste',
    rodzaj: 'powtorzenia',
    serie: 3,
    ile: 12,
    hantle: 0,
    guma: true,
  },
];

const SEKUNDY_NA_POWTORZENIE = 3;

export function liczbaSerii(trening: Trening): number {
  return trening.cwiczenia.reduce((suma, c) => suma + c.serie, 0);
}

/** Sekundy jednej serii: z planu albo szacowane z powtórzeń. */
export function czasSerii(c: Cwiczenie): number {
  return c.rodzaj === 'czas' ? c.ile : c.ile * (tempo(c) ?? SEKUNDY_NA_POWTORZENIE);
}

export function szacowaneMinuty(trening: Trening): number {
  const praca = trening.cwiczenia.reduce((suma, c) => suma + c.serie * czasSerii(c), 0);
  return Math.round((praca + trening.przerwa * (liczbaSerii(trening) - 1)) / 60);
}
