import { expect, test } from 'vitest';
import {
  minelaPrzerwa,
  pominPrzerwe,
  przelaczPauze,
  zostaloPrzerwy,
  rozpocznij,
  sesjaZPrzebiegu,
  zakoncz,
  zakonczSerie,
  zmienPowtorzenia,
  type Przebieg,
} from './przebieg';
import type { Trening } from './treningi';

const PROBNY: Trening = {
  id: 'probny',
  nazwa: 'Próbny',
  partia: 'całe ciało',
  sprzet: 'bez sprzętu',
  poziom: 'łatwy',
  przerwa: 30,
  cwiczenia: [
    {
      id: 'przysiad',
      nazwa: 'Przysiad',
      wskazowka: '',
      rodzaj: 'powtorzenia',
      serie: 2,
      powtorzenia: 10,
    },
    { id: 'most', nazwa: 'Most', wskazowka: '', rodzaj: 'powtorzenia', serie: 1, powtorzenia: 12 },
  ],
};

const START = Date.UTC(2026, 11, 27, 17, 0, 0);
const poSekundach = (s: number) => START + s * 1000;

test('trening zaczyna się od pierwszej serii z liczbą powtórzeń z planu', () => {
  const p = rozpocznij(PROBNY, START);
  expect(p).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 0, powtorzenia: 10 });
});

test('−/+ zmienia powtórzenia, ale nie poniżej 1 i nie powyżej 99', () => {
  let p = rozpocznij(PROBNY, START);
  p = zmienPowtorzenia(p, -2);
  expect(p.powtorzenia).toBe(8);
  expect(zmienPowtorzenia(p, -50).powtorzenia).toBe(1);
  expect(zmienPowtorzenia(p, 500).powtorzenia).toBe(99);
});

test('koniec serii zapisuje powtórzenia i włącza 30 s przerwy przed następną serią', () => {
  let p = zmienPowtorzenia(rozpocznij(PROBNY, START), -2);
  p = zakonczSerie(p, poSekundach(20));
  expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 0, seria: 1, powtorzenia: 10 });
  expect(p.koniecPrzerwy).toBe(poSekundach(50));
  expect(p.wykonane).toEqual([[8], []]);
});

test('przerwa kończy się sama dopiero po czasie, także gdy ekran był długo w tle', () => {
  const p = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  expect(minelaPrzerwa(p, poSekundach(49)).faza).toBe('przerwa');
  expect(minelaPrzerwa(p, poSekundach(50)).faza).toBe('seria');
  expect(minelaPrzerwa(p, poSekundach(900))).toMatchObject({ faza: 'seria', seria: 1 });
});

test('po ostatniej serii ćwiczenia przychodzi następne ćwiczenie z własną liczbą powtórzeń', () => {
  let p = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  p = pominPrzerwe(p, poSekundach(30));
  p = zakonczSerie(p, poSekundach(50));
  expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 1, seria: 0, powtorzenia: 12 });
});

test('podwójne stuknięcie nie pomija przerwy ani nie zalicza następnej serii', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  expect(pominPrzerwe(przerwa, poSekundach(20.3)).faza).toBe('przerwa');
  const seria = pominPrzerwe(przerwa, poSekundach(25));
  expect(seria.faza).toBe('seria');
  expect(zakonczSerie(seria, poSekundach(25.3)).wykonane).toEqual([[10], []]);
});

test('zatrzymana przerwa stoi, a po wznowieniu liczy dalej od tego samego miejsca', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  const pauza = przelaczPauze(przerwa, poSekundach(30));
  expect(zostaloPrzerwy(pauza, poSekundach(500))).toBe(20_000);
  expect(minelaPrzerwa(pauza, poSekundach(500)).faza).toBe('przerwa');
  const wznowiona = przelaczPauze(pauza, poSekundach(500));
  expect(zostaloPrzerwy(wznowiona, poSekundach(505))).toBe(15_000);
  expect(minelaPrzerwa(wznowiona, poSekundach(519)).faza).toBe('przerwa');
  expect(minelaPrzerwa(wznowiona, poSekundach(520)).faza).toBe('seria');
});

test('zatrzymaną przerwę można pominąć, a następna przerwa rusza od pełnych 30 s', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  const seria = pominPrzerwe(przelaczPauze(przerwa, poSekundach(30)), poSekundach(40));
  expect(seria.faza).toBe('seria');
  const nastepna = zakonczSerie(seria, poSekundach(60));
  expect(zostaloPrzerwy(nastepna, poSekundach(65))).toBe(25_000);
});

test('podwójne stuknięcie „Zrobione” nie zatrzymuje przerwy, a w serii pauza nic nie robi', () => {
  const seria = rozpocznij(PROBNY, START);
  expect(przelaczPauze(seria, poSekundach(10))).toBe(seria);
  const przerwa = zakonczSerie(seria, poSekundach(20));
  expect(przelaczPauze(przerwa, poSekundach(20.3))).toBe(przerwa);
});

test('stuknięcie pauzy w chwili, gdy przerwa już minęła, zaczyna serię', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  expect(przelaczPauze(przerwa, poSekundach(50.1)).faza).toBe('seria');
});

test('cofnięcie zegara w telefonie nie blokuje przycisku', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  expect(pominPrzerwe(przerwa, poSekundach(-3600)).faza).toBe('seria');
  expect(zakonczSerie(rozpocznij(PROBNY, START), poSekundach(-3600)).faza).toBe('przerwa');
});

test('cofnięcie zegara nie daje sesji z końcem przed początkiem', () => {
  const p = zakoncz(rozpocznij(PROBNY, START), poSekundach(-3600));
  expect(sesjaZPrzebiegu(p, null, '').koniec).toBe('2026-12-27T17:00:00.000Z');
});

function calyPrzebieg(): Przebieg {
  let p = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  p = zakonczSerie(pominPrzerwe(p, poSekundach(30)), poSekundach(50));
  return zakonczSerie(pominPrzerwe(p, poSekundach(60)), poSekundach(90));
}

test('ostatnia seria kończy trening od razu, bez przerwy', () => {
  expect(calyPrzebieg()).toMatchObject({ faza: 'koniec', koniec: poSekundach(90) });
});

test('sesja zawiera pełną treść treningu, trudność i notatkę', () => {
  expect(sesjaZPrzebiegu(calyPrzebieg(), 6, '  dobrze poszło ')).toEqual({
    treningId: 'probny',
    nazwa: 'Próbny',
    poczatek: '2026-12-27T17:00:00.000Z',
    koniec: '2026-12-27T17:01:30.000Z',
    trudnosc: 6,
    notatka: 'dobrze poszło',
    cwiczenia: [
      {
        cwiczenieId: 'przysiad',
        nazwa: 'Przysiad',
        rodzaj: 'powtorzenia',
        plan: { serie: 2, powtorzenia: 10 },
        serie: [{ powtorzenia: 10 }, { powtorzenia: 10 }],
      },
      {
        cwiczenieId: 'most',
        nazwa: 'Most',
        rodzaj: 'powtorzenia',
        plan: { serie: 1, powtorzenia: 12 },
        serie: [{ powtorzenia: 12 }],
      },
    ],
  });
});

test('trening zakończony wcześniej zapisuje tylko zrobione serie', () => {
  let p = zakonczSerie(rozpocznij(PROBNY, START), poSekundach(20));
  p = zakoncz(p, poSekundach(35));
  const sesja = sesjaZPrzebiegu(p, null, '');
  expect(sesja.koniec).toBe('2026-12-27T17:00:35.000Z');
  expect(sesja.trudnosc).toBeNull();
  expect(sesja.cwiczenia.map((c) => c.serie.length)).toEqual([1, 0]);
});
