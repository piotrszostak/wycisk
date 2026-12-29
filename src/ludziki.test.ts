import { expect, test } from 'vitest';
import { LUDZIKI, szkielet, type Punkt } from './ludziki';
import { SCIEZKI } from './sciezki';
import { TRENINGI } from './treningi';

const odleglosc = (a: Punkt, b: Punkt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('każde ćwiczenie i każdy stopień ma ludzika', () => {
  const stopnie = Object.values(SCIEZKI).flatMap((s) => s?.stopnie ?? []);
  for (const c of [...TRENINGI.flatMap((t) => t.cwiczenia), ...stopnie])
    expect(LUDZIKI[c.id], c.nazwa).toBeDefined();
});

test.each(Object.entries(LUDZIKI))(
  '%s: kończyny się nie rozciągają i mieszczą w kadrze',
  (_, l) => {
    for (let faza = 0; faza < l.pozy.length; faza += 0.1) {
      const s = szkielet(l, faza);
      for (const [bark, lokiec, dlon] of s.rece) {
        expect(odleglosc(bark, lokiec)).toBeLessThan(32);
        expect(odleglosc(lokiec, dlon)).toBeLessThan(32);
      }
      for (const [biodro, kolano, stopa] of s.nogi) {
        expect(odleglosc(biodro, kolano)).toBeLessThan(44);
        expect(odleglosc(kolano, stopa)).toBeLessThan(44);
      }
      for (const p of [s.glowa, ...s.rece.flat(), ...s.nogi.flat()]) {
        expect(Math.min(...p)).toBeGreaterThan(4);
        expect(Math.max(...p)).toBeLessThan(196);
        expect(p[1]).toBeLessThanOrEqual(182);
      }
    }
  },
);
