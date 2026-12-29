import { afterAll, describe, expect, test, vi } from 'vitest';
import {
  bezTreninguWPlanie,
  dataDnia,
  dniTygodnia,
  doWypelnienia,
  gotoweSzablony,
  poniedzialek,
  przesunTydzien,
  seriaTygodni,
  wydarzenie,
  zDniem,
  zPlanu,
  zrobione,
  zTygodniem,
  type DniPlanu,
  type PozycjaPlanu,
} from './plan';
import { CORE_20, GORA_PUSH, NOGI_I_POSLADKI, TRENINGI, type Trening } from './treningi';

// Zmiana czasu jest tylko w niektórych strefach. Tu, a nie w beforeAll, bo tabele testów mają daty.
vi.stubEnv('TZ', 'Europe/Warsaw');
afterAll(() => vi.unstubAllEnvs());

const NOGI: PozycjaPlanu = { treningId: 'nogi-i-posladki', nazwa: 'Nogi i pośladki' };
const GORA: PozycjaPlanu = { treningId: 'gora-push', nazwa: 'Góra – push' };
const CORE: PozycjaPlanu = { treningId: 'core-20', nazwa: 'Core 20', godzina: '18:00' };

// Tydzień od poniedziałku 28 grudnia 2026 do niedzieli 3 stycznia 2027.
const TYDZIEN = '2026-12-28';
const DNI: DniPlanu = [NOGI, null, CORE, null, GORA, null, null];
const PLAN = [{ poniedzialek: TYDZIEN, dni: DNI }];

const sesja = (treningId: string, ...data: [number, number, number, number]) => ({
  treningId,
  poczatek: new Date(...data).toISOString(),
});

test('strefa czasowa w testach działa', () => {
  expect(new Date(2026, 6, 1).getTimezoneOffset()).toBe(-120);
});

test.each([
  ['poniedziałek o północy', new Date(2026, 11, 28, 0, 0), '2026-12-28'],
  ['niedziela tuż przed północą', new Date(2027, 0, 3, 23, 59), '2026-12-28'],
  ['następny poniedziałek', new Date(2027, 0, 4, 0, 0), '2027-01-04'],
  ['niedziela zmiany czasu', new Date(2026, 2, 29, 12, 0), '2026-03-23'],
])('tydzień zaczyna się w poniedziałek: %s', (_, data, wynik) => {
  expect(poniedzialek(data)).toBe(wynik);
});

test('tygodnie przesuwają się przez nowy rok i zmianę czasu', () => {
  expect(przesunTydzien('2026-12-28', 1)).toBe('2027-01-04');
  expect(przesunTydzien('2027-01-04', -1)).toBe('2026-12-28');
  expect(przesunTydzien('2026-03-23', 1)).toBe('2026-03-30');
  expect(przesunTydzien('2026-10-19', 1)).toBe('2026-10-26');
  expect(dataDnia('2026-12-28', 6)).toEqual(new Date(2027, 0, 3));
});

test('dzień planu da się ustawić i usunąć, a pusty tydzień znika', () => {
  const jeden = zDniem([], TYDZIEN, 2, CORE);
  expect(dniTygodnia(jeden, TYDZIEN)).toEqual([null, null, CORE, null, null, null, null]);
  const dwa = zDniem(jeden, TYDZIEN, 4, GORA);
  expect(dniTygodnia(dwa, TYDZIEN)[2]).toEqual(CORE);
  expect(dniTygodnia(dwa, '2027-01-04')).toEqual([null, null, null, null, null, null, null]);
  expect(zDniem(jeden, TYDZIEN, 2, null)).toEqual([]);
});

test('wypełnienie tygodnia zastępuje go w całości, a innych nie rusza', () => {
  const inny = { poniedzialek: '2026-12-21', dni: DNI };
  const nowe: DniPlanu = [null, GORA, null, null, null, null, null];
  expect(zTygodniem([inny, ...PLAN], TYDZIEN, nowe)).toEqual([
    inny,
    { poniedzialek: TYDZIEN, dni: nowe },
  ]);
});

test('trening zalicza się w dowolnym dniu tego samego tygodnia', () => {
  const wynik = (...s: ReturnType<typeof sesja>[]) => zrobione(PLAN[0]!, s);
  expect(wynik(sesja('core-20', 2026, 11, 31, 9))[2]).toBe(true);
  expect(wynik(sesja('core-20', 2027, 0, 3, 23))[2]).toBe(true);
  expect(wynik(sesja('core-20', 2027, 0, 4, 0))[2]).toBe(false);
  expect(wynik(sesja('core-20', 2026, 11, 27, 23))[2]).toBe(false);
  expect(wynik(sesja('plecy-z-guma', 2026, 11, 30, 9))).not.toContain(true);
});

test('jedna sesja zalicza jeden trening, najpierw ten z jej dnia', () => {
  const tydzien = { poniedzialek: TYDZIEN, dni: [CORE, null, null, CORE, null, null, null] };
  const czwartek = sesja('core-20', 2026, 11, 31, 9);
  const piatek = sesja('core-20', 2027, 0, 1, 9);
  expect(zrobione(tydzien, [czwartek]).flatMap((z, i) => (z ? [i] : []))).toEqual([3]);
  expect(zrobione(tydzien, [piatek]).flatMap((z, i) => (z ? [i] : []))).toEqual([0]);
  expect(zrobione(tydzien, [piatek, czwartek]).flatMap((z, i) => (z ? [i] : []))).toEqual([0, 3]);
});

test('Start: dzisiejszy, potem zaległy, potem najbliższy, a po całym planie nic', () => {
  const nogi = sesja('nogi-i-posladki', 2026, 11, 28, 9);
  const core = sesja('core-20', 2026, 11, 30, 9);
  const gora = sesja('gora-push', 2027, 0, 1, 9);
  const co = (dzis: Date, ...s: ReturnType<typeof sesja>[]) => {
    const z = zPlanu(PLAN, TRENINGI, s, dzis);
    return z && [z.trening.id, z.kiedy, z.dzien];
  };
  const sroda = new Date(2026, 11, 30, 7);
  const czwartek = new Date(2026, 11, 31, 7);
  expect(co(sroda)).toEqual(['core-20', 'dzis', 2]);
  expect(co(sroda, core)).toEqual(['nogi-i-posladki', 'zalegly', 0]);
  expect(co(czwartek, nogi)).toEqual(['core-20', 'zalegly', 2]);
  expect(co(czwartek, core, nogi)).toEqual(['gora-push', 'najblizszy', 4]);
  expect(co(czwartek, gora, core, nogi)).toBeNull();
  expect(co(new Date(2027, 0, 4, 7))).toBeNull();
});

const WLASNY: Trening = { ...CORE_20, id: 'wlasny-1', nazwa: 'Poranny' };
const PORANNY: PozycjaPlanu = { treningId: 'wlasny-1', nazwa: 'Poranny' };

test('usunięty trening znika z planu i szablonów, a zrobiony i miniony zostaje', () => {
  const dni: DniPlanu = [PORANNY, null, PORANNY, CORE, null, null, null];
  const samPoranny: DniPlanu = [PORANNY, null, null, null, null, null, null];
  const po = bezTreninguWPlanie(
    {
      plan: [
        { poniedzialek: '2026-12-21', dni },
        { poniedzialek: TYDZIEN, dni },
        { poniedzialek: '2027-01-04', dni: samPoranny },
      ],
      szablony: [
        { id: 'a', nazwa: 'Mój', dni },
        { id: 'b', nazwa: 'Sam poranny', dni: samPoranny },
      ],
      sesje: [sesja('wlasny-1', 2026, 11, 28, 9)],
    },
    'wlasny-1',
    new Date(2026, 11, 29),
  );
  expect(po.plan).toEqual([
    { poniedzialek: '2026-12-21', dni },
    { poniedzialek: TYDZIEN, dni: [PORANNY, null, null, CORE, null, null, null] },
  ]);
  expect(po.szablony).toEqual([
    { id: 'a', nazwa: 'Mój', dni: [null, null, null, CORE, null, null, null] },
  ]);
});

test('kopiowany tydzień pomija treningi, których już nie ma, i bierze obecne nazwy', () => {
  const treningi = [{ ...CORE_20, nazwa: 'Core po mojemu' }, GORA_PUSH, NOGI_I_POSLADKI];
  expect(doWypelnienia([PORANNY, null, CORE, null, null, null, null], treningi)).toEqual([
    null,
    null,
    { treningId: 'core-20', nazwa: 'Core po mojemu', godzina: '18:00' },
    null,
    null,
    null,
    null,
  ]);
  expect(doWypelnienia([PORANNY, null, null, null, null, null, null], [WLASNY])[0]).toEqual(
    PORANNY,
  );
});

const A: PozycjaPlanu = { treningId: 'cale-cialo-z-hantlami', nazwa: 'Całe ciało A' };
const B: PozycjaPlanu = { treningId: 'cale-cialo-b', nazwa: 'Całe ciało B' };
const PUSTY: DniPlanu = [null, null, null, null, null, null, null];

test('gotowe szablony mają 3 i 4 istniejące treningi', () => {
  const uklad = gotoweSzablony(PUSTY).map((s) =>
    doWypelnienia(s.dni, TRENINGI).map((p) => p?.nazwa ?? '-'),
  );
  expect(uklad).toEqual([
    ['Całe ciało A', '-', 'Całe ciało B', '-', 'Całe ciało A', '-', '-'],
    ['Nogi i pośladki', 'Góra – push', '-', 'Całe ciało A', '-', 'Plecy z gumą', '-'],
  ]);
});

test.each<[string, DniPlanu, string]>([
  ['A–B–A', [A, null, B, null, A, null, null], 'BAB'],
  ['B–A–B', [B, null, A, null, B, null, null], 'ABA'],
  ['trzy razy A, jak w dawnym szablonie', [A, null, A, null, A, null, null], 'BAB'],
  ['po ostatnim A jeszcze inny trening', [B, null, A, null, null, CORE, null], 'BAB'],
  ['A tylko w niedzielę', [null, null, null, null, null, null, A], 'BAB'],
  ['same inne treningi', DNI, 'ABA'],
])('„3 treningi” po tygodniu: %s', (_, poprzedni, litery) => {
  const nazwy = { A: 'cale-cialo-z-hantlami', B: 'cale-cialo-b' };
  const [pon, sr, pt] = [...litery].map((l) => nazwy[l as 'A' | 'B']);
  const [trzy, cztery] = gotoweSzablony(poprzedni);
  expect(trzy?.dni.map((p) => p?.treningId)).toEqual([
    pon,
    undefined,
    sr,
    undefined,
    pt,
    undefined,
    undefined,
  ]);
  expect(cztery).toEqual(gotoweSzablony(PUSTY)[1]);
});

test('wydarzenie kalendarza ma godzinę z telefonu, długość treningu i przypomnienie', () => {
  const teraz = new Date(Date.UTC(2026, 11, 28, 12, 0, 0));
  const tekst = wydarzenie(
    { ...CORE_20, nazwa: 'Core, brzuch; plecy' },
    new Date(2026, 11, 30, 18, 0),
    20,
    teraz,
  );
  const linie = tekst.split('\r\n');
  expect(linie[0]).toBe('BEGIN:VCALENDAR');
  expect(linie).toContain('DTSTAMP:20261228T120000Z');
  // Zimą 18:00 w Warszawie to 17:00 UTC.
  expect(linie).toContain('DTSTART:20261230T170000Z');
  expect(linie).toContain('DTEND:20261230T172000Z');
  expect(linie).toContain('SUMMARY:Trening: Core\\, brzuch\\; plecy');
  expect(linie).toContain('TRIGGER:-PT15M');
  expect(tekst.endsWith('END:VCALENDAR\r\n')).toBe(true);
  // Latem ta sama godzina to 16:00 UTC.
  expect(wydarzenie(CORE_20, new Date(2026, 6, 1, 18, 0), 20, teraz)).toContain(
    'DTSTART:20260701T160000Z',
  );
});

describe('seria tygodni', () => {
  // Poniedziałki: 14, 21 i 28 grudnia 2026 oraz 4 stycznia 2027.
  const tydzien = (data: string) => ({
    poniedzialek: data,
    dni: [NOGI, null, null, GORA, null, null, null],
  });
  const caly = (rok: number, miesiac: number, dzien: number) => [
    sesja('nogi-i-posladki', rok, miesiac, dzien, 18),
    sesja('gora-push', rok, miesiac, dzien + 3, 18),
  ];
  const GRUDZIEN_14 = caly(2026, 11, 14);
  const GRUDZIEN_21 = caly(2026, 11, 21);
  const GRUDZIEN_28 = caly(2026, 11, 28);
  const SRODA_6_STYCZNIA = new Date(2027, 0, 6, 12);
  const PLAN_4 = ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04'].map(tydzien);

  test('bez planu i bez sesji wynosi zero', () => {
    expect(seriaTygodni([], [], SRODA_6_STYCZNIA)).toBe(0);
    expect(seriaTygodni([], GRUDZIEN_28, SRODA_6_STYCZNIA)).toBe(0);
  });

  test('liczy całe tygodnie przez nowy rok, a trwający jej nie zeruje', () => {
    const sesje = [...GRUDZIEN_14, ...GRUDZIEN_21, ...GRUDZIEN_28];
    expect(seriaTygodni(PLAN_4, sesje, SRODA_6_STYCZNIA)).toBe(3);
  });

  test('trwający tydzień dolicza się po wykonaniu całego planu', () => {
    const sesje = [...GRUDZIEN_28, sesja('nogi-i-posladki', 2027, 0, 4, 18)];
    expect(seriaTygodni(PLAN_4, sesje, SRODA_6_STYCZNIA)).toBe(1);
    sesje.push(sesja('gora-push', 2027, 0, 6, 9));
    expect(seriaTygodni(PLAN_4, sesje, SRODA_6_STYCZNIA)).toBe(2);
  });

  test('niepełny miniony tydzień przerywa serię', () => {
    const sesje = [...GRUDZIEN_14, ...GRUDZIEN_21.slice(0, 1), ...GRUDZIEN_28];
    expect(seriaTygodni(PLAN_4, sesje, SRODA_6_STYCZNIA)).toBe(1);
    expect(seriaTygodni(PLAN_4, GRUDZIEN_21, SRODA_6_STYCZNIA)).toBe(0);
  });

  test('tydzień bez planu niczego nie zmienia', () => {
    const plan = [tydzien('2026-12-14'), tydzien('2026-12-28')];
    const sesje = [...GRUDZIEN_14, ...GRUDZIEN_28];
    expect(seriaTygodni(plan, sesje, SRODA_6_STYCZNIA)).toBe(2);
  });

  test('przyszłe tygodnie się nie liczą, a kolejność w planie nie ma znaczenia', () => {
    const plan = [tydzien('2027-01-11'), ...PLAN_4.toReversed()];
    const sesje = [...GRUDZIEN_21, ...GRUDZIEN_28];
    expect(seriaTygodni(plan, sesje, SRODA_6_STYCZNIA)).toBe(2);
  });
});
