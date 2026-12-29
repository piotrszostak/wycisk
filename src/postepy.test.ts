import { afterAll, describe, expect, test, vi } from 'vitest';
import type { PozycjaPlanu } from './plan';
import { tenTydzien } from './postepy';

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
