import { describe, expect, test } from 'vitest';
import {
  ciezaryDla,
  coZostalo,
  czekaNaZapis,
  doZapisu,
  moznaPominac,
  ostatnioWSerii,
  polowaMiedzy,
  poSerii,
  stanCwiczen,
  przejdzDo,
  wznow,
  zmienCiezar,
  zmienGume,
  uplynelo,
  pomin,
  pominCwiczenie,
  przelaczPauze,
  rusz,
  zatrzymaj,
  zostalo,
  rozpocznij,
  sesjaZPrzebiegu,
  trwanie,
  zakoncz,
  zakonczSerie,
  zrobWszystkie,
  zmienPowtorzenia,
  type Przebieg,
} from './przebieg';
import type { Cwiczenie, Trening } from './treningi';
import type { Sesja } from './zapis';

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
      ile: 10,
      hantle: 2,
    },
    {
      id: 'most',
      nazwa: 'Most',
      wskazowka: '',
      rodzaj: 'powtorzenia',
      serie: 1,
      ile: 12,
      hantle: 0,
    },
  ],
};

const START = Date.UTC(2026, 11, 27, 17, 0, 0);
const poSekundach = (s: number) => START + s * 1000;

test('trening zaczyna się od pierwszej serii z liczbą powtórzeń z planu', () => {
  const p = rozpocznij(PROBNY, [], START);
  expect(p).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 0, ile: 10 });
});

test('−/+ zmienia powtórzenia, ale nie poniżej 1 i nie powyżej 99', () => {
  let p = rozpocznij(PROBNY, [], START);
  p = zmienPowtorzenia(p, -2);
  expect(p.ile).toBe(8);
  expect(zmienPowtorzenia(p, -50).ile).toBe(1);
  expect(zmienPowtorzenia(p, 500).ile).toBe(99);
});

test('koniec serii zapisuje powtórzenia i włącza 30 s przerwy przed następną serią', () => {
  let p = zmienPowtorzenia(rozpocznij(PROBNY, [], START), -2);
  p = zakonczSerie(p, poSekundach(20));
  expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 0, seria: 1, ile: 10 });
  expect(p.doKiedy).toBe(poSekundach(50));
  expect(p.wykonane).toEqual([[{ ile: 8, kg: 2 }], []]);
});

test('przerwa kończy się sama dopiero po czasie, także gdy ekran był długo w tle', () => {
  const p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  expect(uplynelo(p, poSekundach(49)).faza).toBe('przerwa');
  expect(uplynelo(p, poSekundach(50)).faza).toBe('seria');
  expect(uplynelo(p, poSekundach(900))).toMatchObject({ faza: 'seria', seria: 1 });
});

test('po ostatniej serii ćwiczenia przychodzi następne ćwiczenie z własną liczbą powtórzeń', () => {
  let p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  p = pomin(p, poSekundach(30));
  p = zakonczSerie(p, poSekundach(50));
  expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 1, seria: 0, ile: 12 });
});

test('podwójne stuknięcie nie pomija przerwy ani nie zalicza następnej serii', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  expect(pomin(przerwa, poSekundach(20.3)).faza).toBe('przerwa');
  const seria = pomin(przerwa, poSekundach(25));
  expect(seria.faza).toBe('seria');
  expect(zakonczSerie(seria, poSekundach(25.3)).wykonane).toEqual([[{ ile: 10, kg: 2 }], []]);
});

test('zatrzymana przerwa stoi, a po wznowieniu liczy dalej od tego samego miejsca', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const pauza = przelaczPauze(przerwa, poSekundach(30));
  expect(zostalo(pauza, poSekundach(500))).toBe(20_000);
  expect(uplynelo(pauza, poSekundach(500)).faza).toBe('przerwa');
  const wznowiona = przelaczPauze(pauza, poSekundach(500));
  expect(zostalo(wznowiona, poSekundach(505))).toBe(15_000);
  expect(uplynelo(wznowiona, poSekundach(519)).faza).toBe('przerwa');
  expect(uplynelo(wznowiona, poSekundach(520)).faza).toBe('seria');
});

test('zegar zatrzymany przez objaśnienia oddaje resztę czasu, także tuż po zmianie fazy', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const stoi = zatrzymaj(przerwa, poSekundach(20.1));
  expect(stoi).toMatchObject({ faza: 'przerwa', doKiedy: null, pauza: 29_900 });
  expect(rusz(stoi, poSekundach(500))).toMatchObject({
    faza: 'przerwa',
    doKiedy: poSekundach(529.9),
    pauza: null,
  });
});

test('zatrzymanie po czasie zostawia 0, a dalej prowadzi dopiero zegar po ruszeniu', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const stoi = zatrzymaj(przerwa, poSekundach(50.1));
  expect(stoi).toMatchObject({ faza: 'przerwa', pauza: 0 });
  expect(uplynelo(stoi, poSekundach(90))).toBe(stoi);
  const ruszyl = rusz(stoi, poSekundach(100));
  expect(ruszyl).toMatchObject({ faza: 'przerwa', doKiedy: poSekundach(100), pauza: null });
  expect(uplynelo(ruszyl, poSekundach(100)).faza).toBe('seria');
});

test('zatrzymanie stojącego i ruszenie idącego zegara nic nie zmienia', () => {
  const idzie = rozpocznij(PROBNY, [], START);
  expect(rusz(idzie, poSekundach(5))).toBe(idzie);
  const stoi = zatrzymaj(idzie, poSekundach(5));
  expect(zatrzymaj(stoi, poSekundach(9))).toBe(stoi);
});

test('zatrzymaną przerwę można pominąć, a następna przerwa rusza od pełnych 30 s', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const seria = pomin(przelaczPauze(przerwa, poSekundach(30)), poSekundach(40));
  expect(seria.faza).toBe('seria');
  const nastepna = zakonczSerie(seria, poSekundach(60));
  expect(zostalo(nastepna, poSekundach(65))).toBe(25_000);
});

test('seria na powtórzenia odlicza szacowany czas, a po nim czeka na „Zrobione”', () => {
  const p = rozpocznij(PROBNY, [], START);
  expect(zostalo(p, START)).toBe(30_000);
  expect(uplynelo(p, poSekundach(30))).toBe(p);
  expect(uplynelo(p, poSekundach(900))).toBe(p);
  expect(p.wykonane).toEqual([[], []]);
  expect(zostalo(p, poSekundach(900))).toBe(0);
});

test('„Zrobione” zapisuje powtórzenia przed zerem, po zerze i w pauzie', () => {
  const p = rozpocznij(PROBNY, [], START);
  expect(zakonczSerie(p, poSekundach(12)).wykonane[0]).toEqual([{ ile: 10, kg: 2 }]);
  expect(zakonczSerie(p, poSekundach(900)).wykonane[0]).toEqual([{ ile: 10, kg: 2 }]);
  const mniej = zmienPowtorzenia(p, -3);
  expect(zakonczSerie(mniej, poSekundach(12)).wykonane[0]).toEqual([{ ile: 7, kg: 2 }]);
  expect(zakonczSerie(mniej, poSekundach(900)).wykonane[0]).toEqual([{ ile: 7, kg: 2 }]);
  const pauza = zmienPowtorzenia(przelaczPauze(p, poSekundach(10)), 2);
  expect(zakonczSerie(pauza, poSekundach(500))).toMatchObject({
    faza: 'przerwa',
    pauza: null,
    wykonane: [[{ ile: 12, kg: 2 }], []],
  });
});

test('zegar serii na powtórzenia stoi w pauzie, a po wznowieniu liczy dalej', () => {
  const pauza = przelaczPauze(rozpocznij(PROBNY, [], START), poSekundach(10));
  expect(zostalo(pauza, poSekundach(500))).toBe(20_000);
  expect(uplynelo(pauza, poSekundach(500))).toBe(pauza);
  const dalej = przelaczPauze(pauza, poSekundach(500));
  expect(zostalo(dalej, poSekundach(505))).toBe(15_000);
});

test('stuknięcie w zegar serii na powtórzenia po zerze nic nie zmienia', () => {
  const p = rozpocznij(PROBNY, [], START);
  expect(przelaczPauze(p, poSekundach(30))).toBe(p);
  expect(przelaczPauze(p, poSekundach(900))).toBe(p);
});

test('−/+ nie zmienia czasu serii na powtórzenia', () => {
  const p = rozpocznij(PROBNY, [], START);
  expect(zostalo(zmienPowtorzenia(p, 5), poSekundach(10))).toBe(20_000);
  expect(zostalo(zmienPowtorzenia(p, -5), poSekundach(10))).toBe(20_000);
});

test('po przerwie zegar serii na powtórzenia rusza od pełnego czasu', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const seria = uplynelo(przerwa, poSekundach(50));
  expect(seria).toMatchObject({ faza: 'seria', seria: 1 });
  expect(zostalo(seria, poSekundach(50))).toBe(30_000);
});

test('wolna wersja ćwiczenia ma dłuższą serię', () => {
  const przysiad = { ...PROBNY.cwiczenia[0]!, ile: 12, stopien: 3 };
  const p = rozpocznij({ ...PROBNY, cwiczenia: [przysiad] }, [], START);
  expect(zostalo(p, START)).toBe(60_000);
});

test('powrót do przerwanego treningu zaczyna zegar serii na powtórzenia od nowa', () => {
  const p = rozpocznij(PROBNY, [], START);
  const po = wznow(doZapisu(p, poSekundach(25)), poSekundach(4000));
  expect(zostalo(po, poSekundach(4000))).toBe(30_000);
});

test('podwójne stuknięcie „Zrobione” nie zatrzymuje przerwy', () => {
  const seria = rozpocznij(PROBNY, [], START);
  const przerwa = zakonczSerie(seria, poSekundach(20));
  expect(przelaczPauze(przerwa, poSekundach(20.3))).toBe(przerwa);
});

test('stuknięcie pauzy w chwili, gdy przerwa już minęła, zaczyna serię', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  expect(przelaczPauze(przerwa, poSekundach(50.1)).faza).toBe('seria');
});

test('cofnięcie zegara w telefonie nie blokuje przycisku', () => {
  const przerwa = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  expect(pomin(przerwa, poSekundach(-3600)).faza).toBe('seria');
  expect(zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(-3600)).faza).toBe('przerwa');
});

test('cofnięcie zegara nie daje sesji z końcem przed początkiem', () => {
  const p = zakoncz(rozpocznij(PROBNY, [], START), poSekundach(-3600));
  expect(sesjaZPrzebiegu(p, null, '').koniec).toBe('2026-12-27T17:00:00.000Z');
});

function calyPrzebieg(): Przebieg {
  let p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  p = zakonczSerie(pomin(p, poSekundach(30)), poSekundach(50));
  return zakonczSerie(pomin(p, poSekundach(60)), poSekundach(90));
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
    sekundy: 90,
    trudnosc: 6,
    notatka: 'dobrze poszło',
    cwiczenia: [
      {
        cwiczenieId: 'przysiad',
        nazwa: 'Przysiad',
        rodzaj: 'powtorzenia',
        hantle: 2,
        plan: { serie: 2, ile: 10 },
        serie: [
          { ile: 10, kg: 2 },
          { ile: 10, kg: 2 },
        ],
      },
      {
        cwiczenieId: 'most',
        nazwa: 'Most',
        rodzaj: 'powtorzenia',
        hantle: 0,
        plan: { serie: 1, ile: 12 },
        serie: [{ ile: 12, kg: null }],
      },
    ],
  });
});

test('trening zakończony wcześniej zapisuje tylko zrobione serie', () => {
  let p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  p = zakoncz(p, poSekundach(35));
  const sesja = sesjaZPrzebiegu(p, null, '');
  expect(sesja.koniec).toBe('2026-12-27T17:00:35.000Z');
  expect(sesja.trudnosc).toBeNull();
  expect(sesja.cwiczenia.map((c) => c.serie.length)).toEqual([1, 0]);
});

test('ciężar zaczyna się od 2 kg, a wybrany zostaje na następne serie ćwiczenia', () => {
  let p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  p = zakonczSerie(pomin(zmienCiezar(p, 6), poSekundach(30)), poSekundach(50));
  expect(p.wykonane[0]).toEqual([
    { ile: 10, kg: 2 },
    { ile: 10, kg: 6 },
  ]);
});

test('10 kg da się założyć tylko na jeden hantel', () => {
  expect(ciezaryDla(0)).toEqual([]);
  expect(ciezaryDla(1)).toEqual([2, 6, 10]);
  expect(ciezaryDla(2)).toEqual([2, 6]);
});

test('ćwiczenie bez hantli nie ma ciężaru', () => {
  const p = pomin(calyPrzebiegDoMostu(), poSekundach(60));
  expect(zmienCiezar(p, 6)).toBe(p);
  expect(p.ciezary[1]).toBeNull();
});

function calyPrzebiegDoMostu(): Przebieg {
  const p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  return zakonczSerie(pomin(p, poSekundach(30)), poSekundach(50));
}

test('nowy trening startuje od ciężaru z ostatniej serii najnowszej sesji', () => {
  const sesja = (kg: number[]): Sesja => ({
    ...sesjaZPrzebiegu(calyPrzebieg(), null, ''),
    cwiczenia: [
      {
        cwiczenieId: 'przysiad',
        nazwa: 'Przysiad',
        rodzaj: 'powtorzenia',
        hantle: 2,
        plan: { serie: 2, ile: 10 },
        serie: kg.map((k) => ({ ile: 10, kg: k })),
      },
    ],
  });
  // Najnowsza sesja jest pierwsza, ale w niej przysiad został pominięty.
  const historia = [sesja([]), sesja([2, 6]), sesja([2])];
  expect(rozpocznij(PROBNY, historia, START).ciezary).toEqual([6, null]);
  // Sprzed zmiany ciężar szedł co kilogram: takiego, którego nie da się założyć, już nie podpowiada.
  expect(rozpocznij(PROBNY, [sesja([5])], START).ciezary).toEqual([2, null]);
});

test('na ścieżce ciężar i guma są ze stopnia, a nie z ostatniego razu', () => {
  const naStopniu = (id: string, stopien: number, sprzet: Partial<Cwiczenie>): Cwiczenie => ({
    ...PROBNY.cwiczenia[1]!,
    id,
    stopien,
    ...sprzet,
  });
  const trening = {
    ...PROBNY,
    cwiczenia: [
      naStopniu('przysiad-z-hantlami', 1, { hantle: 2 }),
      naStopniu('wyprost-ramion-w-gore', 3, { hantle: 1 }),
      naStopniu('wioslowanie-guma', 2, { guma: true }),
    ],
  };
  const inaczej = zakonczSerie(zmienCiezar(rozpocznij(trening, [], START), 6), poSekundach(20));
  const p = rozpocznij(
    trening,
    [sesjaZPrzebiegu(zakoncz(inaczej, poSekundach(30)), null, '')],
    START,
  );
  expect(p.ciezary).toEqual([2, 10, null]);
  expect(p.gumy).toEqual([null, null, 'srednia']);
});

test('ostatni wynik serii pochodzi z najnowszej sesji tego treningu i stopnia', () => {
  const sesja = (
    ile: number[],
    rodzaj: 'powtorzenia' | 'czas' = 'powtorzenia',
    stopien?: number,
  ): Sesja => ({
    ...sesjaZPrzebiegu(calyPrzebieg(), null, ''),
    cwiczenia: [
      {
        cwiczenieId: 'przysiad',
        nazwa: 'Przysiad',
        rodzaj,
        hantle: 0,
        ...(stopien && { stopien }),
        plan: { serie: 3, ile: 12 },
        serie: ile.map((i) => ({ ile: i, kg: null })),
      },
    ],
  });
  const przysiad = { id: 'przysiad', rodzaj: 'powtorzenia' } as const;
  // W najnowszej sesji przysiad został pominięty.
  const historia = [sesja([]), sesja([12, 9]), sesja([20, 20, 20])];
  const ostatnio = (
    sesje: Sesja[],
    c: Parameters<typeof ostatnioWSerii>[2],
    seria: number,
    treningId = 'probny',
  ) => ostatnioWSerii(sesje, treningId, c, seria);
  expect(ostatnio(historia, przysiad, 0)).toBe(12);
  expect(ostatnio(historia, przysiad, 1)).toBe(9);
  // Trzeciej serii ostatnio nie było, a starsza sesja to już nie „ostatnio”.
  expect(ostatnio(historia, przysiad, 2)).toBeNull();
  expect(ostatnio(historia, { ...przysiad, id: 'most' }, 0)).toBeNull();
  // Ćwiczenie zmienione z czasu na powtórzenia: 30 s to nie 30 powtórzeń.
  expect(ostatnio([sesja([30], 'czas'), sesja([11])], przysiad, 0)).toBe(11);
  expect(ostatnio(historia, przysiad, 0, 'inny')).toBeNull();
  // Dwanaście przy blacie to nie dwanaście na kolanach.
  const poAwansie = [sesja([8], 'powtorzenia', 2), sesja([12], 'powtorzenia', 1), sesja([15])];
  expect(ostatnio(poAwansie, { ...przysiad, stopien: 2 }, 0)).toBe(8);
  expect(ostatnio(poAwansie, { ...przysiad, stopien: 1 }, 0)).toBe(12);
  expect(ostatnio(poAwansie, { ...przysiad, stopien: 3 }, 0)).toBeNull();
  expect(ostatnio(poAwansie, przysiad, 0)).toBe(15);
});

test('sesja pamięta stopień ćwiczenia, także po powrocie do przerwanego treningu', () => {
  const [przysiad, most] = PROBNY.cwiczenia as [Cwiczenie, Cwiczenie];
  const trening = { ...PROBNY, cwiczenia: [{ ...przysiad, stopien: 2 }, most] };
  const p = zakonczSerie(rozpocznij(trening, [], START), poSekundach(20));
  const zapis: unknown = JSON.parse(JSON.stringify(doZapisu(p, poSekundach(40))));
  const po = zakoncz(wznow(zapis as ReturnType<typeof doZapisu>, poSekundach(50)), poSekundach(60));
  const { cwiczenia } = sesjaZPrzebiegu(po, null, '');
  expect(cwiczenia[0]?.stopien).toBe(2);
  expect(cwiczenia[1]).not.toHaveProperty('stopien');
});

const NA_CZAS: Trening = {
  ...PROBNY,
  cwiczenia: [
    {
      id: 'krzeselko',
      nazwa: 'Krzesełko',
      wskazowka: '',
      rodzaj: 'czas',
      serie: 2,
      ile: 30,
      hantle: 0,
    },
  ],
};

test('seria na czas: 5 s przygotowania, 30 s odliczania i sama przerwa', () => {
  let p = rozpocznij(NA_CZAS, [], START);
  expect(p.faza).toBe('przygotowanie');
  expect(zostalo(p, START)).toBe(5_000);
  p = uplynelo(p, poSekundach(5));
  expect(p.faza).toBe('seria');
  expect(zostalo(p, poSekundach(5))).toBe(30_000);
  expect(uplynelo(p, poSekundach(34)).faza).toBe('seria');
  p = uplynelo(p, poSekundach(35));
  expect(p).toMatchObject({ faza: 'przerwa', seria: 1, wykonane: [[{ ile: 30, kg: null }]] });
  expect(uplynelo(p, poSekundach(65)).faza).toBe('przygotowanie');
});

test('długi czas w tle nie zalicza serii na czas, której nikt nie zrobił', () => {
  let p = uplynelo(rozpocznij(NA_CZAS, [], START), poSekundach(5));
  p = uplynelo(p, poSekundach(35));
  p = uplynelo(p, poSekundach(900));
  expect(p.faza).toBe('przygotowanie');
  expect(zostalo(p, poSekundach(900))).toBe(5_000);
  expect(p.wykonane[0]).toHaveLength(1);
});

test('serię na czas można zatrzymać, a zakończona wcześniej zapisuje prawdziwy czas', () => {
  let p = uplynelo(rozpocznij(NA_CZAS, [], START), poSekundach(5));
  p = przelaczPauze(p, poSekundach(15));
  expect(uplynelo(p, poSekundach(500))).toBe(p);
  expect(zakonczSerie(p, poSekundach(500)).wykonane).toEqual([[{ ile: 10, kg: null }]]);
  p = przelaczPauze(p, poSekundach(500));
  p = zakonczSerie(p, poSekundach(512));
  expect(p).toMatchObject({ faza: 'przerwa', wykonane: [[{ ile: 22, kg: null }]] });
});

const Z_GUMA: Trening = {
  ...PROBNY,
  cwiczenia: [
    {
      id: 'wioslowanie-guma',
      nazwa: 'Wiosłowanie gumą',
      wskazowka: '',
      rodzaj: 'powtorzenia',
      serie: 2,
      ile: 12,
      hantle: 0,
      guma: true,
    },
    ...PROBNY.cwiczenia,
  ],
};

test('opór gumy: na początku lekka, a zmiana zostaje na następne serie', () => {
  let p = rozpocznij(Z_GUMA, [], START);
  expect(p.gumy).toEqual(['lekka', null, null]);
  p = zakonczSerie(p, poSekundach(20));
  p = zakonczSerie(pomin(zmienGume(p, 'mocna'), poSekundach(30)), poSekundach(50));
  expect(p.wykonane[0]).toEqual([
    { ile: 12, kg: null, opor: 'lekka' },
    { ile: 12, kg: null, opor: 'mocna' },
  ]);
});

test('ćwiczenie bez gumy nie ma oporu', () => {
  const p = rozpocznij(PROBNY, [], START);
  expect(zmienGume(p, 'mocna')).toBe(p);
  expect(zakonczSerie(p, poSekundach(20)).wykonane[0]).toEqual([{ ile: 10, kg: 2 }]);
});

test('nowy trening startuje od gumy z ostatniej serii najnowszej sesji', () => {
  const p = zakonczSerie(zmienGume(rozpocznij(Z_GUMA, [], START), 'mocna'), poSekundach(20));
  const sesja = sesjaZPrzebiegu(zakoncz(p, poSekundach(30)), null, '');
  expect(rozpocznij(Z_GUMA, [sesja], START).gumy).toEqual(['mocna', null, null]);
});

test('powrót do przerwanego treningu pamięta gumę, także wybraną przed serią', () => {
  let p = zakonczSerie(rozpocznij(Z_GUMA, [], START), poSekundach(20));
  p = zmienGume(p, 'mocna');
  const zapis: unknown = JSON.parse(JSON.stringify(doZapisu(p, poSekundach(40))));
  expect(wznow(zapis as ReturnType<typeof doZapisu>, poSekundach(900)).gumy[0]).toBe('mocna');
});

test('trening przerwany przed dodaniem gumy dalej się wczytuje', () => {
  const p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const stary = doZapisu(p, poSekundach(40));
  delete stary.gumy;
  expect(wznow(stary, poSekundach(900))).toMatchObject({ seria: 1, gumy: [null, null] });
});

test('przygotowanie można zatrzymać i pominąć', () => {
  const p = rozpocznij(NA_CZAS, [], START);
  expect(zostalo(przelaczPauze(p, poSekundach(2)), poSekundach(99))).toBe(3_000);
  const seria = pomin(p, poSekundach(2));
  expect(seria.faza).toBe('seria');
  expect(zostalo(seria, poSekundach(2))).toBe(30_000);
});

test('pominąć można tylko przerwę i przygotowanie, nie serię na czas', () => {
  const p = uplynelo(rozpocznij(NA_CZAS, [], START), poSekundach(5));
  expect(pomin(p, poSekundach(20))).toBe(p);
});

test('powrót do przerwanego treningu: ta sama seria i ciężar, bez czasu poza aplikacją', () => {
  let p = zakonczSerie(zmienCiezar(rozpocznij(PROBNY, [], START), 8), poSekundach(20));
  const zapis: unknown = JSON.parse(JSON.stringify(doZapisu(p, poSekundach(40))));
  p = wznow(zapis as ReturnType<typeof doZapisu>, poSekundach(4000));
  expect(p).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 1, ile: 10, ciezary: [8, null] });
  p = zakonczSerie(p, poSekundach(4010));
  p = zakonczSerie(pomin(p, poSekundach(4020)), poSekundach(4030));
  const sesja = sesjaZPrzebiegu(p, null, '');
  expect(sesja.poczatek).toBe('2026-12-27T17:00:00.000Z');
  expect(sesja.sekundy).toBe(70);
  expect(sesja.cwiczenia[0]?.serie).toHaveLength(2);
});

test('powrót do ćwiczenia na czas zaczyna się od przygotowania', () => {
  let p = uplynelo(rozpocznij(NA_CZAS, [], START), poSekundach(5));
  p = uplynelo(p, poSekundach(35));
  expect(wznow(doZapisu(p, poSekundach(40)), poSekundach(900)).faza).toBe('przygotowanie');
});

test('powrót po ostatniej serii prowadzi od razu do podsumowania', () => {
  const p = wznow(doZapisu(calyPrzebieg(), poSekundach(300)), poSekundach(4000));
  expect(p.faza).toBe('koniec');
  expect(sesjaZPrzebiegu(p, null, '').sekundy).toBe(90);
  expect(sesjaZPrzebiegu(p, null, '').koniec).toBe('2026-12-27T17:01:30.000Z');
});

test('powrót do treningu zakończonego przed czasem prowadzi do podsumowania', () => {
  const p = zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));
  const zapis: unknown = JSON.parse(
    JSON.stringify(doZapisu(zakoncz(p, poSekundach(40)), poSekundach(300))),
  );
  const po = wznow(zapis as ReturnType<typeof doZapisu>, poSekundach(4000));
  expect(po.faza).toBe('koniec');
  const sesja = sesjaZPrzebiegu(po, null, '');
  expect(sesja.sekundy).toBe(40);
  expect(sesja.koniec).toBe('2026-12-27T17:00:40.000Z');
  expect(sesja.cwiczenia.map((c) => c.serie.length)).toEqual([1, 0]);
});

test('przy przerwie 0 s następna seria zaczyna się od razu', () => {
  const p = zakonczSerie(rozpocznij({ ...PROBNY, przerwa: 0 }, [], START), poSekundach(10));
  expect(p).toMatchObject({ faza: 'seria', seria: 1, doKiedy: poSekundach(40) });
});

/** Próbny trening w przerwie po pierwszej z dwóch serii przysiadu. */
const poJednejSerii = () => zakonczSerie(rozpocznij(PROBNY, [], START), poSekundach(20));

function poZamknieciu(p: Przebieg, zapisano: number, powrot: number): Przebieg {
  const zapis: unknown = JSON.parse(JSON.stringify(doZapisu(p, zapisano)));
  return wznow(zapis as ReturnType<typeof doZapisu>, powrot);
}

test('pominięcie w trakcie serii od razu zaczyna następne ćwiczenie', () => {
  const seria = pomin(poJednejSerii(), poSekundach(30));
  const p = pominCwiczenie(seria, 0, poSekundach(40));
  expect(p).toMatchObject({ faza: 'seria', cwiczenie: 1, seria: 0, ile: 12 });
  expect(p.wykonane).toEqual([[{ ile: 10, kg: 2 }], []]);
});

test('pominięcie w czasie przerwy nie skraca jej ani nie wydłuża, także zatrzymanej', () => {
  const p = pominCwiczenie(poJednejSerii(), 0, poSekundach(25));
  expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 1, ile: 12, doKiedy: poSekundach(50) });
  const pauza = przelaczPauze(poJednejSerii(), poSekundach(30));
  expect(pominCwiczenie(pauza, 0, poSekundach(90))).toMatchObject({
    faza: 'przerwa',
    cwiczenie: 1,
    doKiedy: null,
    pauza: 20_000,
  });
});

test('przed następnym ćwiczeniem na czas jest „Przygotuj się”', () => {
  const [przysiad, most] = PROBNY.cwiczenia as [Cwiczenie, Cwiczenie];
  const trening = { ...PROBNY, cwiczenia: [przysiad, { ...most, rodzaj: 'czas' as const }] };
  const p = pominCwiczenie(rozpocznij(trening, [], START), 0, poSekundach(10));
  expect(p).toMatchObject({ faza: 'przygotowanie', cwiczenie: 1, doKiedy: poSekundach(15) });
});

test('pominięcie ostatniego ćwiczenia kończy trening, a w sesji nie ma ono serii', () => {
  const most = pominCwiczenie(poJednejSerii(), 0, poSekundach(25));
  const p = pominCwiczenie(most, 1, poSekundach(35));
  expect(p).toMatchObject({ faza: 'koniec', koniec: poSekundach(35) });
  expect(sesjaZPrzebiegu(p, null, '').cwiczenia.map((c) => c.serie.length)).toEqual([1, 0]);
});

test('ostatniego ćwiczenia nie da się pominąć, gdy nie ma żadnej zrobionej serii', () => {
  const poczatek = rozpocznij(PROBNY, [], START);
  expect(moznaPominac(poczatek)).toBe(true);
  const most = pominCwiczenie(poczatek, 0, poSekundach(5));
  expect(moznaPominac(most)).toBe(false);
  expect(pominCwiczenie(most, 1, poSekundach(10))).toBe(most);
  expect(moznaPominac(calyPrzebiegDoMostu())).toBe(true);
  expect(moznaPominac(calyPrzebieg())).toBe(false);
});

test('pominięcie nie rusza następnego ćwiczenia, gdy tamto właśnie się skończyło', () => {
  const p = calyPrzebiegDoMostu();
  expect(p.cwiczenie).toBe(1);
  expect(pominCwiczenie(p, 0, poSekundach(55))).toBe(p);
});

test('pominięte ćwiczenie nie wraca po zamknięciu aplikacji', () => {
  const p = pominCwiczenie(poJednejSerii(), 0, poSekundach(25));
  const po = poZamknieciu(p, poSekundach(30), poSekundach(4000));
  expect(po).toMatchObject({ faza: 'seria', cwiczenie: 1, seria: 0 });
  // Drugie zamknięcie dalej o tym pamięta.
  expect(poZamknieciu(po, poSekundach(4010), poSekundach(5000)).cwiczenie).toBe(1);
});

test('trening z pominiętym ćwiczeniem i zrobioną resztą czeka na zapisanie', () => {
  const most = pomin(pominCwiczenie(poJednejSerii(), 0, poSekundach(25)), poSekundach(30));
  const zapis = doZapisu(zakonczSerie(most, poSekundach(60)), poSekundach(70));
  delete zapis.zakonczony;
  expect(czekaNaZapis(zapis)).toBe(true);
});

/** Trzy ćwiczenia: przysiad (2 serie), most (1 seria) i deska na czas (1 seria). */
const TRZY: Trening = {
  ...PROBNY,
  cwiczenia: [
    ...PROBNY.cwiczenia,
    {
      id: 'zwykla',
      nazwa: 'Zwykła',
      wskazowka: '',
      rodzaj: 'czas',
      serie: 1,
      ile: 20,
      hantle: 0,
    },
  ],
};

test('skok w trakcie serii nie zapisuje jej i od razu zaczyna wybrane ćwiczenie', () => {
  const p = zmienPowtorzenia(rozpocznij(TRZY, [], START), 3);
  const most = przejdzDo(p, 1, poSekundach(10));
  expect(most).toMatchObject({ faza: 'seria', cwiczenie: 1, seria: 0, ile: 12 });
  expect(most.wykonane).toEqual([[], [], []]);
  expect(przejdzDo(p, 2, poSekundach(10))).toMatchObject({
    faza: 'przygotowanie',
    cwiczenie: 2,
    doKiedy: poSekundach(15),
  });
});

test('skok w przerwie nie skraca jej ani nie wydłuża, także zatrzymanej', () => {
  const przerwa = zakonczSerie(rozpocznij(TRZY, [], START), poSekundach(20));
  expect(przejdzDo(przerwa, 2, poSekundach(25))).toMatchObject({
    faza: 'przerwa',
    cwiczenie: 2,
    doKiedy: poSekundach(50),
  });
  expect(przejdzDo(przelaczPauze(przerwa, poSekundach(30)), 1, poSekundach(90))).toMatchObject({
    faza: 'przerwa',
    cwiczenie: 1,
    doKiedy: null,
    pauza: 20_000,
  });
});

test('po skoku idą dalsze ćwiczenia, a na końcu ekran z ominiętymi seriami', () => {
  let p = zakonczSerie(rozpocznij(TRZY, [], START), poSekundach(20));
  p = pomin(przejdzDo(p, 1, poSekundach(25)), poSekundach(30));
  expect(poSerii(p)).toEqual({ cwiczenie: 2, seria: 0 });
  p = zakonczSerie(p, poSekundach(60));
  expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 2, seria: 0 });
  expect(poSerii(p)).toEqual({ zostalo: 1 });
  p = pomin(pomin(p, poSekundach(70)), poSekundach(75));
  p = uplynelo(p, poSekundach(200));
  expect(p).toMatchObject({ faza: 'zostalo', doKiedy: null, pauza: null, koniec: null });
  expect(coZostalo(p)).toEqual([0]);
  p = przejdzDo(p, 0, poSekundach(210));
  expect(p).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 1, ile: 10 });
  expect(poSerii(p)).toBeNull();
  p = zakonczSerie(p, poSekundach(230));
  expect(p.faza).toBe('koniec');
  expect(p.wykonane.map((s) => s.length)).toEqual([2, 1, 1]);
});

test('skok do trwającego albo zrobionego ćwiczenia nic nie zmienia', () => {
  const p = calyPrzebiegDoMostu();
  expect(przejdzDo(p, 1, poSekundach(60))).toBe(p);
  expect(przejdzDo(p, 0, poSekundach(60))).toBe(p);
  const koniec = zakoncz(p, poSekundach(100));
  expect(przejdzDo(koniec, 0, poSekundach(110))).toBe(koniec);
});

test('skok tuż po końcu serii na czas zapisuje ją, zanim przejdzie dalej', () => {
  const deska = pomin(przejdzDo(rozpocznij(TRZY, [], START), 2, poSekundach(1)), poSekundach(5));
  const po = przejdzDo(deska, 1, poSekundach(25.1));
  expect(po).toMatchObject({ faza: 'przerwa', cwiczenie: 1 });
  expect(po.wykonane).toEqual([[], [], [{ ile: 20, kg: null }]]);
});

test('skok do pominiętego ćwiczenia je przywraca', () => {
  const p = pominCwiczenie(poJednejSerii(), 0, poSekundach(25));
  const po = przejdzDo(p, 0, poSekundach(35));
  expect(po).toMatchObject({ cwiczenie: 0, seria: 1, pominiete: [false, false] });
  expect(doZapisu(po, poSekundach(40))).not.toHaveProperty('pominiete');
});

test('po zamknięciu aplikacji trening wraca do pierwszego niedokończonego ćwiczenia', () => {
  const p = przejdzDo(poJednejSerii(), 1, poSekundach(25));
  const po = poZamknieciu(p, poSekundach(30), poSekundach(4000));
  expect(po).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 1 });
});

test('trening bez pominięć zapisuje się jak dawniej, a dawny zapis dalej się wczytuje', () => {
  const zapis = doZapisu(poJednejSerii(), poSekundach(40));
  expect(zapis).not.toHaveProperty('pominiete');
  const dawny =
    '{"trening":' +
    JSON.stringify(PROBNY) +
    ',"poczatek":"2026-12-27T17:00:00.000Z","zapisano":"2026-12-27T17:00:40.000Z","sekundy":40,' +
    '"ciezary":[2,null],"gumy":[null,null],"wykonane":[[{"ile":10,"kg":2}],[]]}';
  const po = wznow(JSON.parse(dawny) as ReturnType<typeof doZapisu>, poSekundach(900));
  expect(po).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 1 });
});

/** Deska na swoim pierwszym stopniu: cel 20 s, góra zakresu 45 s. */
const DESKA_NA_STOPNIU: Trening = {
  ...PROBNY,
  cwiczenia: [
    {
      id: 'deska',
      nazwa: 'Deska na kolanach',
      wskazowka: '',
      rodzaj: 'czas',
      serie: 2,
      ile: 20,
      hantle: 0,
      stopien: 1,
    },
  ],
};

const sesjaDeski = () => {
  let p = uplynelo(rozpocznij(DESKA_NA_STOPNIU, [], START), poSekundach(5));
  p = uplynelo(pomin(zakonczSerie(p, poSekundach(25)), poSekundach(30)), poSekundach(35));
  return sesjaZPrzebiegu(zakonczSerie(p, poSekundach(55)), null, '');
};

test('pierwszy raz na stopniu seria na czas odlicza od góry zakresu, a cel w planie zostaje', () => {
  let p = uplynelo(rozpocznij(DESKA_NA_STOPNIU, [], START), poSekundach(5));
  expect(p.pierwsze).toEqual([true]);
  expect(zostalo(p, poSekundach(5))).toBe(45_000);
  p = zakonczSerie(p, poSekundach(35));
  expect(p.wykonane[0]).toEqual([{ ile: 30, kg: null }]);
  p = uplynelo(pomin(p, poSekundach(40)), poSekundach(45));
  expect(zostalo(p, poSekundach(45))).toBe(45_000);
  const sesja = sesjaZPrzebiegu(zakonczSerie(p, poSekundach(80)), null, '');
  expect(sesja.cwiczenia[0]?.plan).toEqual({ serie: 2, ile: 20 });
});

test('z pełnym wynikiem na stopniu seria na czas odlicza od celu', () => {
  const p = uplynelo(rozpocznij(DESKA_NA_STOPNIU, [sesjaDeski()], START), poSekundach(5));
  expect(p.pierwsze).toEqual([false]);
  expect(zostalo(p, poSekundach(5))).toBe(20_000);
});

test('pierwszy raz na stopniu nie zmienia liczby powtórzeń ani ćwiczeń poza ścieżką', () => {
  const [przysiad, most] = PROBNY.cwiczenia as [Cwiczenie, Cwiczenie];
  const p = rozpocznij({ ...PROBNY, cwiczenia: [{ ...przysiad, stopien: 2 }, most] }, [], START);
  expect(p).toMatchObject({ ile: 10, pierwsze: [true, false] });
});

test('powrót do przerwanego treningu dalej wie, że to pierwszy raz, a zapis o tym nie mówi', () => {
  let p = uplynelo(rozpocznij(DESKA_NA_STOPNIU, [], START), poSekundach(5));
  p = zakonczSerie(p, poSekundach(30));
  const zapis = doZapisu(p, poSekundach(40));
  expect(zapis).not.toHaveProperty('pierwsze');
  const po = uplynelo(wznow(zapis, poSekundach(900), []), poSekundach(905));
  expect(po.pierwsze).toEqual([true]);
  expect(zostalo(po, poSekundach(905))).toBe(45_000);
  const znany = uplynelo(wznow(zapis, poSekundach(900), [sesjaDeski()]), poSekundach(905));
  expect(zostalo(znany, poSekundach(905))).toBe(20_000);
});

test('powrót do ćwiczenia oburącz zostawia jeden hantel 6 kg', () => {
  const trening: Trening = {
    ...PROBNY,
    cwiczenia: [
      {
        ...PROBNY.cwiczenia[0]!,
        id: 'wyciskanie-nad-glowe',
        hantle: 1,
        stopien: 4,
      },
    ],
  };
  const p = zakonczSerie(rozpocznij(trening, [], START), poSekundach(20));
  const po = wznow(doZapisu(p, poSekundach(40)), poSekundach(900), []);
  expect(po.ciezary).toEqual([6]);
  expect(po.trening.cwiczenia[0]?.hantle).toBe(1);
});

describe('zmiana strony w połowie serii', () => {
  const zDeska = (id: string): Trening => ({
    ...PROBNY,
    cwiczenia: [
      { id, nazwa: '', wskazowka: '', rodzaj: 'czas', serie: 1, ile: 30, hantle: 0, stopien: 1 },
    ],
  });
  /** Seria 30 s trwa od 5. do 35. sekundy, więc połowa jest w 20. */
  const wSerii = (id: string) => uplynelo(rozpocznij(zDeska(id), [], START), poSekundach(5));
  const miedzy = (p: Przebieg, od: number, do_: number) =>
    polowaMiedzy(p, poSekundach(od), poSekundach(do_));

  test('trafia raz, w chwili minięcia połowy', () => {
    const p = wSerii('deska-bokiem');
    expect(p).toMatchObject({ faza: 'seria', ile: 30 });
    expect(miedzy(p, 19.6, 19.8)).toBe(false);
    expect(miedzy(p, 19.8, 20)).toBe(true);
    expect(miedzy(p, 20, 20.2)).toBe(false);
  });

  test('nie dotyczy zwykłej deski ani przygotowania', () => {
    // Pierwszy raz zwykła deska odlicza 45 s, więc jej połowa to 27,5 s.
    expect(miedzy(wSerii('deska'), 5, 30)).toBe(false);
    expect(miedzy(rozpocznij(zDeska('deska-bokiem'), [], START), 0, 4)).toBe(false);
  });

  test('po pauzie połowa przesuwa się razem z odliczaniem', () => {
    const pauza = przelaczPauze(wSerii('deska-bokiem'), poSekundach(15));
    expect(miedzy(pauza, 15, 40)).toBe(false);
    const p = przelaczPauze(pauza, poSekundach(40));
    expect(miedzy(p, 40, 44.8)).toBe(false);
    expect(miedzy(p, 44.8, 45)).toBe(true);
  });
});

describe('ekran „Zostało do zrobienia”', () => {
  const cwiczenie = (id: string, serie: number, rodzaj: Cwiczenie['rodzaj'] = 'powtorzenia') => ({
    id,
    nazwa: id,
    wskazowka: '',
    rodzaj,
    serie,
    ile: 10,
    hantle: 0 as const,
  });
  const CZTERY: Trening = {
    ...PROBNY,
    cwiczenia: [cwiczenie('a', 3), cwiczenie('b', 2), cwiczenie('c', 1, 'czas'), cwiczenie('d', 1)],
  };
  const liczbySerii = (p: Przebieg) => p.wykonane.map((s) => s.length);

  /** Jedna seria pierwszego ćwiczenia, skok do czwartego i jego koniec w 60. sekundzie. */
  function naEkranie(trening = CZTERY): Przebieg {
    let p = zakonczSerie(rozpocznij(trening, [], START), poSekundach(20));
    p = przejdzDo(p, 3, poSekundach(25));
    if (p.faza === 'przerwa') p = pomin(p, poSekundach(30));
    return zakonczSerie(p, poSekundach(60));
  }

  test('po skoku do ostatniego zostają ominięte ćwiczenia, a częściowe pamięta serie', () => {
    const p = naEkranie();
    expect(p).toMatchObject({ faza: 'zostalo', doKiedy: null, fazaOd: poSekundach(60) });
    expect(coZostalo(p)).toEqual([0, 1, 2]);
    expect(liczbySerii(p)).toEqual([1, 0, 0, 1]);
  });

  test('przy przerwie 0 s ekran też przychodzi zamiast następnej serii', () => {
    expect(naEkranie({ ...CZTERY, przerwa: 0 }).faza).toBe('zostalo');
  });

  test('wybrane ćwiczenie rusza bez przerwy, a po jego seriach wraca ekran', () => {
    let p = przejdzDo(naEkranie(), 1, poSekundach(70));
    expect(p).toMatchObject({ faza: 'seria', cwiczenie: 1, seria: 0 });
    expect(poSerii(p)).toEqual({ cwiczenie: 1, seria: 1 });
    p = zakonczSerie(p, poSekundach(90));
    expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 1, seria: 1 });
    expect(poSerii(p)).toEqual({ zostalo: 2 });
    p = zakonczSerie(pomin(p, poSekundach(100)), poSekundach(120));
    expect(p.faza).toBe('zostalo');
    expect(coZostalo(p)).toEqual([0, 2]);
  });

  test('wybrane ćwiczenie na czas zaczyna się od „Przygotuj się”', () => {
    expect(przejdzDo(naEkranie(), 2, poSekundach(70))).toMatchObject({
      faza: 'przygotowanie',
      cwiczenie: 2,
      doKiedy: poSekundach(75),
    });
  });

  test('„Zrób wszystkie” idzie po kolei z przerwami aż do końca', () => {
    let p = zrobWszystkie(naEkranie(), poSekundach(70));
    expect(p).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 1 });
    const kolejne: number[] = [];
    let s = 70;
    while (p.faza !== 'koniec' && kolejne.length < 10) {
      kolejne.push(p.cwiczenie);
      p = zakonczSerie(p, poSekundach((s += 5)));
      if (p.faza === 'koniec') break;
      expect(p.faza).toBe('przerwa');
      p = pomin(p, poSekundach((s += 5)));
      if (p.faza === 'przygotowanie') p = pomin(p, poSekundach((s += 5)));
    }
    expect(kolejne).toEqual([0, 0, 1, 1, 2]);
    expect(liczbySerii(p)).toEqual([3, 2, 1, 1]);
  });

  test('skok na pasku w trakcie „Zrób wszystkie” działa jak wybór z listy', () => {
    let p = przejdzDo(zrobWszystkie(naEkranie(), poSekundach(70)), 1, poSekundach(80));
    p = zakonczSerie(p, poSekundach(90));
    p = zakonczSerie(pomin(p, poSekundach(100)), poSekundach(120));
    expect(p.faza).toBe('zostalo');
    expect(coZostalo(p)).toEqual([0, 2]);
  });

  test('ręcznie pominiętego nie ma na liście, a gdy zostało tylko ono, jest koniec', () => {
    let p = pominCwiczenie(rozpocznij(CZTERY, [], START), 0, poSekundach(5));
    p = zakonczSerie(przejdzDo(p, 3, poSekundach(10)), poSekundach(40));
    expect(p.faza).toBe('zostalo');
    expect(coZostalo(p)).toEqual([1, 2]);

    const samoPominiete = pominCwiczenie(poJednejSerii(), 0, poSekundach(25));
    expect(zakonczSerie(pomin(samoPominiete, poSekundach(30)), poSekundach(60)).faza).toBe(
      'koniec',
    );
  });

  test('pominięcie ostatniego ćwiczenia prowadzi na ekran, także bez żadnej zrobionej serii', () => {
    const d = przejdzDo(rozpocznij(CZTERY, [], START), 3, poSekundach(5));
    expect(moznaPominac(d)).toBe(true);
    const p = pominCwiczenie(d, 3, poSekundach(10));
    expect(p.faza).toBe('zostalo');
    expect(coZostalo(p)).toEqual([0, 1, 2]);
    expect(moznaPominac(p)).toBe(false);
    expect(pominCwiczenie(p, 3, poSekundach(20))).toBe(p);
    // Pasek dalej pozwala wrócić do pominiętego.
    expect(przejdzDo(p, 3, poSekundach(20))).toMatchObject({ faza: 'seria', cwiczenie: 3 });
  });

  test('pominięcie ćwiczenia wybranego z listy wraca na ekran', () => {
    const p = pominCwiczenie(przejdzDo(naEkranie(), 1, poSekundach(70)), 1, poSekundach(80));
    expect(p.faza).toBe('zostalo');
    expect(coZostalo(p)).toEqual([0, 2]);
  });

  test('skok wstecz w zwykłym treningu idzie dalej naprzód, a zrobione omija', () => {
    let p = zakonczSerie(
      przejdzDo(rozpocznij(CZTERY, [], START), 2, poSekundach(5)),
      poSekundach(6),
    );
    p = pomin(p, poSekundach(7));
    p = zakonczSerie(p, poSekundach(17));
    expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 3 });
    p = pomin(przejdzDo(p, 1, poSekundach(20)), poSekundach(25));
    p = pomin(zakonczSerie(p, poSekundach(40)), poSekundach(45));
    p = zakonczSerie(p, poSekundach(60));
    expect(p).toMatchObject({ faza: 'przerwa', cwiczenie: 3 });
    p = zakonczSerie(pomin(p, poSekundach(70)), poSekundach(90));
    expect(p.faza).toBe('zostalo');
    expect(coZostalo(p)).toEqual([0]);
  });

  test('podwójne stuknięcie tuż po wejściu niczego nie uruchamia', () => {
    const p = naEkranie();
    expect(przejdzDo(p, 1, poSekundach(60.3))).toBe(p);
    expect(zrobWszystkie(p, poSekundach(60.3))).toBe(p);
    expect(zrobWszystkie(p, poSekundach(60.7)).faza).toBe('seria');
  });

  test('zegar, pauza, „Pomiń” i „Zrobione” nic tu nie robią, a czas treningu biegnie', () => {
    const p = naEkranie();
    for (const nic of [przelaczPauze, uplynelo, pomin, zakonczSerie]) {
      expect(nic(p, poSekundach(100))).toBe(p);
    }
    expect(trwanie(p, poSekundach(100))).toBe(100_000);
  });

  test('po zamknięciu na tym ekranie trening wraca do pierwszego niedokończonego', () => {
    const zapis = doZapisu(naEkranie(), poSekundach(70));
    expect(czekaNaZapis(zapis)).toBe(false);
    expect(Object.keys(zapis).sort()).toEqual([
      'ciezary',
      'gumy',
      'poczatek',
      'sekundy',
      'trening',
      'wykonane',
      'zapisano',
    ]);
    const po = poZamknieciu(naEkranie(), poSekundach(70), poSekundach(4000));
    expect(po).toMatchObject({ faza: 'seria', cwiczenie: 0, seria: 1 });
  });

  test('pasek: zrobione, częściowe, pominięte, trwające i te przed nami', () => {
    const stany = (p: Przebieg) => stanCwiczen(p).map((c) => c.stan);
    const start = rozpocznij(CZTERY, [], START);
    expect(stany(start)).toEqual(['trwa', 'przed', 'przed', 'przed']);

    const c = przejdzDo(zakonczSerie(start, poSekundach(20)), 2, poSekundach(25));
    expect(stany(c)).toEqual(['czesciowe', 'pominiete', 'trwa', 'przed']);
    expect(stanCwiczen(c)[0]?.czesc).toBeCloseTo(1 / 3);

    expect(stany(naEkranie())).toEqual(['czesciowe', 'pominiete', 'pominiete', 'zrobione']);
    const b = przejdzDo(naEkranie(), 1, poSekundach(70));
    expect(stany(b)).toEqual(['czesciowe', 'trwa', 'pominiete', 'zrobione']);
    expect(stanCwiczen(zakonczSerie(b, poSekundach(90)))[1]).toEqual({ stan: 'trwa', czesc: 0.5 });
  });

  test('pasek: „Pomiń tylko to ćwiczenie” z zerem serii to pominięte, a z jedną częściowe', () => {
    const zero = pominCwiczenie(rozpocznij(CZTERY, [], START), 0, poSekundach(5));
    expect(stanCwiczen(zero)[0]).toEqual({ stan: 'pominiete', czesc: 0 });
    const jedna = zakonczSerie(rozpocznij(CZTERY, [], START), poSekundach(20));
    expect(stanCwiczen(pominCwiczenie(jedna, 0, poSekundach(25)))[0]?.stan).toBe('czesciowe');
  });
});
