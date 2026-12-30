// Ludziki do ćwiczeń: pozy na kwadracie 200 × 200, podłoga na y = 184, głowa patrzy w prawo
// albo (przodem) na nas; wtedy pierwsza kończyna z pary jest po prawej stronie obrazka.
// Podajemy biodro, bark, dłonie i stopy; łokcie i kolana liczą się same z długości kończyn.

import { element } from './lista';

export type Punkt = readonly [x: number, y: number];
type Para = readonly [blizsza: Punkt, dalsza: Punkt];

type Poza = {
  biodro: Punkt;
  bark: Punkt;
  /** Domyślnie na przedłużeniu tułowia. */
  glowa?: Punkt;
  /** Miejsce, w którym zginają się plecy; domyślnie są proste. */
  plecy?: Punkt;
  dlonie: Para;
  stopy: Para;
  /** Domyślnie wyliczone; podane, gdy łokieć ma zgiąć się w inną stronę. */
  lokcie?: Para;
  /** Domyślnie wyliczone; podane, gdy kolano opiera się o podłogę. */
  kolana?: Para;
  /** Czubki stóp; domyślnie płasko na podłodze. */
  palce?: Para;
};

export type Ludzik = {
  /** Kolejne pozy; po ostatniej wraca pierwsza. */
  pozy: readonly Poza[];
  /** Czy rysować stopy. */
  stoi: boolean;
  /** Widok od przodu: kolana, łokcie i stopy rozchodzą się na boki. */
  przodem?: boolean;
  /** Czy trzyma w dłoniach hantle. */
  hantle?: boolean;
  /** Guma od każdej dłoni do stopy albo rozpięta między dłońmi. */
  guma?: 'stopy' | 'dlonie';
  /** Pomniejszenie, gdy ręce nad głową wychodzą z obrazka; podłoga zostaje w miejscu. */
  skala?: number;
  /** Położenie ściany: za plecami albo przed dłońmi. */
  sciana?: number;
  /** Lewy brzeg blatu, o który opierają się dłonie. */
  blat?: Punkt;
  /** Przedni brzeg siedziska krzesła, które stoi za plecami. */
  krzeslo?: Punkt;
};

type Konczyna = readonly [Punkt, Punkt, Punkt];

export type Szkielet = {
  glowa: Punkt;
  tulow: readonly [biodro: Punkt, bark: Punkt];
  plecy: Punkt | undefined;
  rece: readonly [Konczyna, Konczyna];
  nogi: readonly [Konczyna, Konczyna];
  palce: Para;
  guma: readonly (readonly [Punkt, Punkt])[];
};

const RAMIE = 28;
const NOGA = 40;
const SZYJA = 22;
const STOPA = 10;
const MARGINES = 20;
/** Niżej kolano w drodze między pozami wyglądałoby, jakby klękało. */
const KOLANO_NAD_PODLOGA = 168;

const oba = (p: Punkt): Para => [p, p];

const ROBAK = { biodro: [112, 168], bark: [60, 168], glowa: [38, 166] } as const;
const ROBAK_START: Poza = { ...ROBAK, dlonie: oba([62, 114]), stopy: oba([154, 128]) };
const STOI: Poza = {
  biodro: [90, 102],
  bark: [90, 50],
  dlonie: oba([94, 104]),
  stopy: oba([90, 180]),
};
const STOI_Z_LEWEJ: Poza = {
  biodro: [40, 102],
  bark: [40, 50],
  dlonie: oba([44, 104]),
  stopy: oba([40, 180]),
};
const STOI_Z_PRAWEJ: Poza = {
  biodro: [120, 102],
  bark: [120, 50],
  dlonie: oba([124, 104]),
  stopy: oba([120, 180]),
};
// Tylna stopa opiera się na palcach.
const WYKROK_W_PRZOD: Poza = {
  biodro: [86, 131],
  bark: [86, 79],
  dlonie: oba([90, 132]),
  stopy: [
    [128, 180],
    [45, 171],
  ],
  palce: [
    [138, 180],
    [50, 180],
  ],
};
const WYKROK_W_TYL: Poza = {
  biodro: [78, 131],
  bark: [78, 79],
  dlonie: oba([82, 131]),
  stopy: [
    [120, 180],
    [37, 171],
  ],
  palce: [
    [130, 180],
    [42, 180],
  ],
};

// Obie stopy zostają w miejscu, a biodra jadą pionowo w dół.
const STOPY_W_ROZKROKU = {
  stopy: [
    [122, 180],
    [46, 171],
  ],
  palce: [
    [132, 180],
    [51, 180],
  ],
} as const;
const TYLNA_STOPA_NA_KRZESLE = {
  stopy: [
    [152, 180],
    [62, 143],
  ],
  palce: [
    [162, 180],
    [52, 143],
  ],
} as const;
const KRZESLO_ZA_STOPA = [59, 152] as const;
const POZY_BULGARSKIE: readonly Poza[] = [
  { ...TYLNA_STOPA_NA_KRZESLE, biodro: [120, 108], bark: [122, 56], dlonie: oba([126, 110]) },
  { ...TYLNA_STOPA_NA_KRZESLE, biodro: [120, 136], bark: [125, 84], dlonie: oba([128, 138]) },
];

const NA_BACZNOSC = { biodro: [100, 102], bark: [100, 50], dlonie: oba([104, 104]) } as const;
const PRZODEM: Poza = {
  biodro: [100, 102],
  bark: [100, 50],
  dlonie: oba([100, 78]),
  stopy: [
    [114, 180],
    [86, 180],
  ],
};
const WYKROK_W_PRAWO: Poza = {
  biodro: [156, 142],
  bark: [160, 90],
  dlonie: oba([160, 118]),
  stopy: [
    [194, 180],
    [86, 180],
  ],
};

// Kolana podane wprost, bo wyliczone opadają pod linię ciała.
const PODPOR = {
  biodro: [97, 142],
  bark: [146, 124],
  dlonie: oba([146, 178]),
  lokcie: oba([143, 151]),
  stopy: oba([22, 170]),
  kolana: oba([59, 156]),
  palce: oba([25, 180]),
} as const;
const POZY_POMPEK: readonly Poza[] = [
  PODPOR,
  {
    ...PODPOR,
    biodro: [102, 167],
    bark: [153, 164],
    lokcie: oba([140, 153]),
    kolana: oba([62, 169]),
  },
];
const PODPOR_PRZY_BLACIE = {
  biodro: [91, 113],
  bark: [121, 70],
  dlonie: oba([166, 103]),
  lokcie: oba([142, 88]),
  stopy: oba([46, 176]),
  kolana: oba([68, 145]),
  palce: oba([55, 181]),
} as const;
const LEZY = {
  biodro: [112, 172],
  bark: [60, 172],
  glowa: [38, 168],
  stopy: oba([150, 180]),
} as const;

/** Szczyt brzuszka: głowa i łopatki w górze, a dół pleców leży. */
const BARKI_W_GORZE = { plecy: [88, 171], bark: [70, 151], glowa: [56, 134] } as const;

const DESKA = {
  lokcie: oba([144, 178]),
  dlonie: oba([170, 178]),
  stopy: oba([17, 168]),
  palce: oba([20, 180]),
} as const;
const DESKA_STOI = {
  ...DESKA,
  bark: [144, 150],
  biodro: [95, 157],
  kolana: oba([56, 162]),
} as const;
// Przodem do nas: przedramię leży w naszą stronę, więc widać je skrócone, a druga dłoń jest na biodrze.
const BOKIEM = {
  bark: [144, 150],
  lokcie: [
    [123, 128],
    [144, 178],
  ],
  dlonie: [
    [108, 153],
    [156, 178],
  ],
} as const;
const BOKIEM_ODDECH = {
  bark: [144, 152],
  lokcie: [
    [123, 130],
    [144, 178],
  ],
  dlonie: [
    [108, 155],
    [156, 178],
  ],
} as const;
const BOKIEM_NOGI_PROSTE = {
  ...BOKIEM,
  biodro: [94, 161],
  kolana: oba([55, 170]),
  stopy: oba([16, 178]),
} as const;
const NA_CZWORAKACH: Poza = {
  biodro: [86, 136],
  bark: [136, 126],
  glowa: [154, 142],
  dlonie: oba([136, 178]),
  kolana: oba([86, 176]),
  stopy: oba([48, 178]),
};

/** Odbicie lustrzane pozy widzianej od przodu. */
function odbij({ biodro, bark, dlonie, stopy }: Poza): Poza {
  const lustro = ([x, y]: Punkt): Punkt => [200 - x, y];
  return {
    biodro: lustro(biodro),
    bark: lustro(bark),
    dlonie: [lustro(dlonie[1]), lustro(dlonie[0])],
    stopy: [lustro(stopy[1]), lustro(stopy[0])],
  };
}

const STOI_ROWNO: Poza = { ...NA_BACZNOSC, stopy: oba([100, 180]) };
const MARSZ: Poza = {
  ...NA_BACZNOSC,
  dlonie: [
    [80, 98],
    [128, 88],
  ],
  stopy: [
    [112, 150],
    [100, 180],
  ],
};
const PIETA_W_PRZOD: Poza = {
  ...NA_BACZNOSC,
  biodro: [96, 104],
  bark: [96, 52],
  stopy: [
    [136, 178],
    [94, 180],
  ],
  palce: [
    [143, 170],
    [104, 180],
  ],
};
const KOLANO_W_GORE: Poza = {
  ...NA_BACZNOSC,
  dlonie: [
    [92, 104],
    [134, 97],
  ],
  stopy: [
    [118, 142],
    [100, 180],
  ],
};
const BARKI = { biodro: [100, 102], plecy: [100, 72], glowa: [100, 26] } as const;

/** Ruch raz jedną, raz drugą stroną, w widoku z boku. */
function naZmiane(srodek: Poza, poza: Poza): readonly [Poza, Poza, Poza, Poza] {
  const zamien = ([a, b]: Para): Para => [b, a];
  const druga = {
    ...poza,
    dlonie: zamien(poza.dlonie),
    stopy: zamien(poza.stopy),
    ...(poza.palce && { palce: zamien(poza.palce) }),
    ...(poza.kolana && { kolana: zamien(poza.kolana) }),
  };
  return [srodek, poza, srodek, druga];
}

const POZY_WYKROKU_W_TYL = naZmiane(STOI_Z_PRAWEJ, WYKROK_W_TYL);

const POZY_MARTWEGO_CIAGU: readonly Poza[] = [
  STOI,
  { biodro: [70, 105], bark: [119, 87], dlonie: oba([108, 140]), stopy: oba([90, 180]) },
];

const MOST_NA_DOLE: Poza = {
  biodro: [102, 172],
  bark: [50, 172],
  glowa: [28, 168],
  dlonie: oba([106, 180]),
  stopy: oba([140, 180]),
};
const MOST_NA_GORZE: Poza = { ...MOST_NA_DOLE, biodro: [99, 154] };
const MOST_Z_PROSTA_NOGA: Poza = {
  ...MOST_NA_GORZE,
  stopy: [
    [174, 126],
    [140, 180],
  ],
  palce: [
    [172, 117],
    [150, 180],
  ],
};
const [, PROSTA_BLIZSZA, , PROSTA_DALSZA] = naZmiane(MOST_NA_GORZE, MOST_Z_PROSTA_NOGA);
const KRZESELKO: Poza = {
  biodro: [76, 140],
  bark: [76, 85],
  glowa: [84, 63],
  dlonie: oba([102, 132]),
  stopy: oba([116, 180]),
};
const NOGI_W_GORE = { ...LEZY, lokcie: oba([87, 175]), dlonie: oba([114, 178]) } as const;

const RYSUNKI = {
  przysiad: {
    stoi: true,
    pozy: [
      { biodro: [100, 102], bark: [100, 50], dlonie: oba([104, 104]), stopy: oba([100, 180]) },
      { biodro: [72, 146], bark: [100, 102], dlonie: oba([152, 104]), stopy: oba([100, 180]) },
    ],
  },
  'pompki-na-kolanach': {
    stoi: false,
    pozy: [
      {
        biodro: [99, 169],
        bark: [152, 160],
        dlonie: oba([140, 178]),
        stopy: oba([28, 166]),
        kolana: oba([60, 176]),
      },
      {
        biodro: [93, 154],
        bark: [140, 124],
        dlonie: oba([140, 178]),
        stopy: oba([28, 166]),
        kolana: oba([60, 176]),
      },
    ],
  },
  'wykroki-naprzemienne': {
    stoi: true,
    pozy: naZmiane(STOI_Z_LEWEJ, WYKROK_W_PRZOD),
  },
  'most-biodrowy': { stoi: true, pozy: [MOST_NA_DOLE, MOST_NA_GORZE] },
  'martwy-robak': {
    stoi: false,
    pozy: [
      ROBAK_START,
      {
        ...ROBAK,
        dlonie: [
          [62, 114],
          [9, 150],
        ],
        stopy: [
          [189, 160],
          [154, 128],
        ],
      },
      ROBAK_START,
      {
        ...ROBAK,
        dlonie: [
          [9, 150],
          [62, 114],
        ],
        stopy: [
          [154, 128],
          [189, 160],
        ],
      },
    ],
  },
  'przysiad-z-hantlami': {
    stoi: true,
    hantle: true,
    pozy: [
      { biodro: [100, 102], bark: [100, 50], dlonie: oba([104, 104]), stopy: oba([100, 180]) },
      { biodro: [72, 146], bark: [100, 102], dlonie: oba([106, 156]), stopy: oba([100, 180]) },
    ],
  },
  'wykroki-w-tyl': { stoi: true, pozy: POZY_WYKROKU_W_TYL },
  'wykroki-w-tyl-z-hantlami': { stoi: true, hantle: true, pozy: POZY_WYKROKU_W_TYL },
  'przysiad-sumo': {
    stoi: true,
    przodem: true,
    pozy: [
      {
        biodro: [100, 116],
        bark: [100, 64],
        dlonie: oba([100, 92]),
        stopy: [
          [144, 180],
          [56, 180],
        ],
      },
      {
        biodro: [100, 146],
        bark: [100, 94],
        dlonie: oba([100, 122]),
        stopy: [
          [144, 180],
          [56, 180],
        ],
      },
    ],
  },
  'wykroki-w-bok': {
    stoi: true,
    przodem: true,
    skala: 0.85,
    pozy: [PRZODEM, WYKROK_W_PRAWO, PRZODEM, odbij(WYKROK_W_PRAWO)],
  },
  'wspiecia-na-palce': {
    stoi: true,
    pozy: [
      { ...NA_BACZNOSC, stopy: oba([100, 180]) },
      {
        biodro: [102, 90],
        bark: [102, 38],
        dlonie: oba([106, 92]),
        stopy: oba([102, 168]),
        palce: oba([110, 180]),
      },
    ],
  },
  'martwy-ciag-z-hantlami': { stoi: true, hantle: true, pozy: POZY_MARTWEGO_CIAGU },
  'most-biodrowy-z-hantlem': {
    stoi: true,
    hantle: true,
    pozy: [
      { ...MOST_NA_DOLE, dlonie: oba([96, 158]) },
      { ...MOST_NA_GORZE, dlonie: oba([92, 143]) },
    ],
  },
  pompki: { stoi: true, pozy: POZY_POMPEK },
  'pompki-przy-blacie': {
    stoi: true,
    blat: [157, 111],
    pozy: [
      PODPOR_PRZY_BLACIE,
      {
        ...PODPOR_PRZY_BLACIE,
        biodro: [106, 127],
        bark: [147, 94],
        lokcie: oba([139, 94]),
        kolana: oba([76, 152]),
      },
    ],
  },
  'wyciskanie-nad-glowe': {
    stoi: true,
    przodem: true,
    hantle: true,
    skala: 0.85,
    pozy: [
      {
        ...PRZODEM,
        lokcie: [
          [124, 66],
          [76, 66],
        ],
        dlonie: [
          [136, 42],
          [64, 42],
        ],
      },
      {
        ...PRZODEM,
        lokcie: [
          [119, 29],
          [81, 29],
        ],
        dlonie: [
          [130, 3],
          [70, 3],
        ],
      },
    ],
  },
  // Głowa lekko cofnięta, żeby hantel minął twarz.
  'wyciskanie-nad-glowe-oburacz': {
    stoi: true,
    hantle: true,
    skala: 0.85,
    pozy: [
      { ...STOI_ROWNO, glowa: [89, 28], dlonie: oba([128, 54]) },
      { ...STOI_ROWNO, glowa: [89, 28], dlonie: oba([117, -2.5]) },
    ],
  },
  'wyciskanie-na-podlodze': {
    stoi: true,
    hantle: true,
    pozy: [
      { ...LEZY, lokcie: oba([80, 179]), dlonie: oba([80, 151]) },
      { ...LEZY, lokcie: oba([64, 144]), dlonie: oba([68, 117]) },
    ],
  },
  'unoszenie-hantli-bokiem': {
    stoi: true,
    przodem: true,
    hantle: true,
    pozy: [
      {
        ...PRZODEM,
        lokcie: [
          [111, 76],
          [89, 76],
        ],
        dlonie: [
          [118, 103],
          [82, 103],
        ],
      },
      {
        ...PRZODEM,
        lokcie: [
          [128, 51],
          [72, 51],
        ],
        dlonie: [
          [156, 52],
          [44, 52],
        ],
      },
    ],
  },
  'wyprost-ramion-w-gore': {
    stoi: true,
    hantle: true,
    skala: 0.85,
    pozy: [
      {
        ...NA_BACZNOSC,
        glowa: [114, 29],
        stopy: oba([100, 180]),
        lokcie: oba([98, 22]),
        dlonie: oba([74, 36]),
      },
      {
        ...NA_BACZNOSC,
        glowa: [114, 29],
        stopy: oba([100, 180]),
        lokcie: oba([98, 22]),
        dlonie: oba([100, -6]),
      },
    ],
  },
  'wioslowanie-guma': {
    stoi: true,
    guma: 'stopy',
    pozy: [
      {
        biodro: [70, 172],
        bark: [70, 120],
        dlonie: oba([123, 136]),
        stopy: oba([146, 178]),
        palce: oba([150, 164]),
      },
      {
        biodro: [70, 172],
        bark: [70, 120],
        dlonie: oba([84, 148]),
        stopy: oba([146, 178]),
        palce: oba([150, 164]),
      },
    ],
  },
  'rozciaganie-gumy': {
    stoi: true,
    przodem: true,
    guma: 'dlonie',
    pozy: [
      {
        ...PRZODEM,
        lokcie: [
          [111, 55],
          [89, 55],
        ],
        dlonie: [
          [122, 60],
          [78, 60],
        ],
      },
      {
        ...PRZODEM,
        lokcie: [
          [127, 55],
          [73, 55],
        ],
        dlonie: [
          [155, 60],
          [45, 60],
        ],
      },
    ],
  },
  'sciaganie-gumy-z-gory': {
    stoi: true,
    przodem: true,
    guma: 'dlonie',
    skala: 0.85,
    pozy: [
      {
        ...PRZODEM,
        lokcie: [
          [125, 62],
          [75, 62],
        ],
        dlonie: [
          [152, 66],
          [48, 66],
        ],
      },
      {
        ...PRZODEM,
        lokcie: [
          [120, 30],
          [80, 30],
        ],
        dlonie: [
          [126, 3],
          [74, 3],
        ],
      },
    ],
  },
  'martwy-ciag-z-guma': { stoi: true, guma: 'stopy', pozy: POZY_MARTWEGO_CIAGU },
  'unoszenie-tulowia': {
    stoi: false,
    pozy: [
      {
        biodro: [90, 174],
        bark: [142, 172],
        dlonie: oba([86, 165]),
        stopy: oba([10, 176]),
      },
      {
        biodro: [90, 174],
        bark: [140, 160],
        dlonie: oba([84, 166]),
        stopy: oba([10, 176]),
      },
    ],
  },
  deska: {
    stoi: true,
    pozy: [DESKA_STOI, { ...DESKA, bark: [144, 152], biodro: [95, 159], kolana: oba([56, 163]) }],
  },
  brzuszki: {
    stoi: true,
    pozy: [
      { ...LEZY, plecy: [86, 172], dlonie: oba([112, 163]) },
      { ...LEZY, ...BARKI_W_GORZE, dlonie: oba([126, 148]) },
    ],
  },
  'ptak-pies': {
    stoi: false,
    pozy: naZmiane(NA_CZWORAKACH, {
      ...NA_CZWORAKACH,
      dlonie: [
        [190, 118],
        [136, 178],
      ],
      kolana: [
        [86, 176],
        [46, 140],
      ],
      stopy: [
        [48, 178],
        [8, 146],
      ],
    }),
  },
  'unoszenie-nog': {
    stoi: false,
    pozy: [
      { ...NOGI_W_GORE, kolana: oba([150, 160]), stopy: oba([188, 168]) },
      { ...NOGI_W_GORE, kolana: oba([116, 132]), stopy: oba([133, 96]) },
    ],
  },
  'unoszenie-prostych-nog': {
    stoi: false,
    pozy: [
      { ...NOGI_W_GORE, kolana: oba([150, 164]), stopy: oba([188, 156]) },
      { ...NOGI_W_GORE, kolana: oba([118, 133]), stopy: oba([124, 94]) },
    ],
  },
  wspinaczka: {
    stoi: true,
    pozy: naZmiane(PODPOR, {
      ...PODPOR,
      stopy: [
        [110, 167],
        [22, 170],
      ],
      kolana: [
        [131, 138],
        [59, 156],
      ],
      palce: [
        [117, 174],
        [25, 180],
      ],
    }),
  },
  // Pozycja stoi w miejscu, więc rusza się tylko oddech.
  'krzeselko-przy-scianie': {
    stoi: true,
    sciana: 65,
    pozy: [KRZESELKO, { ...KRZESELKO, bark: [76, 88], glowa: [84, 66], dlonie: oba([102, 134]) }],
  },
  'przysiad-na-krzeslo': {
    stoi: true,
    krzeslo: [80, 151],
    pozy: [
      { biodro: [100, 102], bark: [100, 50], dlonie: oba([104, 104]), stopy: oba([100, 180]) },
      { biodro: [66, 142], bark: [88, 95], dlonie: oba([140, 98]), stopy: oba([100, 180]) },
    ],
  },
  'przysiad-w-wykroku': {
    stoi: true,
    pozy: [
      { ...STOPY_W_ROZKROKU, biodro: [84, 110], bark: [84, 58], dlonie: oba([88, 112]) },
      { ...STOPY_W_ROZKROKU, biodro: [84, 132], bark: [84, 80], dlonie: oba([88, 134]) },
    ],
  },
  'przysiad-bulgarski': { stoi: true, krzeslo: KRZESLO_ZA_STOPA, pozy: POZY_BULGARSKIE },
  'przysiad-bulgarski-z-hantlami': {
    stoi: true,
    hantle: true,
    krzeslo: KRZESLO_ZA_STOPA,
    pozy: POZY_BULGARSKIE,
  },
  // Biodra idą w górę na obu nogach, a noga prostuje się dopiero na górze.
  'most-na-jednej-nodze': {
    stoi: true,
    pozy: [
      MOST_NA_GORZE,
      PROSTA_BLIZSZA,
      MOST_NA_GORZE,
      MOST_NA_DOLE,
      MOST_NA_GORZE,
      PROSTA_DALSZA,
      MOST_NA_GORZE,
      MOST_NA_DOLE,
    ],
  },
  'wspiecia-przy-scianie': {
    stoi: true,
    sciana: 152,
    pozy: [
      { ...NA_BACZNOSC, dlonie: oba([146, 70]), stopy: oba([100, 180]) },
      {
        biodro: [102, 90],
        bark: [102, 38],
        dlonie: oba([146, 70]),
        stopy: oba([102, 168]),
        palce: oba([110, 180]),
      },
    ],
  },
  'wspiecia-jednonoz': {
    stoi: true,
    sciana: 152,
    pozy: [
      {
        ...NA_BACZNOSC,
        dlonie: oba([146, 70]),
        stopy: [
          [100, 180],
          [72, 150],
        ],
        palce: [
          [110, 180],
          [66, 158],
        ],
      },
      {
        biodro: [102, 90],
        bark: [102, 38],
        dlonie: oba([146, 70]),
        stopy: [
          [102, 168],
          [74, 138],
        ],
        palce: [
          [110, 180],
          [68, 146],
        ],
      },
    ],
  },
  'krzeselko-wysokie': {
    stoi: true,
    sciana: 65,
    pozy: [
      { ...KRZESELKO, biodro: [76, 122], bark: [76, 67], glowa: [84, 45], dlonie: oba([98, 114]) },
      { ...KRZESELKO, biodro: [76, 122], bark: [76, 70], glowa: [84, 48], dlonie: oba([98, 116]) },
    ],
  },
  'krzeselko-z-marszem': {
    stoi: true,
    sciana: 65,
    pozy: naZmiane(KRZESELKO, {
      ...KRZESELKO,
      stopy: [
        [118, 162],
        [116, 180],
      ],
    }),
  },
  'deska-na-kolanach': {
    stoi: false,
    pozy: [
      {
        ...DESKA,
        bark: [144, 150],
        biodro: [94, 164],
        kolana: oba([56, 176]),
        stopy: oba([24, 166]),
      },
      {
        ...DESKA,
        bark: [144, 152],
        biodro: [94, 166],
        kolana: oba([56, 176]),
        stopy: oba([24, 166]),
      },
    ],
  },
  'deska-z-unoszeniem-stop': {
    stoi: true,
    pozy: naZmiane(DESKA_STOI, {
      ...DESKA_STOI,
      stopy: [
        [17, 153],
        [17, 168],
      ],
      kolana: [
        [56, 155],
        [56, 162],
      ],
      palce: [
        [9, 159],
        [20, 180],
      ],
    }),
  },
  'deska-bokiem-na-kolanach': {
    stoi: false,
    przodem: true,
    pozy: [
      { ...BOKIEM, biodro: [94, 164], kolana: oba([56, 176]), stopy: oba([26, 163]) },
      { ...BOKIEM_ODDECH, biodro: [94, 166], kolana: oba([56, 176]), stopy: oba([26, 163]) },
    ],
  },
  'deska-bokiem': {
    stoi: false,
    przodem: true,
    pozy: [
      BOKIEM_NOGI_PROSTE,
      {
        ...BOKIEM_NOGI_PROSTE,
        ...BOKIEM_ODDECH,
        biodro: [94, 163],
        kolana: oba([55, 171]),
      },
    ],
  },
  'deska-bokiem-z-noga': {
    stoi: false,
    przodem: true,
    pozy: [
      BOKIEM_NOGI_PROSTE,
      {
        ...BOKIEM_NOGI_PROSTE,
        kolana: [
          [56, 149],
          [55, 170],
        ],
        stopy: [
          [18, 137],
          [16, 178],
        ],
      },
    ],
  },
  'martwy-robak-nogi': {
    stoi: false,
    pozy: naZmiane(ROBAK_START, {
      ...ROBAK_START,
      stopy: [
        [189, 160],
        [154, 128],
      ],
    }),
  },
  'ptak-pies-nogi': {
    stoi: false,
    pozy: naZmiane(NA_CZWORAKACH, {
      ...NA_CZWORAKACH,
      kolana: [
        [46, 140],
        [86, 176],
      ],
      stopy: [
        [8, 146],
        [48, 178],
      ],
    }),
  },
  'brzuszki-wolne': {
    stoi: true,
    pozy: [
      { ...LEZY, plecy: [86, 172], lokcie: oba([80, 154]), dlonie: oba([66, 158]) },
      { ...LEZY, ...BARKI_W_GORZE, lokcie: oba([94, 152]), dlonie: oba([82, 145]) },
    ],
  },
  'unoszenie-zgietych-nog': {
    stoi: false,
    pozy: [
      { ...NOGI_W_GORE, kolana: oba([140, 143]), stopy: oba([166, 173]) },
      { ...NOGI_W_GORE, kolana: oba([112, 132]), stopy: oba([152, 132]) },
    ],
  },
  'unoszenie-tulowia-latwe': {
    stoi: false,
    pozy: [
      {
        biodro: [90, 174],
        bark: [142, 172],
        lokcie: oba([118, 160]),
        dlonie: oba([138, 180]),
        stopy: oba([10, 176]),
      },
      {
        biodro: [90, 174],
        bark: [140, 160],
        lokcie: oba([115, 162]),
        dlonie: oba([138, 180]),
        stopy: oba([10, 176]),
      },
    ],
  },
  'unoszenie-tulowia-rece-w-przod': {
    stoi: false,
    skala: 0.9,
    pozy: [
      {
        biodro: [90, 174],
        bark: [142, 172],
        glowa: [159, 155],
        lokcie: oba([169, 175]),
        dlonie: oba([196, 177]),
        stopy: oba([10, 176]),
      },
      {
        biodro: [90, 174],
        bark: [140, 160],
        glowa: [158, 141],
        lokcie: oba([167, 162]),
        dlonie: oba([194, 162]),
        stopy: oba([10, 176]),
      },
    ],
  },
  'wspinaczka-przy-blacie': {
    stoi: true,
    blat: [157, 111],
    pozy: naZmiane(PODPOR_PRZY_BLACIE, {
      ...PODPOR_PRZY_BLACIE,
      stopy: [
        [112, 140],
        [46, 176],
      ],
      kolana: [
        [129, 104],
        [68, 145],
      ],
      palce: [
        [120, 146],
        [55, 181],
      ],
    }),
  },
  'rozgrzewka-marsz': { stoi: true, pozy: naZmiane(STOI_ROWNO, MARSZ) },
  'rozgrzewka-piety': { stoi: true, pozy: naZmiane(STOI_ROWNO, PIETA_W_PRZOD) },
  'rozgrzewka-kolana': { stoi: true, pozy: naZmiane(STOI_ROWNO, KOLANO_W_GORE) },
  // Barki zataczają koło, a głowa i dół tułowia zostają w miejscu.
  'rozgrzewka-barki': {
    stoi: true,
    pozy: [
      { ...BARKI, bark: [92, 51], dlonie: oba([94, 105]), stopy: oba([100, 180]) },
      {
        ...BARKI,
        bark: [100, 47],
        dlonie: oba([102, 101]),
        stopy: [
          [108, 162],
          [100, 180],
        ],
      },
      { ...BARKI, bark: [108, 51], dlonie: oba([110, 105]), stopy: oba([100, 180]) },
      {
        ...BARKI,
        bark: [100, 57],
        dlonie: oba([102, 111]),
        stopy: [
          [100, 180],
          [108, 162],
        ],
      },
    ],
  },
  'rozgrzewka-ugiecia': {
    stoi: true,
    pozy: [
      { biodro: [100, 102], bark: [100, 50], dlonie: oba([154, 54]), stopy: oba([100, 180]) },
      { biodro: [93, 112], bark: [102, 60], dlonie: oba([156, 64]), stopy: oba([100, 180]) },
    ],
  },
} satisfies Record<string, Ludzik>;

/** Stopnie, których rysunek nie różni się od zwykłej wersji: inne tempo, głębokość albo chwyt niewidoczny z boku. */
const JAK_ZWYKLE: Record<string, keyof typeof RYSUNKI> = {
  'pompki-wolne': 'pompki',
  'przysiad-wolny': 'przysiad',
  'przysiad-sumo-plytki': 'przysiad-sumo',
  'przysiad-sumo-wolny': 'przysiad-sumo',
  'wykroki-plytkie': 'wykroki-naprzemienne',
  'wykroki-wolne': 'wykroki-naprzemienne',
  'wykroki-w-tyl-plytkie': 'wykroki-w-tyl',
  'wykroki-w-tyl-wolne': 'wykroki-w-tyl',
  'wykroki-w-bok-krotkie': 'wykroki-w-bok',
  'wykroki-w-bok-wolne': 'wykroki-w-bok',
  'most-biodrowy-niski': 'most-biodrowy',
  'martwy-robak-wolny': 'martwy-robak',
  'ptak-pies-wolny': 'ptak-pies',
  'brzuszki-plytkie': 'brzuszki',
  'wspinaczka-szybka': 'wspinaczka',
  'przysiad-z-hantlami-wolny': 'przysiad-z-hantlami',
  'przysiad-bulgarski-wolny': 'przysiad-bulgarski-z-hantlami',
  'wykroki-w-tyl-z-hantlami-wolne': 'wykroki-w-tyl-z-hantlami',
  'martwy-ciag-z-hantlami-wolny': 'martwy-ciag-z-hantlami',
  'wyciskanie-nad-glowe-wolne': 'wyciskanie-nad-glowe',
  'wyciskanie-na-podlodze-wolne': 'wyciskanie-na-podlodze',
  'unoszenie-hantli-bokiem-wolne': 'unoszenie-hantli-bokiem',
  'wyciskanie-na-podlodze-oburacz': 'wyciskanie-na-podlodze',
  'wyprost-ramion-w-gore-wolny': 'wyprost-ramion-w-gore',
};

export const LUDZIKI: Readonly<Record<string, Ludzik>> = {
  ...RYSUNKI,
  ...Object.fromEntries(Object.entries(JAK_ZWYKLE).map(([id, zwykle]) => [id, RYSUNKI[zwykle]])),
};

function pomniejsz([x, y]: Punkt, skala: number): Punkt {
  return [100 + (x - 100) * skala, 184 + (y - 184) * skala];
}

function miedzy(a: Punkt, b: Punkt, t: number): Punkt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function dlugosc(a: Punkt, b: Punkt): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

/** Staw między dwoma punktami, gdy obie kości mają tę samą długość. Strona 1 albo −1: kierunek zgięcia. */
function staw(a: Punkt, b: Punkt, dlugosc: number, strona: 1 | -1): Punkt {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const d = Math.hypot(dx, dy);
  const wysokosc = Math.sqrt(Math.max(0, dlugosc ** 2 - (d / 2) ** 2));
  const srodek = miedzy(a, b, 0.5);
  return [srodek[0] + ((strona * dy) / d) * wysokosc, srodek[1] - ((strona * dx) / d) * wysokosc];
}

/** Kolano między dwiema pozami: krąży wokół biodra, żeby udo się po drodze nie skracało. */
function luk(
  [biodroA, kolanoA]: readonly [Punkt, Punkt],
  [biodroB, kolanoB]: readonly [Punkt, Punkt],
  t: number,
): Punkt {
  const udo = ([bx, by]: Punkt, [kx, ky]: Punkt) => ({
    kat: Math.atan2(ky - by, kx - bx),
    dlugosc: Math.hypot(kx - bx, ky - by),
  });
  const [a, b] = [udo(biodroA, kolanoA), udo(biodroB, kolanoB)];
  // Krótszą drogą dookoła.
  const obrot = Math.atan2(Math.sin(b.kat - a.kat), Math.cos(b.kat - a.kat));
  const kat = a.kat + obrot * t;
  const dlugosc = a.dlugosc + (b.dlugosc - a.dlugosc) * t;
  const [x, y] = miedzy(biodroA, biodroB, t);
  const najnizej = Math.max(kolanoA[1], kolanoB[1], KOLANO_NAD_PODLOGA);
  return [x + dlugosc * Math.cos(kat), Math.min(najnizej, y + dlugosc * Math.sin(kat))];
}

/** Ułożenie ciała dla fazy ruchu: 0 to pierwsza poza, 1 druga, 0.5 połowa drogi między nimi. */
export function szkielet({ pozy, przodem, guma, skala = 1 }: Ludzik, faza: number): Szkielet {
  const numer = Math.floor(faza) % pozy.length;
  const a = element(pozy, numer);
  const b = element(pozy, (numer + 1) % pozy.length);
  const t = (1 - Math.cos(Math.PI * (faza % 1))) / 2;

  const biodro = miedzy(a.biodro, b.biodro, t);
  const bark = miedzy(a.bark, b.bark, t);
  const tulow = Math.hypot(bark[0] - biodro[0], bark[1] - biodro[1]);
  const glowa =
    a.glowa && b.glowa ? miedzy(a.glowa, b.glowa, t) : miedzy(biodro, bark, 1 + SZYJA / tulow);

  const naZewnatrz = (i: 0 | 1) => (i === 0 ? 1 : -1);
  const palcePozy = (poza: Poza, i: 0 | 1): Punkt => {
    const [x, y] = poza.stopy[i];
    return poza.palce?.[i] ?? [x + STOPA * (przodem ? naZewnatrz(i) : 1), y];
  };
  const palce = (i: 0 | 1) => miedzy(palcePozy(a, i), palcePozy(b, i), t);

  const reka = (i: 0 | 1): Konczyna => {
    const dlon = miedzy(a.dlonie[i], b.dlonie[i], t);
    const lokiec =
      a.lokcie && b.lokcie
        ? miedzy(a.lokcie[i], b.lokcie[i], t)
        : staw(bark, dlon, RAMIE, przodem ? naZewnatrz(i) : -1);
    return [bark, lokiec, dlon];
  };
  const noga = (i: 0 | 1): Konczyna => {
    const stopa = miedzy(a.stopy[i], b.stopy[i], t);
    const kolano =
      a.kolana && b.kolana
        ? luk([a.biodro, a.kolana[i]], [b.biodro, b.kolana[i]], t)
        : staw(biodro, stopa, NOGA, przodem ? naZewnatrz(i) : 1);
    return [biodro, kolano, stopa];
  };
  const mala = (p: Punkt) => pomniejsz(p, skala);
  const konczyna = ([p, q, r]: Konczyna): Konczyna => [mala(p), mala(q), mala(r)];
  const rece = [konczyna(reka(0)), konczyna(reka(1))] as const;
  const nogi = [konczyna(noga(0)), konczyna(noga(1))] as const;
  const czubki = [mala(palce(0)), mala(palce(1))] as const;
  const zaczep = (i: 0 | 1) => [rece[i][2], miedzy(nogi[i][2], czubki[i], 0.5)] as const;
  return {
    glowa: mala(glowa),
    tulow: [mala(biodro), mala(bark)],
    plecy: a.plecy && b.plecy && mala(miedzy(a.plecy, b.plecy, t)),
    rece,
    nogi,
    palce: czubki,
    guma:
      guma === 'stopy'
        ? [zaczep(0), zaczep(1)]
        : guma === 'dlonie'
          ? [[rece[0][2], rece[1][2]]]
          : [],
  };
}

/** Część ciała do podświetlenia w objaśnieniach. */
export type Miejsce =
  | 'stopy'
  | 'piety'
  | 'kolana'
  | 'uda'
  | 'nogi'
  | 'biodra'
  | 'brzuch'
  | 'dol-plecow'
  | 'klatka'
  | 'tulow'
  | 'barki'
  | 'glowa'
  | 'rece'
  | 'lokcie'
  | 'dlonie'
  | 'przednia-stopa'
  | 'przednia-pieta'
  | 'przednia-noga'
  | 'przednie-kolano'
  | 'tylna-stopa'
  | 'tylne-kolano'
  | 'prostowana-noga'
  | 'prostowana-stopa'
  | 'unoszona-noga'
  | 'unoszona-stopa'
  | 'wyciagana-dlon'
  | 'oparty-lokiec';

/** Linie, które zaznaczają miejsca na ciele; miejsce punktowe to linia z dwoma takimi samymi punktami. */
export function linieMiejsc(s: Szkielet, miejsca: readonly Miejsce[]): (readonly Punkt[])[] {
  const { nogi, rece, palce } = s;
  const [biodro, bark] = s.tulow;
  const punkt = (p: Punkt) => [p, p];
  const plecy = s.plecy ?? miedzy(biodro, bark, 0.5);
  const doPlecow = dlugosc(biodro, plecy);
  const zgiecie = doPlecow / (doPlecow + dlugosc(plecy, bark));
  /** Punkt pleców w podanej części drogi od biodra do barku. */
  const naPlecach = (t: number) =>
    t < zgiecie
      ? miedzy(biodro, plecy, t / zgiecie)
      : miedzy(plecy, bark, (t - zgiecie) / (1 - zgiecie));
  const odcinek = (od: number, dokad: number) => [
    naPlecach(od),
    ...(s.plecy && od < zgiecie && zgiecie < dokad ? [s.plecy] : []),
    naPlecach(dokad),
  ];
  const stopa = (i: 0 | 1) => [nogi[i][2], palce[i]];
  const zBiodra = ([, , koniec]: Konczyna) => dlugosc(biodro, koniec);

  // Postacie z boku patrzą w prawo, więc przednia noga ma stopę dalej w prawo.
  const przednia = nogi[1][2][0] > nogi[0][2][0] ? 1 : 0;
  const tylna = przednia === 0 ? 1 : 0;
  const prostowana = zBiodra(nogi[1]) > zBiodra(nogi[0]) ? 1 : 0;
  const unoszona = nogi[1][2][1] < nogi[0][2][1] ? 1 : 0;
  const wyciagana = zBiodra(rece[1]) > zBiodra(rece[0]) ? 1 : 0;
  const oparty = rece[1][1][1] > rece[0][1][1] ? 1 : 0;

  const linie: Record<Miejsce, () => (readonly Punkt[])[]> = {
    stopy: () => [stopa(0), stopa(1)],
    piety: () => nogi.map((n) => punkt(n[2])),
    kolana: () => nogi.map((n) => punkt(n[1])),
    uda: () => nogi.map((n) => [n[0], n[1]]),
    nogi: () => [...nogi],
    biodra: () => [punkt(biodro)],
    brzuch: () => [odcinek(0.25, 0.5)],
    'dol-plecow': () => [odcinek(0, 0.4)],
    klatka: () => [odcinek(0.65, 0.95)],
    tulow: () => [odcinek(0, 1)],
    barki: () => [punkt(bark)],
    glowa: () => [punkt(s.glowa)],
    rece: () => [...rece],
    lokcie: () => rece.map((r) => punkt(r[1])),
    dlonie: () => rece.map((r) => punkt(r[2])),
    'przednia-stopa': () => [stopa(przednia)],
    'przednia-pieta': () => [punkt(nogi[przednia][2])],
    'przednia-noga': () => [[...nogi[przednia], palce[przednia]]],
    'przednie-kolano': () => [punkt(nogi[przednia][1])],
    'tylna-stopa': () => [stopa(tylna)],
    'tylne-kolano': () => [punkt(nogi[tylna][1])],
    'prostowana-noga': () => [nogi[prostowana]],
    'prostowana-stopa': () => [punkt(nogi[prostowana][2])],
    'unoszona-noga': () => [nogi[unoszona]],
    'unoszona-stopa': () => [stopa(unoszona)],
    'wyciagana-dlon': () => [punkt(rece[wyciagana][2])],
    'oparty-lokiec': () => [punkt(rece[oparty][1])],
  };
  return miejsca.flatMap((m) => linie[m]());
}

/** Najmniejszy kwadrat z całym ciałem (x, y, bok), żeby leżący ludzik był na miniaturze czytelny. */
export function kadr(s: Szkielet): readonly [x: number, y: number, bok: number] {
  const punkty = [s.glowa, ...s.rece.flat(), ...s.nogi.flat()];
  const xy = [0, 1].map((os) => {
    const wartosci = punkty.map((p) => element(p, os));
    return { od: Math.min(...wartosci), do: Math.max(...wartosci) };
  });
  const [x, y] = [element(xy, 0), element(xy, 1)];
  const bok = Math.max(x.do - x.od, y.do - y.od) + 2 * MARGINES;
  return [(x.od + x.do - bok) / 2, (y.od + y.do - bok) / 2, bok];
}
