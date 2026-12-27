import { expect, test } from 'vitest';
import { dopiszSesje, KLUCZ, wczytajSesje, type Sesja } from './zapis';

class Pamiec {
  dane = new Map<string, string>();
  getItem(klucz: string) {
    return this.dane.get(klucz) ?? null;
  }
  setItem(klucz: string, wartosc: string) {
    this.dane.set(klucz, wartosc);
  }
}

// Stały przykład zapisu w wersji 1. Nie zmieniaj go: pilnuje, że stare dane dalej się wczytują.
const ZAPIS_1 =
  '{"wersja":1,"sesje":[{"treningId":"cale-cialo-15","nazwa":"Całe ciało 15",' +
  '"poczatek":"2026-12-27T17:02:00.000Z","koniec":"2026-12-27T17:16:00.000Z","trudnosc":null,"notatka":"",' +
  '"cwiczenia":[{"cwiczenieId":"przysiad","nazwa":"Przysiad","rodzaj":"powtorzenia",' +
  '"plan":{"serie":3,"powtorzenia":10},"serie":[{"powtorzenia":10},{"powtorzenia":8}]}]}]}';

function sesja(poczatek: string): Sesja {
  return {
    treningId: 'probny',
    nazwa: 'Próbny',
    poczatek,
    koniec: poczatek,
    trudnosc: 5,
    notatka: '',
    cwiczenia: [],
  };
}

test('pusta pamięć to pusta historia', () => {
  expect(wczytajSesje(new Pamiec())).toEqual([]);
});

test('zapis w wersji 1 dalej się wczytuje', () => {
  const pamiec = new Pamiec();
  pamiec.setItem(KLUCZ, ZAPIS_1);
  const sesje = wczytajSesje(pamiec);
  expect(sesje).toHaveLength(1);
  expect(sesje[0]?.nazwa).toBe('Całe ciało 15');
  expect(sesje[0]?.cwiczenia[0]?.serie).toEqual([{ powtorzenia: 10 }, { powtorzenia: 8 }]);
});

test('dopisana sesja jest pierwsza po ponownym wczytaniu', () => {
  const pamiec = new Pamiec();
  dopiszSesje(pamiec, sesja('2026-12-26T10:00:00.000Z'));
  dopiszSesje(pamiec, sesja('2026-12-27T10:00:00.000Z'));
  expect(wczytajSesje(pamiec).map((s) => s.poczatek)).toEqual([
    '2026-12-27T10:00:00.000Z',
    '2026-12-26T10:00:00.000Z',
  ]);
});

test.each([
  ['uszkodzony tekst', '{"wersja":1,'],
  ['nowsza wersja zapisu', '{"wersja":2,"sesje":[]}'],
  ['brak listy sesji', '{"wersja":1}'],
  ['nie obiekt', 'null'],
])('%s: błąd zamiast pustej historii, a dopisanie niczego nie nadpisuje', (_, tekst) => {
  const pamiec = new Pamiec();
  pamiec.setItem(KLUCZ, tekst);
  expect(() => wczytajSesje(pamiec)).toThrow();
  expect(() => dopiszSesje(pamiec, sesja('2026-12-27T10:00:00.000Z'))).toThrow();
  expect(pamiec.getItem(KLUCZ)).toBe(tekst);
});
