import { expect, test } from 'vitest';
import {
  dopiszSesje,
  KLUCZ,
  usunSesje,
  wczytaj,
  zmienZapis,
  type Sesja,
  type WToku,
} from './zapis';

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
    sekundy: 0,
    trudnosc: 5,
    notatka: '',
    cwiczenia: [],
  };
}

test('pusta pamięć to pusta historia', () => {
  expect(wczytaj(new Pamiec())).toEqual({ wersja: 2, sesje: [], wToku: null, dzwiek: true });
});

test('zapis w wersji 1 dalej się wczytuje', () => {
  const pamiec = new Pamiec();
  pamiec.setItem(KLUCZ, ZAPIS_1);
  expect(wczytaj(pamiec)).toEqual({
    wersja: 2,
    sesje: [
      {
        treningId: 'cale-cialo-15',
        nazwa: 'Całe ciało 15',
        poczatek: '2026-12-27T17:02:00.000Z',
        koniec: '2026-12-27T17:16:00.000Z',
        sekundy: 840,
        trudnosc: null,
        notatka: '',
        cwiczenia: [
          {
            cwiczenieId: 'przysiad',
            nazwa: 'Przysiad',
            rodzaj: 'powtorzenia',
            hantle: 0,
            plan: { serie: 3, ile: 10 },
            serie: [
              { ile: 10, kg: null },
              { ile: 8, kg: null },
            ],
          },
        ],
      },
    ],
    wToku: null,
    dzwiek: true,
  });
  // Samo wczytanie niczego nie zmienia na telefonie.
  expect(pamiec.getItem(KLUCZ)).toBe(ZAPIS_1);
});

// Stały przykład zapisu w wersji 2. Nie zmieniaj go.
const ZAPIS_2 =
  '{"wersja":2,"sesje":[{"treningId":"nogi-i-posladki","nazwa":"Nogi i pośladki",' +
  '"poczatek":"2026-12-27T18:00:00.000Z","koniec":"2026-12-27T18:20:00.000Z","sekundy":1140,' +
  '"trudnosc":7,"notatka":"","cwiczenia":[{"cwiczenieId":"przysiad-z-hantlami",' +
  '"nazwa":"Przysiad z hantlami","rodzaj":"powtorzenia","hantle":2,"plan":{"serie":3,"ile":12},' +
  '"serie":[{"ile":12,"kg":6}]},{"cwiczenieId":"krzeselko","nazwa":"Krzesełko przy ścianie",' +
  '"rodzaj":"czas","hantle":0,"plan":{"serie":3,"ile":30},"serie":[{"ile":22,"kg":null}]}]}],' +
  '"wToku":null,"dzwiek":false}';

test('zapis w wersji 2 dalej się wczytuje', () => {
  const pamiec = new Pamiec();
  pamiec.setItem(KLUCZ, ZAPIS_2);
  expect(wczytaj(pamiec)).toEqual(JSON.parse(ZAPIS_2));
});

const W_TOKU: WToku = {
  trening: {
    id: 'probny',
    nazwa: 'Próbny',
    partia: '',
    sprzet: '',
    poziom: '',
    przerwa: 30,
    cwiczenia: [],
  },
  poczatek: '2026-12-27T10:00:00.000Z',
  zapisano: '2026-12-27T10:05:00.000Z',
  sekundy: 300,
  ciezary: [],
  wykonane: [],
};

test('trening w toku i wyłącznik dźwięku nie ruszają historii', () => {
  const pamiec = new Pamiec();
  pamiec.setItem(KLUCZ, ZAPIS_1);
  zmienZapis(pamiec, { wToku: W_TOKU });
  zmienZapis(pamiec, { dzwiek: false });
  expect(wczytaj(pamiec)).toMatchObject({ wToku: W_TOKU, dzwiek: false });
  expect(wczytaj(pamiec).sesje).toHaveLength(1);
});

test('dopisanie sesji usuwa trening w toku', () => {
  const pamiec = new Pamiec();
  zmienZapis(pamiec, { wToku: W_TOKU });
  dopiszSesje(pamiec, sesja('2026-12-27T10:00:00.000Z'));
  expect(wczytaj(pamiec).wToku).toBeNull();
});

test('dopisana sesja jest pierwsza po ponownym wczytaniu', () => {
  const pamiec = new Pamiec();
  dopiszSesje(pamiec, sesja('2026-12-26T10:00:00.000Z'));
  dopiszSesje(pamiec, sesja('2026-12-27T10:00:00.000Z'));
  expect(wczytaj(pamiec).sesje.map((s) => s.poczatek)).toEqual([
    '2026-12-27T10:00:00.000Z',
    '2026-12-26T10:00:00.000Z',
  ]);
});

test('usunięcie sesji zostawia pozostałe i trening w toku', () => {
  const pamiec = new Pamiec();
  dopiszSesje(pamiec, sesja('2026-12-25T10:00:00.000Z'));
  dopiszSesje(pamiec, sesja('2026-12-26T10:00:00.000Z'));
  dopiszSesje(pamiec, sesja('2026-12-27T10:00:00.000Z'));
  zmienZapis(pamiec, { wToku: W_TOKU });
  usunSesje(pamiec, '2026-12-26T10:00:00.000Z');
  expect(wczytaj(pamiec).sesje.map((s) => s.poczatek)).toEqual([
    '2026-12-27T10:00:00.000Z',
    '2026-12-25T10:00:00.000Z',
  ]);
  expect(wczytaj(pamiec).wToku).toEqual(W_TOKU);
});

test.each([
  ['uszkodzony tekst', '{"wersja":1,'],
  ['nowsza wersja zapisu', '{"wersja":3,"sesje":[]}'],
  ['brak listy sesji', '{"wersja":1}'],
  ['nie obiekt', 'null'],
])('%s: błąd zamiast pustej historii, a dopisanie niczego nie nadpisuje', (_, tekst) => {
  const pamiec = new Pamiec();
  pamiec.setItem(KLUCZ, tekst);
  expect(() => wczytaj(pamiec)).toThrow();
  expect(() => dopiszSesje(pamiec, sesja('2026-12-27T10:00:00.000Z'))).toThrow();
  expect(pamiec.getItem(KLUCZ)).toBe(tekst);
});
