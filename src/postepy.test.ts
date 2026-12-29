import { afterAll, describe, expect, test, vi } from 'vitest';
import type { PozycjaPlanu } from './plan';
import type { Opor, Rodzaj } from './treningi';
import { objetosc, ostatnieTygodnie, postepBezHantli, postepCiezaru, tenTydzien } from './postepy';

vi.stubEnv('TZ', 'Europe/Warsaw');
afterAll(() => vi.unstubAllEnvs());

const kiedy = (...data: [number, number, number, number]) => ({
  poczatek: new Date(...data).toISOString(),
});
const NOGI: PozycjaPlanu = { treningId: 'nogi-i-posladki', nazwa: 'Nogi i pośladki' };
const GORA: PozycjaPlanu = { treningId: 'gora-push', nazwa: 'Góra – push' };

describe('ten tydzień', () => {
  // Piątek w tygodniu od 28 grudnia 2026 do 3 stycznia 2027.
  const NOWY_ROK = new Date(2027, 0, 1, 12);
  const PLAN = [{ poniedzialek: '2026-12-28', dni: [NOGI, null, GORA, null, null, NOGI, null] }];
  const nogi = { treningId: 'nogi-i-posladki', ...kiedy(2026, 11, 28, 18) };
  const core = { treningId: 'core-20', ...kiedy(2027, 0, 1, 9) };
  const zPoprzedniego = { treningId: 'gora-push', ...kiedy(2026, 11, 27, 23) };

  test('z planem liczy zrobione treningi z planu', () => {
    expect(tenTydzien(PLAN, [core, nogi, zPoprzedniego], NOWY_ROK)).toEqual({
      zrobione: 1,
      zaplanowane: 3,
    });
  });

  test('bez planu na ten tydzień liczy wszystkie treningi od poniedziałku', () => {
    const plan = [{ ...PLAN[0]!, poniedzialek: '2026-12-21' }];
    expect(tenTydzien(plan, [core, nogi, zPoprzedniego], NOWY_ROK)).toEqual({
      zrobione: 2,
      zaplanowane: 0,
    });
  });
});

describe('treningi w ostatnich tygodniach', () => {
  const NOWY_ROK = new Date(2027, 0, 1, 12);

  test('liczy tydzień po tygodniu przez nowy rok, od najstarszego', () => {
    const sesje = [
      kiedy(2027, 0, 1, 9),
      kiedy(2026, 11, 28, 0),
      kiedy(2026, 11, 27, 23),
      kiedy(2026, 11, 8, 18),
      kiedy(2026, 11, 6, 18),
    ];
    expect(ostatnieTygodnie(sesje, NOWY_ROK, 4)).toEqual([
      { poniedzialek: '2026-12-07', ile: 1 },
      { poniedzialek: '2026-12-14', ile: 0 },
      { poniedzialek: '2026-12-21', ile: 1 },
      { poniedzialek: '2026-12-28', ile: 2 },
    ]);
  });

  test('zmiana czasu nie gubi ani nie dubluje tygodnia', () => {
    // Zegary cofają się w niedzielę 25 października 2026.
    const tygodnie = ostatnieTygodnie([kiedy(2026, 9, 25, 23)], new Date(2026, 9, 26, 0), 2);
    expect(tygodnie).toEqual([
      { poniedzialek: '2026-10-19', ile: 1 },
      { poniedzialek: '2026-10-26', ile: 0 },
    ]);
  });
});

describe('postęp ciężaru', () => {
  const cwiczenie = (id: string, nazwa: string, ...kilogramy: (number | null)[]) => ({
    cwiczenieId: id,
    nazwa,
    serie: kilogramy.map((kg) => ({ ile: 10, kg })),
  });

  test('porównuje pierwszy trening z ostatnim, po najcięższej serii', () => {
    // Sesje są od najnowszej.
    const sesje = [
      { cwiczenia: [cwiczenie('przysiad', 'Przysiad z hantlami', 7, 8, 6)] },
      { cwiczenia: [cwiczenie('przysiad', 'Przysiad z hantlami', 10)] },
      { cwiczenia: [cwiczenie('przysiad', 'Przysiad', 5, 5)] },
    ];
    expect(postepCiezaru(sesje)).toEqual([
      { id: 'przysiad', nazwa: 'Przysiad z hantlami', od: 5, do: 8 },
    ]);
  });

  test('pomija ćwiczenia bez ciężaru i pominięte, a ostatnio robione są pierwsze', () => {
    const sesje = [
      { cwiczenia: [cwiczenie('most', 'Most', 6), cwiczenie('przysiad', 'Przysiad')] },
      { cwiczenia: [cwiczenie('pompki', 'Pompki', null), cwiczenie('przysiad', 'Przysiad', 4)] },
    ];
    expect(postepCiezaru(sesje)).toEqual([
      { id: 'most', nazwa: 'Most', od: 6, do: 6 },
      { id: 'przysiad', nazwa: 'Przysiad', od: 4, do: 4 },
    ]);
  });

  const naStopniu = (stopien: number, kg: number) => ({
    cwiczenia: [{ ...cwiczenie('przysiad', 'Przysiad', kg), stopien }],
  });
  const dawny = { cwiczenia: [cwiczenie('przysiad', 'Przysiad', 5)] };

  test('wyniki sprzed stopni nie udają spadku ciężaru', () => {
    expect(postepCiezaru([naStopniu(1, 2), dawny])).toMatchObject([{ od: 2, do: 2 }]);
    expect(postepCiezaru([naStopniu(2, 6), naStopniu(1, 2), dawny])).toMatchObject([
      { od: 2, do: 6 },
    ]);
  });

  test('powrót na łatwiejszy stopień dalej widać', () => {
    expect(postepCiezaru([naStopniu(1, 2), naStopniu(2, 6)])).toMatchObject([{ od: 6, do: 2 }]);
  });
});

describe('postęp bez hantli', () => {
  const cwiczenie = (
    id: string,
    nazwa: string,
    ile: number[],
    reszta: { stopien?: number; rodzaj?: Rodzaj; opor?: Opor; kg?: number } = {},
  ) => {
    const { stopien, rodzaj = 'powtorzenia', opor, kg = null } = reszta;
    return {
      cwiczenieId: id,
      nazwa,
      rodzaj,
      ...(stopien && { stopien }),
      serie: ile.map((n) => ({ ile: n, kg, ...(opor && { opor }) })),
    };
  };
  const sesje = (...cwiczenia: ReturnType<typeof cwiczenie>[]) =>
    cwiczenia.map((c) => ({ cwiczenia: [c] }));

  test('porównuje najlepszą serię z pierwszego i ostatniego treningu', () => {
    const wynik = postepBezHantli(
      sesje(
        cwiczenie('moje', 'Moje pompki', [14, 12, 11]),
        cwiczenie('moje', 'Moje pompki', [20]),
        cwiczenie('moje', 'Moje', [7, 8]),
      ),
    );
    expect(wynik).toEqual([
      { id: 'moje', nazwa: 'Moje pompki', rodzaj: 'powtorzenia', od: 8, do: 14 },
    ]);
  });

  test('po awansie liczy tylko obecny stopień, a wyniki sprzed ścieżki pomija', () => {
    const wynik = postepBezHantli(
      sesje(
        cwiczenie('pompki', 'Pompki na kolanach', [11, 9], { stopien: 2 }),
        cwiczenie('pompki', 'Pompki na kolanach', [8, 8], { stopien: 2 }),
        cwiczenie('pompki', 'Pompki przy blacie', [12, 12], { stopien: 1 }),
        cwiczenie('pompki', 'Pompki', [15]),
      ),
    );
    expect(wynik).toEqual([
      {
        id: 'pompki',
        nazwa: 'Pompki na kolanach',
        rodzaj: 'powtorzenia',
        stopien: 2,
        od: 8,
        do: 11,
      },
    ]);
  });

  test('ćwiczenie na czas zachowuje rodzaj, a ostatnio robione jest pierwsze', () => {
    const deska = (ile: number) =>
      cwiczenie('deska', 'Deska na kolanach', [ile], { stopien: 1, rodzaj: 'czas' });
    expect(postepBezHantli(sesje(deska(35), cwiczenie('moje', 'Moje', [9]), deska(20)))).toEqual([
      { id: 'deska', nazwa: 'Deska na kolanach', rodzaj: 'czas', stopien: 1, od: 20, do: 35 },
      { id: 'moje', nazwa: 'Moje', rodzaj: 'powtorzenia', od: 9, do: 9 },
    ]);
  });

  test('pomija hantle i ćwiczenia bez zrobionej serii', () => {
    const wynik = postepBezHantli(
      sesje(
        cwiczenie('przysiad-z-hantlami', 'Przysiad z hantlami', [12], { stopien: 1, kg: 2 }),
        cwiczenie('deska', 'Deska', [], { rodzaj: 'czas' }),
      ),
    );
    expect(wynik).toEqual([]);
  });

  test('z gumą porównuje tylko serie z tą samą gumą', () => {
    const wioslowanie = (ile: number, opor: Opor) =>
      cwiczenie('wioslowanie-guma', 'Wiosłowanie gumą', [ile], { stopien: 1, opor });
    const wlasne = (ile: number, opor: Opor) => cwiczenie('moje', 'Moje z gumą', [ile], { opor });
    const wynik = postepBezHantli(
      sesje(
        // Na pierwszym stopniu jest lekka guma, więc seria z mocną się nie liczy.
        wioslowanie(5, 'mocna'),
        wioslowanie(12, 'lekka'),
        wioslowanie(9, 'lekka'),
        wlasne(10, 'srednia'),
        wlasne(8, 'srednia'),
        wlasne(15, 'lekka'),
      ),
    );
    expect(wynik.map((p) => [p.id, p.od, p.do])).toEqual([
      ['wioslowanie-guma', 9, 12],
      ['moje', 8, 10],
    ]);
  });
});

describe('objętość', () => {
  const cwiczenie = (
    hantle: 0 | 1 | 2,
    serie: { ile: number; kg: number | null }[],
    rodzaj: 'powtorzenia' | 'czas' = 'powtorzenia',
  ) => ({ rodzaj, hantle, serie });

  test('liczy oba hantle i każdą serię z jej ciężarem', () => {
    const przysiad = cwiczenie(2, [
      { ile: 12, kg: 5 },
      { ile: 10, kg: 6 },
    ]);
    const most = cwiczenie(1, [{ ile: 12, kg: 8 }]);
    // 12 × 2 × 5 + 10 × 2 × 6 + 12 × 8
    expect(objetosc({ cwiczenia: [przysiad, most] })).toBe(336);
  });

  test('bez ciężaru, bez serii i w ćwiczeniu na czas wynosi zero', () => {
    const cwiczenia = [
      cwiczenie(0, [{ ile: 10, kg: null }]),
      cwiczenie(2, []),
      cwiczenie(1, [{ ile: 30, kg: 5 }], 'czas'),
    ];
    expect(objetosc({ cwiczenia })).toBe(0);
  });
});
