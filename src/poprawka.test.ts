import { expect, test } from 'vitest';
import { ciezaryDoWyboru, zmienIle } from './poprawka';
import { doZapisu, poprawWykonane, rozpocznij, sesjaZPrzebiegu, zakoncz } from './przebieg';
import { naStopniach, pytanieOStopien } from './sciezki';
import { CALE_CIALO_15 } from './treningi';
import { KLUCZ, poprawWynik, PUSTY_ZAPIS, wczytaj, type Seria, type Sesja } from './zapis';

const POMPKI = 'pompki-na-kolanach';
const serie = (...ile: number[]): Seria[] => ile.map((n) => ({ ile: n, kg: null }));

const sesja = (dzien: string, wynik: Seria[]): Sesja => ({
  treningId: 'cale-cialo-15',
  nazwa: 'Całe ciało 15',
  poczatek: `2027-01-${dzien}T17:00:00.000Z`,
  koniec: `2027-01-${dzien}T17:20:00.000Z`,
  sekundy: 1200,
  trudnosc: 6,
  notatka: 'dobrze',
  cwiczenia: [
    {
      cwiczenieId: 'przysiad',
      nazwa: 'Przysiad na krzesło',
      rodzaj: 'powtorzenia',
      hantle: 0,
      stopien: 1,
      plan: { serie: 3, ile: 12 },
      serie: serie(12, 12, 12),
    },
    {
      cwiczenieId: POMPKI,
      nazwa: 'Pompki przy blacie',
      rodzaj: 'powtorzenia',
      hantle: 0,
      stopien: 1,
      plan: { serie: 3, ile: 8 },
      serie: wynik,
    },
  ],
});

function pamiecZ(sesje: Sesja[]) {
  let tekst = JSON.stringify({ ...PUSTY_ZAPIS, sesje });
  return {
    getItem: (klucz: string) => (klucz === KLUCZ ? tekst : null),
    setItem: (_: string, wartosc: string) => {
      tekst = wartosc;
    },
  };
}

test('powtórzenia zmieniają się co 1, od 1 do 99', () => {
  expect(zmienIle(12, 1, 'powtorzenia')).toBe(13);
  expect(zmienIle(1, -1, 'powtorzenia')).toBe(1);
  expect(zmienIle(99, 1, 'powtorzenia')).toBe(99);
});

test('sekundy zmieniają się co 5, a „mniej” nigdy nie dodaje', () => {
  expect(zmienIle(23, 1, 'czas')).toBe(28);
  expect(zmienIle(23, -1, 'czas')).toBe(18);
  expect(zmienIle(3, -1, 'czas')).toBe(1);
  expect(zmienIle(300, 1, 'czas')).toBe(300);
});

test('do wyboru są ciężary, które da się złożyć, oraz dawny ciężar z tej sesji', () => {
  expect(ciezaryDoWyboru(0, serie(12))).toEqual([]);
  expect(ciezaryDoWyboru(1, [{ ile: 12, kg: 6 }])).toEqual([2, 6, 10]);
  expect(
    ciezaryDoWyboru(2, [
      { ile: 12, kg: 5 },
      { ile: 12, kg: 5 },
    ]),
  ).toEqual([2, 5, 6]);
});

test('poprawka zmienia tylko jedno ćwiczenie w jednej sesji', () => {
  const [nowsza, starsza] = [sesja('07', serie(9, 9, 9)), sesja('05', serie(8, 8, 8))];
  const pamiec = pamiecZ([nowsza, starsza]);
  poprawWynik(pamiec, nowsza.poczatek, POMPKI, serie(9, 12, 9));
  expect(wczytaj(pamiec).sesje).toEqual([sesja('07', serie(9, 12, 9)), starsza]);
});

test('poprawka sesji, której już nie ma, zgłasza błąd', () => {
  const pamiec = pamiecZ([sesja('05', serie(8, 8, 8))]);
  expect(() => poprawWynik(pamiec, 'inna', POMPKI, serie(9))).toThrow('tej sesji już nie ma');
});

test('poprawiony wynik zmienia następny cel i kartę stopnia', () => {
  const teraz = Date.parse('2027-01-08T17:00:00Z');
  const pamiec = pamiecZ([sesja('07', serie(12, 2, 12)), sesja('05', serie(12, 12, 12))]);
  const cel = () =>
    naStopniach(CALE_CIALO_15, wczytaj(pamiec), teraz).cwiczenia.find((c) => c.id === POMPKI)?.ile;
  expect(cel()).toBe(8);
  expect(pytanieOStopien(CALE_CIALO_15, wczytaj(pamiec), teraz)).toBeNull();

  poprawWynik(pamiec, '2027-01-07T17:00:00.000Z', POMPKI, serie(12, 11, 12));
  expect(cel()).toBe(12);

  poprawWynik(pamiec, '2027-01-07T17:00:00.000Z', POMPKI, serie(12, 12, 12));
  expect(pytanieOStopien(CALE_CIALO_15, wczytaj(pamiec), teraz)).toMatchObject({
    kierunek: 'wyzej',
    obecne: { id: POMPKI },
  });
});

test('poprawka na Podsumowaniu trafia do sesji i do zapisu treningu w toku', () => {
  const start = Date.parse('2027-01-08T17:00:00Z');
  const p = zakoncz(
    {
      ...rozpocznij(CALE_CIALO_15, [], start),
      wykonane: CALE_CIALO_15.cwiczenia.map(() => serie(10, 10)),
    },
    start + 60_000,
  );
  const poprawiony = poprawWykonane(p, POMPKI, serie(10, 7));
  const wyniki = sesjaZPrzebiegu(poprawiony, null, '').cwiczenia;
  expect(wyniki.find((c) => c.cwiczenieId === POMPKI)?.serie).toEqual(serie(10, 7));
  expect(wyniki.filter((c) => c.serie[1]?.ile === 10)).toHaveLength(wyniki.length - 1);
  expect(doZapisu(poprawiony, start).wykonane).toContainEqual(serie(10, 7));
});
