import { element } from './lista';
import { sprzetCwiczenia } from './teksty';
import {
  CWICZENIA_POZA_TRENINGAMI,
  PARTIE,
  szacowaneMinuty,
  TRENINGI,
  type Cwiczenie,
  type Partia,
  type Trening,
  type WlasneCwiczenie,
} from './treningi';

/** Rząd filtra: w jednym rzędzie wybrana jest najwyżej jedna opcja. */
export type Filtr<T> = {
  nazwa: string;
  opcje: readonly { nazwa: string; pasuje: (t: T) => boolean }[];
};

/** Nazwa rzędu → nazwa wybranej opcji. */
export type Wybrane = Readonly<Record<string, string>>;

export type CwiczenieZTreningami = Cwiczenie & {
  partia: Partia | undefined;
  treningi: readonly Trening[];
};

/** Opis partii z treningu → opcja filtra. Opisy pisane małymi literami jak opcja daje Kreator. */
const PARTIE_TRENINGOW: Record<string, Partia | 'Całe ciało'> = {
  'całe ciało': 'Całe ciało',
  nogi: 'Nogi',
  góra: 'Góra',
  core: 'Core',
  'nogi i pośladki': 'Nogi',
  'klatka, barki, triceps': 'Góra',
  plecy: 'Góra',
  'brzuch i plecy': 'Core',
};

// Partie leżą tu, a nie w ćwiczeniach, bo treść treningu trafia do zapisu na telefonie.
const PARTIE_CWICZEN: Record<string, Partia> = {
  przysiad: 'Nogi',
  'pompki-na-kolanach': 'Góra',
  'wykroki-naprzemienne': 'Nogi',
  'most-biodrowy': 'Nogi',
  'martwy-robak': 'Core',
  'przysiad-z-hantlami': 'Nogi',
  'przysiad-bulgarski': 'Nogi',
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
  'deska-bokiem': 'Core',
  brzuszki: 'Core',
  'ptak-pies': 'Core',
  'unoszenie-nog': 'Core',
  wspinaczka: 'Core',
};

export function partiaCwiczenia(
  id: string,
  wlasne: readonly WlasneCwiczenie[],
): Partia | undefined {
  return PARTIE_CWICZEN[id] ?? wlasne.find((c) => c.id === id)?.partia;
}

function filtrPartii<T>(partia: (t: T) => string | undefined, nazwy: readonly string[]): Filtr<T> {
  return {
    nazwa: 'Partia',
    opcje: nazwy.map((nazwa) => ({ nazwa, pasuje: (t) => partia(t) === nazwa })),
  };
}

function filtrSprzetu<T>(sprzet: (t: T) => string): Filtr<T> {
  return {
    nazwa: 'Sprzęt',
    opcje: [
      { nazwa: 'Bez sprzętu', pasuje: (t) => sprzet(t) === 'bez sprzętu' },
      { nazwa: 'Hantle', pasuje: (t) => sprzet(t).includes('hant') },
      { nazwa: 'Guma', pasuje: (t) => sprzet(t).includes('guma') },
    ],
  };
}

export const FILTRY_TRENINGOW: readonly Filtr<Trening>[] = [
  filtrPartii((t) => PARTIE_TRENINGOW[t.partia], ['Całe ciało', ...PARTIE]),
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
  filtrPartii((c) => c.partia, PARTIE),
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

/** Wszystkie ćwiczenia, gotowe i własne, bez powtórek; każde z podanymi treningami, w których jest. */
export function cwiczeniaZTreningow(
  treningi: readonly Trening[],
  wlasne: readonly WlasneCwiczenie[] = [],
): CwiczenieZTreningami[] {
  // Gotowe z oryginałów: ćwiczenie usunięte ze zmienionego treningu dalej da się dodać.
  const gotowe = new Map(
    [...TRENINGI.flatMap((t) => t.cwiczenia), ...CWICZENIA_POZA_TRENINGAMI].map((c) => [c.id, c]),
  );
  return [...gotowe.values(), ...wlasne].map((c) => ({
    ...c,
    partia: partiaCwiczenia(c.id, wlasne),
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
