import { expect, test } from 'vitest';
import { naStopniach, odpowiedz, pytanieOStopien, SCIEZKI, wyglad } from './sciezki';
import {
  CALE_CIALO_15,
  CORE_20,
  GORA_PUSH,
  PLECY_Z_GUMA,
  TRENINGI,
  type Trening,
} from './treningi';
import { PUSTY_ZAPIS, type Sesja, type Zapis } from './zapis';

const POMPKI = 'pompki-na-kolanach';

/** Trening z samymi pompkami; dzień stycznia 2027 odróżnia sesje. */
function sesja(dzien: number, serie: number[], stopien?: number, treningId = 'cale-cialo-15') {
  const poczatek = new Date(Date.UTC(2027, 0, dzien, 17)).toISOString();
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
  const zGuma = { ...PLECY_Z_GUMA, cwiczenia: PLECY_Z_GUMA.cwiczenia.filter((c) => c.guma) };
  expect(zGuma.cwiczenia).toHaveLength(4);
  expect(naStopniach(zGuma, PUSTY_ZAPIS)).toEqual(zGuma);
});

test('każde ćwiczenie bez sprzętu zaczyna ścieżkę, a pierwszy stopień nie jest dzisiejszą wersją', () => {
  const bezSprzetu = TRENINGI.flatMap((t) => t.cwiczenia).filter((c) => !c.hantle && !c.guma);
  expect(new Set(bezSprzetu.map((c) => c.id)).size).toBe(17);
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

test('nazwy stopni mieszczą się w Trybie treningu, a id się nie powtarzają', () => {
  const stopnie = [...new Set(Object.values(SCIEZKI))].flatMap((s) => s?.stopnie ?? []);
  for (const s of stopnie) expect(s.nazwa.length, s.nazwa).toBeLessThanOrEqual(23);
  expect(new Set(stopnie.map((s) => s.id)).size).toBe(stopnie.length);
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
    gora: 45,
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
    gora: 12,
  });
});

test('„Tak” podnosi stopień tylko w tym treningu', () => {
  const z = zapis([sesja(5, PELNE, 1), sesja(3, PELNE, 1)]);
  const po = { ...z, ...odpowiedz(z, 'cale-cialo-15', POMPKI, true) };
  expect(pompki(po)).toMatchObject({ nazwa: 'Pompki na kolanach', ile: 8, stopien: 2 });
  expect(pytanieOStopien(CALE_CIALO_15, po)).toBeNull();
  expect(naStopniach(GORA_PUSH, po).cwiczenia[0]?.stopien).toBe(1);
});

test('„Jeszcze nie” wraca dopiero po następnym treningu na górze zakresu', () => {
  const sesje = [sesja(5, PELNE, 1), sesja(3, PELNE, 1)];
  const z = zapis(sesje);
  const po = { ...z, ...odpowiedz(z, 'cale-cialo-15', POMPKI, false) };
  expect(pompki(po)).toMatchObject({ stopien: 1, ile: 12 });
  const pyta = (nowe: Sesja[]) =>
    pytanieOStopien(CALE_CIALO_15, { ...po, sesje: [...nowe, ...sesje] }) !== null;
  expect(pyta([])).toBe(false);
  expect(pyta([sesja(7, [12, 12, 11], 1)])).toBe(false);
  expect(pyta([sesja(7, PELNE, 1)])).toBe(true);
});

test('odpowiedź po „Jeszcze nie” nie zostawia dwóch wpisów', () => {
  const z = zapis([sesja(5, PELNE, 1), sesja(3, PELNE, 1)]);
  const nie = { ...z, ...odpowiedz(z, 'cale-cialo-15', POMPKI, false) };
  expect(odpowiedz(nie, 'cale-cialo-15', POMPKI, true).stopnie).toEqual([
    { treningId: 'cale-cialo-15', cwiczenieId: POMPKI, stopien: 2 },
  ]);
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
