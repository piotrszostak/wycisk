import { element } from './lista';
import { sprzetCwiczenia } from './teksty';
import { szacowaneMinuty, type Cwiczenie, type Trening } from './treningi';

/** Rząd filtra: w jednym rzędzie wybrana jest najwyżej jedna opcja. */
export type Filtr<T> = {
  nazwa: string;
  opcje: readonly { nazwa: string; pasuje: (t: T) => boolean }[];
};

/** Nazwa rzędu → nazwa wybranej opcji. */
export type Wybrane = Readonly<Record<string, string>>;

export type CwiczenieZTreningami = Cwiczenie & { treningi: readonly Trening[] };

type PartiaCwiczenia = 'Nogi' | 'Góra' | 'Core';

// Partie leżą tu, a nie w treningach, bo treść treningu trafia do zapisu na telefonie.
const PARTIE_TRENINGOW: Record<string, PartiaCwiczenia | 'Całe ciało'> = {
  'cale-cialo-15': 'Całe ciało',
  'nogi-i-posladki': 'Nogi',
  'przysiady-i-wykroki': 'Nogi',
  'gora-push': 'Góra',
  'plecy-z-guma': 'Góra',
  'core-20': 'Core',
};

const PARTIE_CWICZEN: Record<string, PartiaCwiczenia> = {
  przysiad: 'Nogi',
  'pompki-na-kolanach': 'Góra',
  'wykroki-naprzemienne': 'Nogi',
  'most-biodrowy': 'Nogi',
  'martwy-robak': 'Core',
  'przysiad-z-hantlami': 'Nogi',
  'wykroki-w-tyl-z-hantlami': 'Nogi',
  'martwy-ciag-z-hantlami': 'Nogi',
  'most-biodrowy-z-hantlem': 'Nogi',
  'krzeselko-przy-scianie': 'Nogi',
  'wykroki-w-tyl': 'Nogi',
  'przysiad-sumo': 'Nogi',
  'wykroki-w-bok': 'Nogi',
  'wspiecia-na-palce': 'Nogi',
  pompki: 'Góra',
  'wyciskanie-nad-glowe': 'Góra',
  'wyciskanie-na-podlodze': 'Góra',
  'unoszenie-hantli-bokiem': 'Góra',
  'wyprost-ramion-w-gore': 'Góra',
  'wioslowanie-guma': 'Góra',
  'rozciaganie-gumy': 'Góra',
  'sciaganie-gumy-z-gory': 'Góra',
  'martwy-ciag-z-guma': 'Nogi',
  'unoszenie-tulowia': 'Core',
  deska: 'Core',
  brzuszki: 'Core',
  'ptak-pies': 'Core',
  'unoszenie-nog': 'Core',
  wspinaczka: 'Core',
};

function filtrPartii<T extends { id: string }>(
  partie: Record<string, string>,
  nazwy: readonly string[],
): Filtr<T> {
  return {
    nazwa: 'Partia',
    opcje: nazwy.map((nazwa) => ({ nazwa, pasuje: (t) => partie[t.id] === nazwa })),
  };
}

function filtrSprzetu<T>(sprzet: (t: T) => string): Filtr<T> {
  return {
    nazwa: 'Sprzęt',
    opcje: [
      { nazwa: 'Bez sprzętu', pasuje: (t) => sprzet(t) === 'bez sprzętu' },
      { nazwa: 'Hantle', pasuje: (t) => ['hantel', 'hantle'].includes(sprzet(t)) },
      { nazwa: 'Guma', pasuje: (t) => sprzet(t) === 'guma' },
    ],
  };
}

export const FILTRY_TRENINGOW: readonly Filtr<Trening>[] = [
  filtrPartii(PARTIE_TRENINGOW, ['Całe ciało', 'Nogi', 'Góra', 'Core']),
  {
    nazwa: 'Czas',
    opcje: [
      { nazwa: '≤ 20 min', pasuje: (t) => szacowaneMinuty(t) <= 20 },
      {
        nazwa: '20–40',
        pasuje: (t) => szacowaneMinuty(t) > 20 && szacowaneMinuty(t) <= 40,
      },
      { nazwa: '40+', pasuje: (t) => szacowaneMinuty(t) > 40 },
    ],
  },
  filtrSprzetu((t) => t.sprzet),
  {
    nazwa: 'Poziom',
    opcje: ['Łatwy', 'Średni', 'Trudny'].map((nazwa) => ({
      nazwa,
      pasuje: (t) => t.poziom === nazwa.toLowerCase(),
    })),
  },
];

export const FILTRY_CWICZEN: readonly Filtr<CwiczenieZTreningami>[] = [
  filtrPartii(PARTIE_CWICZEN, ['Nogi', 'Góra', 'Core']),
  filtrSprzetu(sprzetCwiczenia),
];

/** Elementy pasujące do wybranej opcji w każdym rzędzie; rząd bez wyboru niczego nie odsiewa. */
export function przefiltruj<T>(
  lista: readonly T[],
  filtry: readonly Filtr<T>[],
  wybrane: Wybrane,
): T[] {
  const warunki = filtry.flatMap((f) => f.opcje.filter((o) => o.nazwa === wybrane[f.nazwa]));
  return lista.filter((t) => warunki.every((o) => o.pasuje(t)));
}

/** Ćwiczenia bez powtórek, każde z treningami, w których jest. */
export function cwiczeniaZTreningow(treningi: readonly Trening[]): CwiczenieZTreningami[] {
  const wszystkie = new Map(treningi.flatMap((t) => t.cwiczenia).map((c) => [c.id, c]));
  return [...wszystkie.values()].map((c) => ({
    ...c,
    treningi: treningi.filter((t) => t.cwiczenia.some(({ id }) => id === c.id)),
  }));
}

/** Pierwszy trening jeszcze nierobiony, a gdy wszystkie były, to najdawniej robiony. Sesje od najnowszej. */
export function proponowany(
  treningi: readonly Trening[],
  sesje: readonly { treningId: string }[],
): Trening {
  const kiedy = (t: Trening) => {
    const numer = sesje.findIndex((s) => s.treningId === t.id);
    return numer === -1 ? Infinity : numer;
  };
  return treningi.reduce((a, b) => (kiedy(b) > kiedy(a) ? b : a), element(treningi, 0));
}
