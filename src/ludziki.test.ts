import { describe, expect, test } from 'vitest';
import { LUDZIKI, szkielet, type Punkt } from './ludziki';
import { SCIEZKI } from './sciezki';
import { TRENINGI } from './treningi';

const odleglosc = (a: Punkt, b: Punkt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Kąt w stawie `b` w stopniach; 180 to linia prosta. */
function kat(a: Punkt, b: Punkt, c: Punkt): number {
  const [ux, uy, vx, vy] = [a[0] - b[0], a[1] - b[1], c[0] - b[0], c[1] - b[1]];
  const cosinus = (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy));
  return (Math.acos(Math.max(-1, Math.min(1, cosinus))) * 180) / Math.PI;
}

function ulozenie(id: string, faza: number) {
  const ludzik = LUDZIKI[id];
  if (!ludzik) throw new Error(`Brak ludzika: ${id}`);
  const s = szkielet(ludzik, faza);
  const wBiodrze = (i: 0 | 1) => kat(s.tulow[1], s.tulow[0], s.nogi[i][1]);
  const wKolanie = (i: 0 | 1) => kat(...s.nogi[i]);
  return { ...s, wBiodrze, wKolanie };
}

/** Ułożenia w całym ruchu, co jedną dziesiątą drogi między pozami. */
function wRuchu(id: string) {
  const ile = (LUDZIKI[id]?.pozy.length ?? 0) * 10;
  return Array.from({ length: ile }, (_, i) => ulozenie(id, i / 10));
}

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

describe('ruch zgadza się z opisem ćwiczenia', () => {
  test.each(['deska', 'pompki', 'pompki-przy-blacie'])('%s: ciało w linii', (id) => {
    for (const u of wRuchu(id)) {
      expect(u.wBiodrze(0)).toBeGreaterThan(172);
      expect(u.wKolanie(0)).toBeGreaterThan(172);
    }
  });

  test.each(['most-biodrowy', 'most-biodrowy-z-hantlem', 'most-na-jednej-nodze'])(
    '%s: na górze kolana, biodra i barki są w linii',
    (id) => {
      const u = ulozenie(id, 1);
      expect(u.wBiodrze(0)).toBeGreaterThan(174);
      expect(u.wBiodrze(1)).toBeGreaterThan(174);
    },
  );

  test.each(['martwy-ciag-z-hantlami', 'martwy-ciag-z-guma'])(
    '%s: kolana prawie stoją w miejscu',
    (id) => {
      const katy = wRuchu(id).map((u) => u.wKolanie(0));
      expect(Math.max(...katy) - Math.min(...katy)).toBeLessThan(10);
      expect(ulozenie(id, 1).wBiodrze(0)).toBeLessThan(100);
    },
  );

  test.each([
    ['wykroki-naprzemienne', 1],
    ['wykroki-w-tyl', 0],
    ['wykroki-w-tyl-z-hantlami', 0],
  ] as const)('%s: rusza się tylko noga, która robi krok', (id, stojaca) => {
    const stoi = ulozenie(id, 0);
    const wykrok = ulozenie(id, 1);
    expect(odleglosc(stoi.palce[stojaca], wykrok.palce[stojaca])).toBeLessThan(1);
    const kroczaca = stojaca === 0 ? 1 : 0;
    const krok = wykrok.palce[kroczaca][0] - stoi.palce[kroczaca][0];
    expect(Math.abs(krok)).toBeGreaterThan(60);
    expect(krok > 0).toBe(id === 'wykroki-naprzemienne');
  });

  test('wyciskanie na podłodze: na dole łokieć dotyka podłogi, a hantel jest nad nim', () => {
    const [, lokiec, dlon] = ulozenie('wyciskanie-na-podlodze', 0).rece[0];
    expect(lokiec[1]).toBeGreaterThan(177);
    expect(Math.abs(lokiec[0] - dlon[0])).toBeLessThan(4);
  });

  test('pompki przy blacie: ręce nie przechodzą przez blat', () => {
    const blat = LUDZIKI['pompki-przy-blacie']?.blat;
    for (const { rece } of wRuchu('pompki-przy-blacie'))
      for (const p of rece[0]) expect(p[1]).toBeLessThan((blat?.[1] ?? 0) - 5);
  });

  test.each(['ptak-pies', 'ptak-pies-nogi'])('%s: noga najwyżej w linii pleców', (id) => {
    const { tulow, nogi } = ulozenie(id, 1);
    const [biodro, bark] = tulow;
    const stopa = id === 'ptak-pies' ? nogi[1][2] : nogi[0][2];
    const linia =
      biodro[1] + ((bark[1] - biodro[1]) / (bark[0] - biodro[0])) * (stopa[0] - biodro[0]);
    expect(Math.abs(stopa[1] - linia)).toBeLessThan(9);
  });

  test.each(['wspinaczka', 'wspinaczka-przy-blacie'])(
    '%s: jedna stopa zawsze stoi, biodra się nie ruszają, a kolano nie klęka',
    (id) => {
      const ruch = wRuchu(id);
      const start = ulozenie(id, 0);
      for (const u of ruch) {
        const stoja = ([0, 1] as const).filter((i) => odleglosc(u.palce[i], start.palce[i]) < 1);
        expect(stoja.length).toBeGreaterThan(0);
        expect(odleglosc(u.tulow[0], start.tulow[0])).toBeLessThan(1);
        for (const [, kolano] of u.nogi) expect(kolano[1]).toBeLessThanOrEqual(170);
      }
    },
  );

  test('rozciąganie gumy: ręce prawie proste przez cały ruch', () => {
    for (const u of wRuchu('rozciaganie-gumy')) expect(kat(...u.rece[0])).toBeGreaterThan(150);
  });

  test.each(['brzuszki', 'brzuszki-wolne'])('%s: dół pleców leży', (id) => {
    for (const u of wRuchu(id)) expect(u.plecy?.[1]).toBeGreaterThan(168);
  });

  test.each(['unoszenie-tulowia', 'unoszenie-tulowia-latwe', 'unoszenie-tulowia-rece-w-przod'])(
    '%s: ruch jest mały',
    (id) => {
      const uniesienie = ulozenie(id, 0).tulow[1][1] - ulozenie(id, 1).tulow[1][1];
      expect(uniesienie).toBeGreaterThan(8);
      expect(uniesienie).toBeLessThan(14);
    },
  );

  test('unoszenie nóg: lekko ugięte, a w trudniejszej wersji proste', () => {
    for (const u of wRuchu('unoszenie-nog')) {
      expect(u.wKolanie(0)).toBeGreaterThan(140);
      expect(u.wKolanie(0)).toBeLessThan(165);
    }
    for (const u of wRuchu('unoszenie-prostych-nog')) expect(u.wKolanie(0)).toBeGreaterThan(172);
  });
});
