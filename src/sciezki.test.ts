import { expect, test } from 'vitest';
import * as sciezki from './sciezki';
import { obciazenie, SCIEZKI, tempo, wyglad } from './sciezki';
import {
  CALE_CIALO_15,
  CALE_CIALO_B,
  CALE_CIALO_Z_HANTLAMI,
  CORE_20,
  GORA_PUSH,
  PLECY_Z_GUMA,
  TRENINGI,
  type Opor,
  type Trening,
} from './treningi';
import { PUSTY_ZAPIS, type Seria, type Sesja, type Zapis } from './zapis';

const POMPKI = 'pompki-na-kolanach';

/** Dzień stycznia 2027; „dziś” jest 8 stycznia, tuż po próbnych sesjach. */
const stycznia = (dzien: number) => Date.UTC(2027, 0, dzien, 17);
const naStopniach = (t: Trening, z: Zapis, teraz = stycznia(8)) => sciezki.naStopniach(t, z, teraz);
const pytanieOStopien = (t: Trening, z: Zapis, teraz = stycznia(8)) =>
  sciezki.pytanieOStopien(t, z, teraz);
/** Zapis po odpowiedzi na kartę, która teraz stoi na ekranie. */
function poOdpowiedzi(t: Trening, z: Zapis, tak: boolean): Zapis {
  const pytanie = pytanieOStopien(t, z);
  if (!pytanie) throw new Error('Nie ma pytania');
  return { ...z, ...sciezki.odpowiedz(z, t.id, pytanie, tak) };
}

/** Trening z samymi pompkami; dzień stycznia 2027 odróżnia sesje. */
function sesja(dzien: number, serie: number[], stopien?: number, treningId = 'cale-cialo-15') {
  const poczatek = new Date(stycznia(dzien)).toISOString();
  return {
    treningId,
    nazwa: 'Całe ciało 15',
    poczatek,
    koniec: poczatek,
    sekundy: 60,
    trudnosc: null,
    notatka: '',
    cwiczenia: [
      {
        cwiczenieId: POMPKI,
        nazwa: 'Pompki',
        rodzaj: 'powtorzenia',
        hantle: 0,
        ...(stopien && { stopien }),
        plan: { serie: 3, ile: 8 },
        serie: serie.map((ile) => ({ ile, kg: null })),
      },
    ],
  } satisfies Sesja;
}

const zapis = (sesje: Sesja[], stopien?: number): Zapis => ({
  ...PUSTY_ZAPIS,
  sesje,
  ...(stopien && {
    stopnie: [{ treningId: 'cale-cialo-15', cwiczenieId: POMPKI, stopien }],
  }),
});

const pompki = (z: Zapis, t: Trening = CALE_CIALO_15) =>
  naStopniach(t, z).cwiczenia.find((c) => c.id === POMPKI);

test('pompki zaczynają od blatu i ośmiu powtórzeń, a dawne wyniki tego nie zmieniają', () => {
  const start = { nazwa: 'Pompki przy blacie', serie: 3, ile: 8, stopien: 1 };
  expect(pompki(zapis([]))).toMatchObject(start);
  expect(pompki(zapis([sesja(5, [12, 12, 12]), sesja(3, [12, 12, 12])]))).toMatchObject(start);
});

test('zwykłe pompki i pompki na kolanach idą tą samą ścieżką', () => {
  expect(naStopniach(GORA_PUSH, PUSTY_ZAPIS).cwiczenia[0]).toMatchObject({
    id: 'pompki',
    nazwa: 'Pompki przy blacie',
    stopien: 1,
  });
});

test('ćwiczenia bez ścieżki zostają bez zmian', () => {
  const wlasne: Trening = {
    ...PLECY_Z_GUMA,
    cwiczenia: PLECY_Z_GUMA.cwiczenia.map((c, i) => ({ ...c, id: `wlasne-${i}` })),
  };
  expect(naStopniach(wlasne, PUSTY_ZAPIS)).toEqual(wlasne);
});

test('każde ćwiczenie bez sprzętu zaczyna ścieżkę, a pierwszy stopień nie jest dzisiejszą wersją', () => {
  const bezSprzetu = TRENINGI.flatMap((t) => t.cwiczenia).filter((c) => !c.hantle && !c.guma);
  expect(new Set(bezSprzetu.map((c) => c.id)).size).toBe(16);
  for (const c of bezSprzetu) {
    const [na] = naStopniach({ ...CORE_20, cwiczenia: [c] }, PUSTY_ZAPIS).cwiczenia;
    expect(na?.stopien, c.nazwa).toBe(1);
    expect(na?.nazwa).not.toBe(c.nazwa);
    // Wersja bez stopnia (trening przerwany przed ścieżką) ma swoje miejsce na ścieżce.
    expect(SCIEZKI[c.id]?.stopnie).toContainEqual(
      expect.objectContaining({ id: c.id, nazwa: c.nazwa, wskazowka: c.wskazowka }),
    );
  }
});

test('nazwy stopni mieszczą się w Trybie treningu, a to samo id to zawsze ta sama wersja', () => {
  const sciezki = [...new Set(Object.values(SCIEZKI))].map((s) => s?.stopnie ?? []);
  const stopnie = sciezki.flat();
  // Ma 24 znaki, ale wąskie: zmierzona w podglądzie 360×640 stoi w jednym wierszu.
  const zmierzone = 'Wykroki w tył z hantlami';
  for (const { nazwa } of stopnie.filter((s) => s.nazwa !== zmierzone))
    expect(nazwa.length, nazwa).toBeLessThanOrEqual(23);
  // Stopnie różniące się tylko ciężarem albo gumą mają wspólne id, ale nigdy między ścieżkami.
  const wersje = sciezki.flatMap((s) => [
    ...new Set(s.map(({ id, nazwa, wskazowka }) => `${id}|${nazwa}|${wskazowka}`)),
  ]);
  expect(new Set(wersje.map((w) => w.split('|')[0])).size).toBe(wersje.length);
  for (const s of sciezki) expect(new Set(s.map((k) => k.skrot)).size).toBe(s.length);
});

/** Stopnie w kolejności od najłatwiejszego: numer z zapisu, ciężar albo guma, zakres. */
type Oczekiwany = [number, { kg?: number; opor?: Opor }, number, number];
const OD_6_KG: Oczekiwany[] = [
  [1, { kg: 2 }, 8, 20],
  [2, { kg: 6 }, 12, 20],
  [3, { kg: 6 }, 12, 20],
];
const WYKROKI_H: Oczekiwany[] = [
  [1, { kg: 2 }, 12, 20],
  [2, { kg: 6 }, 12, 20],
  [3, { kg: 6 }, 12, 20],
];
const MOST_H: Oczekiwany[] = [
  [1, { kg: 2 }, 8, 20],
  [2, { kg: 6 }, 12, 20],
  [3, { kg: 10 }, 12, 20],
];
const RECE: Oczekiwany[] = [
  [1, { kg: 2 }, 8, 20],
  [4, { kg: 6 }, 12, 20],
  [2, { kg: 6 }, 8, 12],
  [3, { kg: 6 }, 8, 12],
];
const BARKI_BOKIEM: Oczekiwany[] = [
  [1, { kg: 2 }, 8, 20],
  [4, { kg: 2 }, 12, 20],
  [2, { kg: 6 }, 8, 12],
  [3, { kg: 6 }, 8, 12],
];
const WYPROST: Oczekiwany[] = [
  [1, { kg: 2 }, 8, 20],
  [4, { kg: 2 }, 12, 20],
  [2, { kg: 6 }, 8, 12],
  [3, { kg: 10 }, 8, 12],
];
const GUMA: Oczekiwany[] = [
  [1, { opor: 'lekka' }, 8, 12],
  [2, { opor: 'srednia' }, 8, 12],
  [3, { opor: 'mocna' }, 8, 12],
];

test.each<[string, Oczekiwany[]]>([
  ['przysiad-z-hantlami', OD_6_KG],
  ['martwy-ciag-z-hantlami', OD_6_KG],
  ['wykroki-w-tyl-z-hantlami', WYKROKI_H],
  ['most-biodrowy-z-hantlem', MOST_H],
  ['wyciskanie-nad-glowe', RECE],
  ['wyciskanie-na-podlodze', RECE],
  ['unoszenie-hantli-bokiem', BARKI_BOKIEM],
  ['wyprost-ramion-w-gore', WYPROST],
  ['wioslowanie-guma', GUMA],
  ['rozciaganie-gumy', GUMA],
  ['sciaganie-gumy-z-gory', GUMA],
  ['martwy-ciag-z-guma', GUMA],
])('stopnie ze sprzętem: %s', (id, oczekiwane) => {
  const sciezka = SCIEZKI[id]!;
  expect(
    sciezki
      .kolejnosc(sciezka)
      .map((n) => [
        n,
        obciazenie({ id, stopien: n }),
        sciezki.dolZakresu(sciezka, n),
        sciezki.goraZakresu(sciezka, n),
      ]),
  ).toEqual(oczekiwane);
});

test('pierwszy stopień ze sprzętem to wersja z treningu', () => {
  // Przysiad bułgarski zaczyna bez hantli; ma osobny test.
  const zeSprzetem = TRENINGI.flatMap((t) => t.cwiczenia).filter(
    (c) => (c.hantle || c.guma) && c.id !== 'przysiad-bulgarski',
  );
  for (const c of zeSprzetem) {
    expect(SCIEZKI[c.id]?.stopnie[0]).toMatchObject({
      id: c.id,
      nazwa: c.nazwa,
      wskazowka: c.wskazowka,
    });
  }
});

test('przysiad bułgarski: dwa stopnie bez hantli, potem dwa z 2 × 6 kg', () => {
  const [bulgarski] = CALE_CIALO_B.cwiczenia;
  const naStopniuNr = (stopien: number) =>
    naStopniach(CALE_CIALO_B, {
      ...PUSTY_ZAPIS,
      stopnie: [{ treningId: CALE_CIALO_B.id, cwiczenieId: 'przysiad-bulgarski', stopien }],
    }).cwiczenia[0]!;
  expect(bulgarski).toMatchObject({ id: 'przysiad-bulgarski', hantle: 2 });
  expect(
    [1, 2, 3, 4]
      .map(naStopniuNr)
      .map((c) => [c.nazwa, c.hantle, c.ile, wyglad(c), obciazenie(c).kg]),
  ).toEqual([
    ['Przysiad w wykroku', 0, 12, 'przysiad-w-wykroku', undefined],
    ['Przysiad bułgarski', 0, 12, 'przysiad-bulgarski', undefined],
    ['Bułgarski z hantlami', 2, 12, 'przysiad-bulgarski-z-hantlami', 6],
    ['Wolny bułgarski', 2, 12, 'przysiad-bulgarski-wolny', 6],
  ]);
});

test('deska bokiem: od 30 do 60 s na obie strony, bez „ile wyjdzie” za pierwszym razem', () => {
  const bokiem = naStopniach(CORE_20, PUSTY_ZAPIS).cwiczenia.find((c) => c.id === 'deska-bokiem')!;
  expect(bokiem).toMatchObject({ nazwa: 'Deska bokiem, kolana', ile: 30, stopien: 1 });
  expect(sciezki.goraZakresu(SCIEZKI['deska-bokiem']!, 1)).toBe(60);
  expect(sciezki.dwieStrony(bokiem)).toBe(true);
  expect(sciezki.dwieStrony({ id: 'deska', stopien: 1 })).toBe(false);
  // Bez stopnia (trening bez ścieżki) nikt nie obiecuje zmiany strony.
  expect(sciezki.pierwszyRaz('core-20', bokiem, [], stycznia(8))).toBe(false);
  expect(sciezki.pierwszyRaz('core-20', { id: 'deska', stopien: 1 }, [], stycznia(8))).toBe(true);
});

test('bez stopnia ćwiczenie nie narzuca ciężaru ani gumy', () => {
  expect(obciazenie({ id: 'przysiad-z-hantlami' })).toEqual({});
  expect(obciazenie({ id: 'pompki', stopien: 1 })).toEqual({});
  expect(obciazenie({ id: 'wlasne-1' })).toEqual({});
});

/** Trening z jednym ćwiczeniem ze sprzętem i jego wynik: powtórzenia z ciężarem albo gumą. */
const Z_HANTLAMI: Trening = {
  ...CALE_CIALO_Z_HANTLAMI,
  cwiczenia: CALE_CIALO_Z_HANTLAMI.cwiczenia.filter((c) => c.id === 'przysiad-z-hantlami'),
};
const Z_GUMA: Trening = {
  ...PLECY_Z_GUMA,
  cwiczenia: PLECY_Z_GUMA.cwiczenia.filter((c) => c.id === 'wioslowanie-guma'),
};

function wynik(t: Trening, dzien: number, serie: Seria[], stopien = 1, ile = 8): Sesja {
  const [c] = t.cwiczenia;
  return {
    ...sesja(dzien, [], stopien, t.id),
    cwiczenia: [
      {
        cwiczenieId: c!.id,
        nazwa: c!.nazwa,
        rodzaj: 'powtorzenia',
        hantle: c!.hantle,
        stopien,
        plan: { serie: 3, ile },
        serie,
      },
    ],
  };
}
const zKg = (kg: number, ...ile: number[]) => ile.map((i) => ({ ile: i, kg }));
const naStopniu = (t: Trening, sesje: Sesja[], stopien: number): Zapis => ({
  ...PUSTY_ZAPIS,
  sesje,
  stopnie: [{ treningId: t.id, cwiczenieId: t.cwiczenia[0]!.id, stopien }],
});
const cel = (t: Trening, z: Zapis) => naStopniach(t, z).cwiczenia[0]?.ile;

test('z hantlami 2 kg cel rośnie od 8 do 20, a z 6 kg od 12 do 20', () => {
  expect(cel(Z_HANTLAMI, zapis([]))).toBe(8);
  expect(cel(Z_HANTLAMI, zapis([wynik(Z_HANTLAMI, 5, zKg(2, 15, 14, 14))]))).toBe(15);
  expect(cel(Z_HANTLAMI, zapis([wynik(Z_HANTLAMI, 5, zKg(2, 25, 25, 25))]))).toBe(20);
  expect(cel(Z_HANTLAMI, naStopniu(Z_HANTLAMI, [], 2))).toBe(12);
  const szesc = [wynik(Z_HANTLAMI, 5, zKg(6, 15, 14, 14), 2)];
  expect(cel(Z_HANTLAMI, naStopniu(Z_HANTLAMI, szesc, 2))).toBe(15);
});

test('po dwóch treningach 3×20 z 2 kg pytanie o 6 kg, od 12 powtórzeń', () => {
  const pelne = (kg: number, ile: number) =>
    [5, 3].map((d) => wynik(Z_HANTLAMI, d, zKg(kg, ile, ile, ile)));
  expect(pytanieOStopien(Z_HANTLAMI, zapis(pelne(2, 12)))).toBeNull();
  expect(pytanieOStopien(Z_HANTLAMI, zapis(pelne(2, 20)))).toMatchObject({
    obecne: { nazwa: 'Przysiad z hantlami', stopien: 1 },
    nowe: { nazwa: 'Przysiad z hantlami', ile: 12, stopien: 2 },
    kierunek: 'wyzej',
    granica: 20,
  });
});

test('pytanie o trzeci stopień z 6 kg przychodzi po 3×20', () => {
  const dwa = (ile: number) =>
    naStopniu(
      Z_HANTLAMI,
      [5, 3].map((d) => wynik(Z_HANTLAMI, d, zKg(6, ile, ile, ile), 2)),
      2,
    );
  expect(pytanieOStopien(Z_HANTLAMI, dwa(19))).toBeNull();
  expect(pytanieOStopien(Z_HANTLAMI, dwa(20))).toMatchObject({
    nowe: { nazwa: 'Wolny przysiad, hantle', ile: 12, stopien: 3 },
    kierunek: 'wyzej',
    granica: 20,
  });
});

test('serie z innym ciężarem niż na stopniu nie liczą się do celu ani do pytania', () => {
  const mieszane = [...zKg(2, 20, 20), ...zKg(6, 20)];
  const sesje = [
    wynik(Z_HANTLAMI, 7, mieszane),
    wynik(Z_HANTLAMI, 6, zKg(6, 20, 20, 20)),
    wynik(Z_HANTLAMI, 5, zKg(2, 10, 10, 10)),
  ];
  expect(cel(Z_HANTLAMI, zapis(sesje))).toBe(11);
  expect(pytanieOStopien(Z_HANTLAMI, zapis(sesje))).toBeNull();
});

test('guma: do 12 powtórzeń, a serie z inną gumą się nie liczą', () => {
  const zGuma = (opor: Opor, ile: number): Seria[] =>
    [1, 2, 3].map(() => ({ ile, kg: null, opor }));
  const dwa = (opor: Opor) => [5, 3].map((d) => wynik(Z_GUMA, d, zGuma(opor, 12)));
  expect(cel(Z_GUMA, zapis([wynik(Z_GUMA, 5, zGuma('lekka', 9))]))).toBe(10);
  expect(pytanieOStopien(Z_GUMA, zapis(dwa('mocna')))).toBeNull();
  expect(pytanieOStopien(Z_GUMA, zapis(dwa('lekka')))).toMatchObject({
    nowe: { nazwa: 'Wiosłowanie gumą', ile: 8, stopien: 2 },
    kierunek: 'wyzej',
    granica: 12,
  });
});

/** Wynik deski w Core 20. */
function deska(dzien: number, serie: number[], stopien = 1): Sesja {
  const [c] = sesja(dzien, serie, stopien).cwiczenia;
  return {
    ...sesja(dzien, [], stopien, 'core-20'),
    cwiczenia: [
      {
        ...c,
        hantle: 0,
        plan: { serie: 3, ile: 20 },
        serie: serie.map((ile) => ({ ile, kg: null })),
        cwiczenieId: 'deska',
        nazwa: 'Deska na kolanach',
        rodzaj: 'czas',
      },
    ],
  };
}

test.each<[string, Sesja[], number]>([
  ['zaczyna od 20 sekund', [], 20],
  ['najsłabsza seria + 5 sekund', [deska(5, [30, 27, 25])], 30],
  ['nie ponad 45 sekund', [deska(5, [45, 45, 43])], 45],
  ['nie poniżej 20 sekund', [deska(5, [20, 12, 8])], 20],
])('cel na czas: %s', (_, sesje, ile) => {
  expect(naStopniach(CORE_20, zapis(sesje)).cwiczenia.find((c) => c.id === 'deska')).toMatchObject({
    nazwa: 'Deska na kolanach',
    rodzaj: 'czas',
    ile,
  });
});

test('po dwóch deskach po 45 sekund pytanie o zwykłą, od 20 sekund', () => {
  const sesje = [deska(5, [45, 45, 45]), deska(3, [45, 45, 45])];
  expect(pytanieOStopien(CORE_20, zapis(sesje))).toMatchObject({
    obecne: { id: 'deska', nazwa: 'Deska na kolanach' },
    nowe: { nazwa: 'Deska', ile: 20, stopien: 2 },
    kierunek: 'wyzej',
    granica: 45,
  });
});

test.each<[string, number[], number]>([
  ['najsłabsza seria + 1', [10, 9, 8], 9],
  ['kto robi więcej, idzie szybciej', [12, 11, 11], 12],
  ['nie ponad górę zakresu', [14, 13, 12], 12],
  ['nie poniżej dołu zakresu', [8, 6, 5], 8],
])('cel: %s', (_, serie, cel) => {
  expect(pompki(zapis([sesja(5, serie, 1)]))?.ile).toBe(cel);
});

test('cel liczy się z ostatniego razu z wszystkimi seriami', () => {
  expect(pompki(zapis([sesja(7, [12], 1), sesja(5, [9, 9, 9], 1)]))?.ile).toBe(10);
});

test('cel nie bierze wyników z innego treningu ani z innego stopnia', () => {
  expect(pompki(zapis([sesja(5, [11, 11, 11], 1, 'gora-push')]))?.ile).toBe(8);
  expect(pompki(zapis([sesja(5, [11, 11, 11], 1)], 2))).toMatchObject({
    nazwa: 'Pompki na kolanach',
    ile: 8,
    stopien: 2,
  });
});

const PELNE = [12, 12, 12];

test.each<[string, Zapis, boolean]>([
  ['dwa razy z rzędu', zapis([sesja(5, [13, 12, 12], 1), sesja(3, PELNE, 1)]), true],
  ['dopiero raz', zapis([sesja(5, PELNE, 1)]), false],
  ['jedna seria słabsza', zapis([sesja(5, PELNE, 1), sesja(3, [12, 12, 11], 1)]), false],
  [
    'ze słabszym treningiem pomiędzy',
    zapis([sesja(7, PELNE, 1), sesja(5, [12, 11, 10], 1), sesja(3, PELNE, 1)]),
    false,
  ],
  [
    'przerwany pomiędzy się nie liczy',
    zapis([sesja(7, PELNE, 1), sesja(5, [12], 1), sesja(3, PELNE, 1)]),
    true,
  ],
  ['drugi raz w innym treningu', zapis([sesja(5, PELNE, 1), sesja(3, PELNE, 1, 'x')]), false],
  ['wyniki sprzed ścieżki', zapis([sesja(5, PELNE), sesja(3, PELNE)]), false],
  ['wyniki z poprzedniego stopnia', zapis([sesja(5, PELNE, 1), sesja(3, PELNE, 1)], 2), false],
  ['ostatni stopień', zapis([sesja(5, PELNE, 4), sesja(3, PELNE, 4)], 4), false],
])('pytanie o następny stopień: %s', (_, z, jest) => {
  expect(pytanieOStopien(CALE_CIALO_15, z) !== null).toBe(jest);
});

test('pytanie podaje obecną i następną wersję z celem', () => {
  const z = zapis([sesja(5, PELNE, 1), sesja(3, PELNE, 1)]);
  expect(pytanieOStopien(CALE_CIALO_15, z)).toMatchObject({
    obecne: { id: POMPKI, nazwa: 'Pompki przy blacie', serie: 3 },
    nowe: { nazwa: 'Pompki na kolanach', serie: 3, ile: 8 },
    kierunek: 'wyzej',
    granica: 12,
  });
});

test('„Tak” podnosi stopień tylko w tym treningu', () => {
  const z = zapis([sesja(5, PELNE, 1), sesja(3, PELNE, 1)]);
  const po = poOdpowiedzi(CALE_CIALO_15, z, true);
  expect(pompki(po)).toMatchObject({ nazwa: 'Pompki na kolanach', ile: 8, stopien: 2 });
  expect(pytanieOStopien(CALE_CIALO_15, po)).toBeNull();
  expect(naStopniach(GORA_PUSH, po).cwiczenia[0]?.stopien).toBe(1);
});

test('„Jeszcze nie” wraca dopiero po następnym treningu na górze zakresu', () => {
  const sesje = [sesja(5, PELNE, 1), sesja(3, PELNE, 1)];
  const z = zapis(sesje);
  const po = poOdpowiedzi(CALE_CIALO_15, z, false);
  expect(pompki(po)).toMatchObject({ stopien: 1, ile: 12 });
  const pyta = (nowe: Sesja[]) =>
    pytanieOStopien(CALE_CIALO_15, { ...po, sesje: [...nowe, ...sesje] }) !== null;
  expect(pyta([])).toBe(false);
  expect(pyta([sesja(7, [12, 12, 11], 1)])).toBe(false);
  expect(pyta([sesja(7, PELNE, 1)])).toBe(true);
});

test('odpowiedź po „Jeszcze nie” nie zostawia dwóch wpisów', () => {
  const sesje = [sesja(5, PELNE, 1), sesja(3, PELNE, 1)];
  const nie = poOdpowiedzi(CALE_CIALO_15, zapis(sesje), false);
  const znowu = { ...nie, sesje: [sesja(7, PELNE, 1), ...sesje] };
  expect(poOdpowiedzi(CALE_CIALO_15, znowu, true).stopnie).toEqual([
    { treningId: 'cale-cialo-15', cwiczenieId: POMPKI, stopien: 2 },
  ]);
});

const SLABE = [9, 8, 7];

test.each<[string, Zapis, boolean]>([
  ['dwa razy z rzędu', zapis([sesja(5, SLABE, 2), sesja(3, SLABE, 2)], 2), true],
  ['dopiero raz', zapis([sesja(5, SLABE, 2)], 2), false],
  ['dół zakresu to nie za mało', zapis([sesja(5, [8, 8, 8], 2), sesja(3, SLABE, 2)], 2), false],
  [
    'z dobrym treningiem pomiędzy',
    zapis([sesja(7, SLABE, 2), sesja(5, [9, 9, 8], 2), sesja(3, SLABE, 2)], 2),
    false,
  ],
  [
    'przerwany pomiędzy się nie liczy',
    zapis([sesja(7, SLABE, 2), sesja(5, [3], 2), sesja(3, SLABE, 2)], 2),
    true,
  ],
  ['drugi raz w innym treningu', zapis([sesja(5, SLABE, 2), sesja(3, SLABE, 2, 'x')], 2), false],
  ['pierwszy stopień', zapis([sesja(5, SLABE, 1), sesja(3, SLABE, 1)]), false],
  ['ostatni stopień', zapis([sesja(5, SLABE, 4), sesja(3, SLABE, 4)], 4), true],
])('pytanie o powrót: %s', (_, z, jest) => {
  expect(pytanieOStopien(CALE_CIALO_15, z) !== null).toBe(jest);
});

test('pytanie o powrót podaje łatwiejszą wersję, jej cel i dół zakresu', () => {
  const z = zapis([sesja(5, SLABE, 2), sesja(3, SLABE, 2)], 2);
  expect(pytanieOStopien(CALE_CIALO_15, z)).toMatchObject({
    kierunek: 'nizej',
    obecne: { nazwa: 'Pompki na kolanach', stopien: 2 },
    nowe: { nazwa: 'Pompki przy blacie', stopien: 1, serie: 3, ile: 8 },
    granica: 8,
  });
});

test('„Wróć” daje łatwiejszą wersję od dołu zakresu, mimo dawnych wyników z góry', () => {
  const dawne = [sesja(2, PELNE, 1), sesja(1, PELNE, 1)];
  const z = zapis([sesja(5, SLABE, 2), sesja(3, SLABE, 2), ...dawne], 2);
  const po = poOdpowiedzi(CALE_CIALO_15, z, true);
  expect(pompki(po)).toMatchObject({ nazwa: 'Pompki przy blacie', ile: 8, stopien: 1 });
  expect(pytanieOStopien(CALE_CIALO_15, po)).toBeNull();
  // Jeden pełny trening po powrocie to jeszcze nie dwa z rzędu.
  const raz = { ...po, sesje: [sesja(7, PELNE, 1), ...po.sesje] };
  expect(pompki(raz)?.ile).toBe(12);
  expect(pytanieOStopien(CALE_CIALO_15, raz)).toBeNull();
});

test('„Zostaję” zostawia stopień, a karta wraca po następnym słabszym treningu', () => {
  const sesje = [sesja(5, SLABE, 2), sesja(3, SLABE, 2)];
  const po = poOdpowiedzi(CALE_CIALO_15, zapis(sesje, 2), false);
  expect(pompki(po)).toMatchObject({ stopien: 2, ile: 8 });
  const pyta = (nowe: Sesja[]) =>
    pytanieOStopien(CALE_CIALO_15, { ...po, sesje: [...nowe, ...sesje] }) !== null;
  expect(pyta([])).toBe(false);
  expect(pyta([sesja(7, [8, 8, 8], 2)])).toBe(false);
  expect(pyta([sesja(7, SLABE, 2)])).toBe(true);
});

test('po dwóch treningach poniżej 12 z 6 kg karta proponuje 2 kg', () => {
  const sesje = [5, 3].map((d) => wynik(Z_HANTLAMI, d, zKg(6, 11, 10, 9), 2, 12));
  const pytanie = pytanieOStopien(Z_HANTLAMI, naStopniu(Z_HANTLAMI, sesje, 2));
  expect(pytanie).toMatchObject({ kierunek: 'nizej', nowe: { stopien: 1, ile: 8 }, granica: 12 });
  expect(obciazenie(pytanie!.nowe)).toEqual({ kg: 2 });
});

test('wyniki według dawnego, niższego celu nie pytają o powrót', () => {
  const sesje = [5, 3].map((d) => wynik(Z_HANTLAMI, d, zKg(6, 9, 9, 9), 2, 8));
  expect(pytanieOStopien(Z_HANTLAMI, naStopniu(Z_HANTLAMI, sesje, 2))).toBeNull();
});

test('po dwóch deskach poniżej 20 sekund karta proponuje łatwiejszą', () => {
  const z = {
    ...PUSTY_ZAPIS,
    sesje: [deska(5, [25, 20, 19], 2), deska(3, [20, 15, 10], 2)],
    stopnie: [{ treningId: 'core-20', cwiczenieId: 'deska', stopien: 2 }],
  };
  expect(pytanieOStopien(CORE_20, z)).toMatchObject({
    kierunek: 'nizej',
    nowe: { nazwa: 'Deska na kolanach', ile: 20 },
    granica: 20,
  });
});

test('po 3 tygodniach bez treningu cel wraca na dół zakresu, a stopień zostaje', () => {
  const z = zapis([sesja(1, [10, 10, 10], 2)], 2);
  const kiedy = (dzien: number) => naStopniach(CALE_CIALO_15, z, stycznia(dzien));
  const pompkiDnia = (dzien: number) => kiedy(dzien).cwiczenia.find((c) => c.id === POMPKI);
  expect(pompkiDnia(21)).toMatchObject({ stopien: 2, ile: 11 });
  expect(pompkiDnia(22)).toMatchObject({ stopien: 2, ile: 8 });
});

test('inny trening w ciągu 3 tygodni to nie przerwa', () => {
  const z = zapis([sesja(15, [9, 9, 9], 1, 'gora-push'), sesja(1, [10, 10, 10], 1)]);
  const dzis = naStopniach(CALE_CIALO_15, z, stycznia(30));
  expect(dzis.cwiczenia.find((c) => c.id === POMPKI)?.ile).toBe(11);
});

test('po przerwie pierwszy inny trening nie przywraca dawnego celu', () => {
  const z = zapis([sesja(29, [9, 9, 9], 1, 'gora-push'), sesja(1, [10, 10, 10], 1)]);
  const dzis = naStopniach(CALE_CIALO_15, z, stycznia(30));
  expect(dzis.cwiczenia.find((c) => c.id === POMPKI)?.ile).toBe(8);
});

test('wyniki sprzed przerwy nie pytają o stopień w żadną stronę', () => {
  const dwa = (serie: number[], stopien: number) =>
    zapis([sesja(3, serie, stopien), sesja(1, serie, stopien)], stopien);
  for (const z of [dwa(PELNE, 1), dwa(SLABE, 2)]) {
    expect(pytanieOStopien(CALE_CIALO_15, z, stycznia(23))).not.toBeNull();
    expect(pytanieOStopien(CALE_CIALO_15, z, stycznia(24))).toBeNull();
  }
});

test('stopień wyższy niż koniec ścieżki to ostatni stopień', () => {
  expect(pompki(zapis([], 9))).toMatchObject({ nazwa: 'Wolne pompki', stopien: 4 });
});

test('wygląd bierze się ze stopnia, a bez niego z ćwiczenia', () => {
  expect(wyglad({ id: 'pompki', stopien: 1 })).toBe('pompki-przy-blacie');
  expect(wyglad({ id: 'pompki', stopien: 2 })).toBe('pompki-na-kolanach');
  // Trening przerwany przed dodaniem ścieżki.
  expect(wyglad({ id: 'pompki' })).toBe('pompki');
  expect(wyglad({ id: 'wlasne-1' })).toBe('wlasne-1');
});

test('o niższych celach mówi się od 21. dnia bez treningu, do następnego zapisanego', () => {
  const dawna = sesja(1, [10, 10, 10], 1);
  const poPrzerwie = (sesje: Sesja[], dzien: number, t: Trening = CALE_CIALO_15) =>
    sciezki.poDlugiejPrzerwie(t, sesje, stycznia(dzien));
  expect(poPrzerwie([dawna], 21)).toBe(false);
  expect(poPrzerwie([dawna], 22)).toBe(true);
  expect(poPrzerwie([sesja(24, [8, 8, 8], 1, 'gora-push'), dawna], 25)).toBe(false);
  // Trening, którego jeszcze nie było, nie miał celów, które mogłyby spaść.
  expect(poPrzerwie([sesja(1, [10, 10, 10], 1, 'gora-push')], 25)).toBe(false);
  expect(poPrzerwie([], 25)).toBe(false);
  const wlasne = CALE_CIALO_15.cwiczenia.map((c, i) => ({ ...c, id: `wlasne-${i}` }));
  expect(poPrzerwie([dawna], 25, { ...CALE_CIALO_15, cwiczenia: wlasne })).toBe(false);
});

const WYCISKANIE: Trening = {
  ...CALE_CIALO_Z_HANTLAMI,
  cwiczenia: [
    {
      id: 'wyciskanie-nad-glowe',
      nazwa: 'Wyciskanie nad głowę',
      wskazowka: 'brzuch napięty, plecy proste',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 8,
      hantle: 2,
    },
  ],
};
const dzisiaj = (z: Zapis) => naStopniach(WYCISKANIE, z).cwiczenia[0]!;

// Stały przykład zapisu sprzed nowego stopnia: numery mają znaczyć to samo.
test('dawny zapis ze stopniem 2 w wyciskaniu to dalej 2 × 6 kg', () => {
  const dawny: Zapis = {
    ...PUSTY_ZAPIS,
    sesje: [
      {
        treningId: 'cale-cialo-z-hantlami',
        nazwa: 'Całe ciało z hantlami',
        poczatek: '2027-01-05T17:00:00.000Z',
        koniec: '2027-01-05T17:20:00.000Z',
        sekundy: 1200,
        trudnosc: null,
        notatka: '',
        cwiczenia: [
          {
            cwiczenieId: 'wyciskanie-nad-glowe',
            nazwa: 'Wyciskanie nad głowę',
            rodzaj: 'powtorzenia',
            hantle: 2,
            stopien: 2,
            plan: { serie: 3, ile: 8 },
            serie: [
              { ile: 9, kg: 6 },
              { ile: 9, kg: 6 },
              { ile: 9, kg: 6 },
            ],
          },
        ],
      },
    ],
    stopnie: [
      { treningId: 'cale-cialo-z-hantlami', cwiczenieId: 'wyciskanie-nad-glowe', stopien: 2 },
    ],
  };
  const c = dzisiaj(dawny);
  expect(c).toMatchObject({ stopien: 2, hantle: 2, ile: 10 });
  expect(obciazenie(c)).toEqual({ kg: 6 });
});

test('stopień oburącz ma jeden hantel, a następny znowu dwa', () => {
  const wJednym = (ile: number) =>
    [5, 3].map((d) => ({
      ...wynik(WYCISKANIE, d, zKg(6, ile, ile, ile), 4),
    }));
  const z = naStopniu(WYCISKANIE, wJednym(20), 4);
  expect(dzisiaj(z)).toMatchObject({ nazwa: 'Nad głowę oburącz', hantle: 1, stopien: 4 });
  expect(pytanieOStopien(WYCISKANIE, z)).toMatchObject({
    obecne: { hantle: 1, stopien: 4 },
    nowe: { nazwa: 'Wyciskanie nad głowę', hantle: 2, stopien: 2, ile: 8 },
    granica: 20,
  });
});

test('stopnie idą w kolejności 1, 4, 2, 3: w górę i w dół', () => {
  const dwa = (stopien: number, kg: number, ile: number, plan = 8) =>
    naStopniu(
      WYCISKANIE,
      [5, 3].map((d) => wynik(WYCISKANIE, d, zKg(kg, ile, ile, ile), stopien, plan)),
      stopien,
    );
  const nowy = (z: Zapis) => pytanieOStopien(WYCISKANIE, z)?.nowe.stopien;
  expect(nowy(dwa(1, 2, 20))).toBe(4);
  expect(nowy(dwa(2, 6, 12))).toBe(3);
  expect(nowy(dwa(2, 6, 7))).toBe(4);
  expect(nowy(dwa(4, 6, 11, 12))).toBe(1);
  expect(nowy(dwa(3, 6, 12))).toBeUndefined();
  expect([1, 4, 2, 3].map((n) => sciezki.miejsce(SCIEZKI['wyciskanie-nad-glowe']!, n))).toEqual([
    1, 2, 3, 4,
  ]);
});

test('za wysoki numer stopnia to ostatni w kolejności, nie ostatni dopisany', () => {
  expect(dzisiaj(naStopniu(WYCISKANIE, [], 9)).stopien).toBe(3);
});

const pierwszy = (z: Zapis, stopien: number, dzien = 8) =>
  sciezki.pierwszyRaz('cale-cialo-15', { id: POMPKI, stopien }, z.sesje, stycznia(dzien));

test.each<[string, Sesja[], number, number, boolean]>([
  ['bez żadnych sesji', [], 1, 8, true],
  ['po pełnym wyniku na stopniu', [sesja(5, [9, 9, 9], 1)], 1, 8, false],
  ['po przerwanym ćwiczeniu', [sesja(5, [9], 1)], 1, 8, true],
  ['po wyniku z innego stopnia', [sesja(5, [12, 12, 12], 1)], 2, 8, true],
  ['po wyniku z innego treningu', [sesja(5, [9, 9, 9], 1, 'gora-push')], 1, 8, true],
  ['sama przerwa 3 tygodni to nie nowy stopień', [sesja(1, [9, 9, 9], 2)], 2, 30, false],
  [
    'po przerwie i innym treningu też nie',
    [sesja(29, [9, 9, 9], 1, 'gora-push'), sesja(1, [9, 9, 9], 2)],
    2,
    30,
    false,
  ],
  [
    'stopień sprzed przerwy, po której był już łatwiejszy',
    [sesja(29, [9, 9, 9], 1), sesja(1, [9, 9, 9], 2)],
    2,
    30,
    true,
  ],
])('pierwszy raz na stopniu: %s', (_, sesje, stopien, dzien, jest) => {
  expect(pierwszy(zapis(sesje), stopien, dzien)).toBe(jest);
});

test('bez stopnia nie ma „pierwszego razu”', () => {
  expect(sciezki.pierwszyRaz('x', { id: 'wlasne-1' }, [], stycznia(8))).toBe(false);
});

test('każda wersja, która mówi o sekundach ruchu, ma wolniejsze tempo', () => {
  const wolne = Object.values(SCIEZKI)
    .flatMap((s) => s?.stopnie ?? [])
    .filter((s) => /\d s (w dół|na dole|na górze|zatrzymania)/.test(s.skrot));
  expect(wolne.length).toBeGreaterThan(0);
  expect(wolne.filter((s) => (s.tempo ?? 3) <= 3).map((s) => s.id)).toEqual([]);
});

test('tempo jest ze stopnia, a poza ścieżką i na zwykłej wersji go nie ma', () => {
  expect(tempo({ id: 'przysiad', stopien: 3 })).toBe(5);
  expect(tempo({ id: 'unoszenie-hantli-bokiem', stopien: 4 })).toBe(5);
  expect(tempo({ id: 'unoszenie-nog', stopien: 3 })).toBe(6);
  expect(tempo({ id: 'ptak-pies', stopien: 3 })).toBe(7);
  expect(tempo({ id: 'przysiad', stopien: 2 })).toBeUndefined();
  expect(tempo({ id: 'przysiad' })).toBeUndefined();
  expect(tempo({ id: 'wlasne' })).toBeUndefined();
});

test('tempo nie trafia do treningu, więc ani do zapisu', () => {
  const t = naStopniach(CALE_CIALO_15, {
    ...PUSTY_ZAPIS,
    stopnie: [{ treningId: 'cale-cialo-15', cwiczenieId: 'przysiad', stopien: 3 }],
  });
  expect(t.cwiczenia[0]).toMatchObject({ nazwa: 'Wolny przysiad', stopien: 3 });
  expect(t.cwiczenia[0]).not.toHaveProperty('tempo');
});
