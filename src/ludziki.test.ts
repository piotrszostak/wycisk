import { describe, expect, test } from 'vitest';
import { linieMiejsc, LUDZIKI, szkielet, type Miejsce, type Punkt } from './ludziki';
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

  test.each(['przysiad-w-wykroku', 'przysiad-bulgarski', 'przysiad-bulgarski-z-hantlami'])(
    '%s: stopy stoją w miejscu, a biodra jadą pionowo',
    (id) => {
      const start = ulozenie(id, 0);
      for (const u of wRuchu(id)) {
        for (const i of [0, 1] as const) {
          expect(odleglosc(u.nogi[i][2], start.nogi[i][2])).toBeLessThan(1);
          expect(odleglosc(u.palce[i], start.palce[i])).toBeLessThan(1);
        }
        expect(Math.abs(u.tulow[0][0] - start.tulow[0][0])).toBeLessThan(1);
      }
      expect(ulozenie(id, 1).tulow[0][1] - start.tulow[0][1]).toBeGreaterThan(20);
    },
  );

  test('przysiad w wykroku: na dole tylne kolano jest tuż nad podłogą', () => {
    expect(ulozenie('przysiad-w-wykroku', 1).nogi[1][1][1]).toBeGreaterThan(166);
    for (const u of wRuchu('przysiad-w-wykroku')) expect(u.nogi[1][1][1]).toBeLessThan(173);
  });

  test.each(['przysiad-bulgarski', 'przysiad-bulgarski-z-hantlami'])(
    '%s: tylna stopa leży na krześle, a kolano nie schodzi do podłogi',
    (id) => {
      const [brzeg, siedzisko] = LUDZIKI[id]?.krzeslo ?? [0, 0];
      for (const { nogi, palce } of wRuchu(id)) {
        expect(nogi[0][2][1] - nogi[1][2][1]).toBeGreaterThan(30);
        expect(palce[1][0]).toBeLessThan(brzeg);
        expect(siedzisko - palce[1][1]).toBeGreaterThan(5);
        expect(siedzisko - palce[1][1]).toBeLessThan(12);
        expect(nogi[1][1][1]).toBeLessThan(169);
      }
      const [biodro, kolano] = ulozenie(id, 1).nogi[0];
      expect(Math.abs(biodro[1] - kolano[1])).toBeLessThan(8);
    },
  );

  test.each(['deska-bokiem-na-kolanach', 'deska-bokiem', 'deska-bokiem-z-noga'])(
    '%s: ciało w linii, a łokieć pod barkiem',
    (id) => {
      for (const u of wRuchu(id)) {
        expect(u.wBiodrze(1)).toBeGreaterThan(172);
        if (id !== 'deska-bokiem-na-kolanach') expect(u.wKolanie(1)).toBeGreaterThan(172);
        const [bark, lokiec] = u.rece[1];
        expect(Math.abs(bark[0] - lokiec[0])).toBeLessThan(3);
        expect(lokiec[1]).toBeGreaterThan(175);
      }
    },
  );

  test('deska bokiem na kolanach: kolana leżą na podłodze i są zgięte', () => {
    for (const u of wRuchu('deska-bokiem-na-kolanach'))
      for (const i of [0, 1] as const) {
        expect(u.nogi[i][1][1]).toBeGreaterThan(174);
        expect(u.wKolanie(i)).toBeLessThan(150);
      }
  });

  test('deska bokiem z nogą: unosi się tylko górna noga, prosta', () => {
    const start = ulozenie('deska-bokiem-z-noga', 0);
    for (const u of wRuchu('deska-bokiem-z-noga')) {
      expect(u.tulow).toEqual(start.tulow);
      expect(u.nogi[1]).toEqual(start.nogi[1]);
      expect(u.wKolanie(0)).toBeGreaterThan(165);
    }
    const stopa = ulozenie('deska-bokiem-z-noga', 1).nogi[0][2];
    expect(start.nogi[0][2][1] - stopa[1]).toBeGreaterThan(30);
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

  test.each([
    [1, 0, 1],
    [3, 1, 0],
  ] as const)(
    'wykroki w bok, poza %i: stojąca stopa się nie rusza, a kolano jest nad stopą, która robi krok',
    (poza, kroczaca, stojaca) => {
      const stoi = ulozenie('wykroki-w-bok', 0);
      const wykrok = ulozenie('wykroki-w-bok', poza);
      expect(odleglosc(stoi.palce[stojaca], wykrok.palce[stojaca])).toBeLessThan(1);
      expect(odleglosc(stoi.palce[kroczaca], wykrok.palce[kroczaca])).toBeGreaterThan(50);
      const [, kolano, stopa] = wykrok.nogi[kroczaca];
      expect(Math.abs(kolano[0] - stopa[0])).toBeLessThan(6);
      expect(wykrok.wKolanie(stojaca)).toBeGreaterThan(165);
    },
  );

  test('wiosłowanie gumą: tułów stoi prosto, a na końcu dłonie są przy pasie', () => {
    const start = ulozenie('wioslowanie-guma', 0);
    for (const { tulow } of wRuchu('wioslowanie-guma')) {
      expect(odleglosc(tulow[1], start.tulow[1])).toBeLessThan(1);
      expect(Math.abs(tulow[1][0] - tulow[0][0])).toBeLessThan(3);
    }
    expect(kat(...start.rece[0])).toBeGreaterThan(150);
    const [, lokiec, dlon] = ulozenie('wioslowanie-guma', 1).rece[0];
    expect(dlon[0] - start.tulow[0][0]).toBeLessThan(20);
    expect(lokiec[0]).toBeLessThan(start.tulow[1][0]);
  });

  // Tułów ma na ekranie 7 grubości, głowa promień 12 i taki sam obrys, a ściana grubość 4.
  test.each(['krzeselko-przy-scianie', 'krzeselko-wysokie', 'krzeselko-z-marszem'])(
    '%s: plecy są przy ścianie, a głowa w nią nie wchodzi',
    (id) => {
      const brzegSciany = (LUDZIKI[id]?.sciana ?? 0) + 2;
      for (const { tulow, glowa } of wRuchu(id)) {
        for (const p of tulow) {
          expect(p[0] - 3.5 - brzegSciany).toBeGreaterThan(0);
          expect(p[0] - 3.5 - brzegSciany).toBeLessThan(6);
        }
        expect(glowa[0] - 15.5 - brzegSciany).toBeGreaterThan(1);
      }
    },
  );

  test.each(['wyciskanie-nad-glowe', 'wyciskanie-nad-glowe-oburacz'])(
    '%s: na górze ręce są prawie proste',
    (id) => {
      const { rece } = ulozenie(id, 1);
      for (const reka of rece) {
        expect(kat(...reka)).toBeGreaterThan(155);
        expect(kat(...reka)).toBeLessThan(175);
      }
    },
  );

  // Z obrysem hantel ma na ekranie 23 × 13, a głowa promień 15,5.
  test('wyciskanie nad głowę oburącz: hantel mija głowę, a nie przez nią przechodzi', () => {
    for (const { rece, glowa } of wRuchu('wyciskanie-nad-glowe-oburacz')) {
      const dlon = rece[0][2];
      const wBok = Math.max(0, Math.abs(dlon[0] - glowa[0]) - 11.5);
      const wPionie = Math.max(0, Math.abs(dlon[1] - glowa[1]) - 6.5);
      expect(Math.hypot(wBok, wPionie)).toBeGreaterThan(15.5);
    }
  });

  test('krążenia barków: krążą same barki, a dół tułowia i głowa stoją', () => {
    const ruch = wRuchu('rozgrzewka-barki');
    for (const { tulow, plecy, glowa } of ruch) {
      expect(plecy).toEqual([100, 72]);
      expect(tulow[0]).toEqual([100, 102]);
      expect(glowa).toEqual([100, 26]);
    }
    const x = ruch.map((u) => u.tulow[1][0]);
    const y = ruch.map((u) => u.tulow[1][1]);
    expect(Math.max(...x) - Math.min(...x)).toBeGreaterThan(10);
    expect(Math.max(...y) - Math.min(...y)).toBeGreaterThan(8);
  });
});

describe('miejsca na ciele', () => {
  /** Punkty zaokrąglone do 0,1, linia po linii. */
  const linie = (id: string, faza: number, ...miejsca: Miejsce[]) =>
    linieMiejsc(ulozenie(id, faza), miejsca).map((l) =>
      l.map((p) => p.map((n) => Math.round(n * 10) / 10)),
    );

  test.each<[Miejsce, number[][][]]>([
    [
      'biodra',
      [
        [
          [72, 146],
          [72, 146],
        ],
      ],
    ],
    [
      'tulow',
      [
        [
          [72, 146],
          [100, 102],
        ],
      ],
    ],
    [
      'brzuch',
      [
        [
          [79, 135],
          [86, 124],
        ],
      ],
    ],
    [
      'dol-plecow',
      [
        [
          [72, 146],
          [83.2, 128.4],
        ],
      ],
    ],
    [
      'klatka',
      [
        [
          [90.2, 117.4],
          [98.6, 104.2],
        ],
      ],
    ],
    [
      'stopy',
      [
        [
          [100, 180],
          [110, 180],
        ],
        [
          [100, 180],
          [110, 180],
        ],
      ],
    ],
    [
      'piety',
      [
        [
          [100, 180],
          [100, 180],
        ],
        [
          [100, 180],
          [100, 180],
        ],
      ],
    ],
    [
      'dlonie',
      [
        [
          [152, 104],
          [152, 104],
        ],
        [
          [152, 104],
          [152, 104],
        ],
      ],
    ],
  ])('przysiad na dole: %s', (miejsce, oczekiwane) => {
    expect(linie('przysiad', 1, miejsce)).toEqual(oczekiwane);
  });

  test('kilka miejsc naraz daje linie po kolei, a brak miejsc żadnej', () => {
    expect(linie('przysiad', 1, 'biodra', 'tulow')).toEqual([
      [
        [72, 146],
        [72, 146],
      ],
      [
        [72, 146],
        [100, 102],
      ],
    ]);
    expect(linie('przysiad', 1)).toEqual([]);
  });

  test('kolana, uda, łokcie i ręce leżą na stawach obu stron', () => {
    // Pompki na kolanach mają kolana podane wprost.
    expect(linie('pompki-na-kolanach', 0, 'kolana')).toEqual([
      [
        [60, 176],
        [60, 176],
      ],
      [
        [60, 176],
        [60, 176],
      ],
    ]);
    expect(linie('pompki-na-kolanach', 0, 'uda')).toEqual([
      [
        [99, 169],
        [60, 176],
      ],
      [
        [99, 169],
        [60, 176],
      ],
    ]);
    // Wyciskanie nad głowę ma podane łokcie i jest pomniejszone do 0,85.
    expect(linie('wyciskanie-nad-glowe', 0, 'lokcie')).toEqual([
      [
        [120.4, 83.7],
        [120.4, 83.7],
      ],
      [
        [79.6, 83.7],
        [79.6, 83.7],
      ],
    ]);
    const rece = linie('wyciskanie-nad-glowe', 0, 'rece');
    expect(rece.map((r) => r.slice(1))).toEqual([
      [
        [120.4, 83.7],
        [130.6, 63.3],
      ],
      [
        [79.6, 83.7],
        [69.4, 63.3],
      ],
    ]);
  });

  test('znak rusza się razem z ciałem', () => {
    expect(linie('przysiad', 0, 'biodra')[0]?.[0]).toEqual([100, 102]);
    expect(linie('przysiad', 0.5, 'biodra')[0]?.[0]).toEqual([86, 124]);
  });

  test.each([1, 3])(
    'wykrok, faza %d: przednia noga i tylne kolano także po zmianie strony',
    (f) => {
      expect(linie('wykroki-naprzemienne', f, 'przednia-stopa')).toEqual([
        [
          [128, 180],
          [138, 180],
        ],
      ]);
      expect(linie('wykroki-naprzemienne', f, 'przednia-pieta')).toEqual([
        [
          [128, 180],
          [128, 180],
        ],
      ]);
      expect(linie('wykroki-naprzemienne', f, 'tylne-kolano')).toEqual([
        [
          [85, 171],
          [85, 171],
        ],
      ]);
      const [noga] = linie('wykroki-naprzemienne', f, 'przednia-noga');
      expect(noga).toHaveLength(4);
      expect(noga?.[0]).toEqual([86, 131]);
      expect(noga?.slice(2)).toEqual([
        [128, 180],
        [138, 180],
      ]);
    },
  );

  test.each([1, 3])('martwy robak, faza %d: prostowana noga i opuszczana ręka', (f) => {
    const [noga, reka, ...reszta] = linie('martwy-robak', f, 'prostowana-noga', 'opuszczana-reka');
    expect(reszta).toEqual([]);
    expect(noga).toHaveLength(3);
    expect([noga?.[0], noga?.[2]]).toEqual([
      [112, 168],
      [189, 160],
    ]);
    expect(reka).toHaveLength(3);
    expect([reka?.[0], reka?.[2]]).toEqual([
      [60, 168],
      [9, 150],
    ]);
  });
});
