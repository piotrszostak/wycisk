import { expect, test } from 'vitest';
import {
  cwiczeniaZTreningow,
  FILTRY_CWICZEN,
  FILTRY_TRENINGOW,
  proponowany,
  przefiltruj,
} from './biblioteka';
import { CALE_CIALO_15, CORE_20, GORA_PUSH, NOGI_I_POSLADKI, TRENINGI } from './treningi';

const treningi = (wybrane: Record<string, string>) =>
  przefiltruj(TRENINGI, FILTRY_TRENINGOW, wybrane).map((t) => t.nazwa);
const cwiczenia = (wybrane: Record<string, string>) =>
  przefiltruj(cwiczeniaZTreningow(TRENINGI), FILTRY_CWICZEN, wybrane).map((c) => c.nazwa);

test('bez filtrów widać wszystkie treningi', () => {
  expect(treningi({})).toHaveLength(8);
});

test('filtry treningów zawężają się nawzajem', () => {
  expect(treningi({ Partia: 'Nogi' })).toEqual(['Nogi i pośladki', 'Przysiady i wykroki']);
  expect(treningi({ Partia: 'Nogi', Sprzęt: 'Hantle' })).toEqual(['Nogi i pośladki']);
  expect(treningi({ Partia: 'Góra' })).toEqual(['Góra – push', 'Plecy z gumą']);
  expect(treningi({ Poziom: 'Łatwy' })).toEqual(['Całe ciało 15', 'Plecy z gumą']);
  expect(treningi({ Partia: 'Core', Sprzęt: 'Guma' })).toEqual([]);
});

test('filtr czasu: 20 minut to jeszcze „≤ 20 min”, a 40 to jeszcze „20–40”', () => {
  // 1 seria na czas bez przerw: tyle sekund, ile trwa trening.
  const trwa = (minuty: number) => ({
    ...CALE_CIALO_15,
    nazwa: `${minuty}`,
    cwiczenia: [
      { ...CALE_CIALO_15.cwiczenia[0]!, rodzaj: 'czas' as const, serie: 1, ile: minuty * 60 },
    ],
  });
  const lista = [20, 21, 40, 41].map(trwa);
  const wynik = (czas: string) =>
    przefiltruj(lista, FILTRY_TRENINGOW, { Czas: czas }).map((t) => t.nazwa);
  expect(wynik('≤ 20 min')).toEqual(['20']);
  expect(wynik('20–40')).toEqual(['21', '40']);
  expect(wynik('40+')).toEqual(['41']);
});

test('ćwiczenie z dwóch treningów jest na liście raz i zna oba', () => {
  const lista = cwiczeniaZTreningow(TRENINGI);
  expect(lista).toHaveLength(31);
  expect(lista.filter((c) => c.id === 'przysiad')).toHaveLength(1);
  expect(lista.find((c) => c.id === 'przysiad')?.treningi.map((t) => t.nazwa)).toEqual([
    'Całe ciało 15',
    'Przysiady i wykroki',
  ]);
});

test('każdy trening i każde ćwiczenie ma partię', () => {
  const partie = (filtry: typeof FILTRY_TRENINGOW | typeof FILTRY_CWICZEN) =>
    filtry.find((f) => f.nazwa === 'Partia')!.opcje.map((o) => o.nazwa);
  expect(partie(FILTRY_TRENINGOW).flatMap((p) => treningi({ Partia: p }))).toHaveLength(8);
  expect(partie(FILTRY_CWICZEN).flatMap((p) => cwiczenia({ Partia: p }))).toHaveLength(31);
});

test('filtr sprzętu: jeden hantel to też „Hantle”', () => {
  expect(cwiczenia({ Partia: 'Góra', Sprzęt: 'Hantle' })).toEqual([
    'Wyciskanie na podłodze',
    'Wyciskanie nad głowę',
    'Unoszenie hantli bokiem',
    'Wyprost ramion w górę',
  ]);
  expect(cwiczenia({ Partia: 'Nogi', Sprzęt: 'Guma' })).toEqual(['Martwy ciąg z gumą']);
});

test('propozycja: najpierw nierobiony, potem najdawniej robiony', () => {
  const lista = [CALE_CIALO_15, NOGI_I_POSLADKI, GORA_PUSH];
  // Sesje są od najnowszej.
  const po = (...id: string[]) =>
    proponowany(
      lista,
      id.map((treningId) => ({ treningId })),
    ).nazwa;
  expect(po()).toBe('Całe ciało 15');
  expect(po('cale-cialo-15')).toBe('Nogi i pośladki');
  expect(po('gora-push', 'cale-cialo-15', 'nogi-i-posladki')).toBe('Nogi i pośladki');
  expect(po('nogi-i-posladki', 'gora-push', 'cale-cialo-15', 'nogi-i-posladki')).toBe(
    'Całe ciało 15',
  );
  expect(po(CORE_20.id)).toBe('Całe ciało 15');
});

test('martwy ciąg z gumą zostaje w ćwiczeniach, choć żaden trening go nie ma', () => {
  const c = cwiczeniaZTreningow(TRENINGI).find(({ id }) => id === 'martwy-ciag-z-guma');
  expect(c).toMatchObject({ nazwa: 'Martwy ciąg z gumą', partia: 'Nogi', treningi: [] });
});
