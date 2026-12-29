import { afterAll, describe, expect, test, vi } from 'vitest';
import type { PozycjaPlanu } from './plan';
import { ostatnieTygodnie, postepCiezaru, tenTydzien } from './postepy';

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
});
