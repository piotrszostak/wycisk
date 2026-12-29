import { expect, test } from 'vitest';
import {
  bezCwiczenia,
  bezTreningu,
  bladCwiczenia,
  bladTreningu,
  dodaj,
  noweCwiczenie,
  nowyTrening,
  opisz,
  przesun,
  usun,
  wszystkieTreningi,
  zCwiczeniem,
  zmienDawke,
  zmieniony,
  zmienPrzerwe,
  zTreningiem,
} from './kreator';
import {
  CALE_CIALO_15,
  CORE_20,
  GORA_PUSH,
  NOGI_I_POSLADKI,
  PLECY_Z_GUMA,
  type Trening,
  type WlasneCwiczenie,
} from './treningi';

const PAJACYKI: WlasneCwiczenie = {
  id: 'wlasne-1',
  nazwa: 'Pajacyki',
  wskazowka: '',
  rodzaj: 'powtorzenia',
  serie: 3,
  ile: 10,
  hantle: 0,
  partia: 'Nogi',
};

const kolejnosc = (t: Trening) => t.cwiczenia.map((c) => c.nazwa);
const zCwiczen = (...cwiczenia: Trening['cwiczenia']): Trening => ({
  ...nowyTrening('wlasny-1'),
  nazwa: 'Poranny',
  cwiczenia,
});
const [przysiad, pompki] = CALE_CIALO_15.cwiczenia as [
  Trening['cwiczenia'][number],
  Trening['cwiczenia'][number],
];

test('zmieniony gotowy trening zajmuje miejsce oryginału, a własny jest na końcu', () => {
  const core = { ...CORE_20, nazwa: 'Core po mojemu' };
  const wlasny = zCwiczen(przysiad);
  expect(wszystkieTreningi({ treningi: [wlasny, core] }).map((t) => t.nazwa)).toEqual([
    'Całe ciało 15',
    'Całe ciało A',
    'Całe ciało B',
    'Nogi i pośladki',
    'Przysiady i wykroki',
    'Góra – push',
    'Plecy z gumą',
    'Core po mojemu',
    'Poranny',
  ]);
  expect(wszystkieTreningi({})).toHaveLength(8);
  expect([core, CORE_20, wlasny].map(zmieniony)).toEqual([true, false, false]);
});

test('zapis podmienia trening o tym samym id, a usunięcie przywraca oryginał', () => {
  const raz = zTreningiem({}, { ...CORE_20, nazwa: 'A' });
  const dwa = zTreningiem(raz, { ...CORE_20, nazwa: 'B' });
  expect(dwa.treningi?.map((t) => t.nazwa)).toEqual(['B']);
  expect(wszystkieTreningi(bezTreningu(dwa, 'core-20'))).toContain(CORE_20);
});

test('gotowy trening zapisany bez różnic zostaje oryginałem', () => {
  const przestawiony = przesun(przesun(CORE_20, 0, 1), 1, -1);
  expect(zTreningiem({}, przestawiony).treningi).toEqual([]);
});

test('przesuwanie zamienia sąsiadów, a na brzegach nic nie robi', () => {
  expect(kolejnosc(przesun(CALE_CIALO_15, 0, 1)).slice(0, 2)).toEqual([
    'Pompki na kolanach',
    'Przysiad',
  ]);
  expect(kolejnosc(przesun(CALE_CIALO_15, 0, -1))).toEqual(kolejnosc(CALE_CIALO_15));
  expect(kolejnosc(przesun(CALE_CIALO_15, 4, 1))).toEqual(kolejnosc(CALE_CIALO_15));
});

test('dodane ćwiczenia idą na koniec, a to samo nie wchodzi drugi raz', () => {
  expect(kolejnosc(dodaj(zCwiczen(przysiad), [pompki, przysiad]))).toEqual([
    'Przysiad',
    'Pompki na kolanach',
  ]);
  expect(kolejnosc(usun(zCwiczen(przysiad, pompki), 'przysiad'))).toEqual(['Pompki na kolanach']);
});

test('dodane własne ćwiczenie nie wnosi do treningu swojej partii', () => {
  expect(dodaj(zCwiczen(), [PAJACYKI]).cwiczenia[0]).not.toHaveProperty('partia');
});

test('serie, powtórzenia, sekundy i przerwa trzymają się zakresów', () => {
  const t = zCwiczen({ ...przysiad, serie: 10, ile: 99 }, { ...pompki, rodzaj: 'czas', ile: 5 });
  const wGore = zmienDawke(zmienDawke(t, 'przysiad', 'serie', 1), 'przysiad', 'ile', 1);
  expect(wGore.cwiczenia[0]).toMatchObject({ serie: 10, ile: 99 });
  expect(zmienDawke(t, 'przysiad', 'ile', -1).cwiczenia[0]?.ile).toBe(98);
  expect(zmienDawke(t, 'pompki-na-kolanach', 'ile', -1).cwiczenia[1]?.ile).toBe(5);
  expect(zmienDawke(t, 'pompki-na-kolanach', 'ile', 1).cwiczenia[1]?.ile).toBe(10);
  expect(zmienPrzerwe(t, 1).przerwa).toBe(50);
  expect(zmienPrzerwe({ ...t, przerwa: 0 }, -1).przerwa).toBe(0);
  expect(zmienPrzerwe({ ...t, przerwa: 180 }, 1).przerwa).toBe(180);
});

test('partia i sprzęt wynikają z ćwiczeń', () => {
  const opis = (...c: Trening['cwiczenia']) => {
    const { partia, sprzet } = opisz(zCwiczen(...c), [PAJACYKI]);
    return `${partia} · ${sprzet}`;
  };
  const zHantlami = NOGI_I_POSLADKI.cwiczenia[0]!;
  const zGuma = PLECY_Z_GUMA.cwiczenia[0]!;
  expect(opis(przysiad)).toBe('nogi · bez sprzętu');
  expect(opis(przysiad, PAJACYKI)).toBe('nogi · bez sprzętu');
  expect(opis(przysiad, pompki)).toBe('całe ciało · bez sprzętu');
  expect(opis(przysiad, zHantlami)).toBe('nogi · hantle');
  expect(opis(NOGI_I_POSLADKI.cwiczenia[3]!)).toBe('nogi · hantel');
  expect(opis(zHantlami, zGuma)).toBe('całe ciało · hantle i guma');
});

test('gotowy trening zachowuje swój opis, dopóki ma te same ćwiczenia', () => {
  // „Plecy z gumą” mają też ćwiczenie na nogi i na core, a i tak są treningiem góry.
  const inne = zmienDawke(przesun(PLECY_Z_GUMA, 0, 1), 'wioslowanie-guma', 'serie', 1);
  expect(opisz(inne, []).partia).toBe(PLECY_Z_GUMA.partia);
  expect(opisz(usun(GORA_PUSH, 'pompki'), []).partia).toBe('góra');
});

test('trening bez nazwy albo ćwiczeń ma błąd, a dobry go nie ma', () => {
  expect(bladTreningu({ ...zCwiczen(przysiad), nazwa: '  ' })).toEqual({ pole: 'nazwa' });
  expect(bladTreningu(zCwiczen())).toEqual({ pole: 'cwiczenia' });
  expect(bladTreningu(zCwiczen(przysiad))).toBeNull();
  expect(bladCwiczenia({ ...PAJACYKI, nazwa: ' ' })).toBe(true);
  expect(bladCwiczenia(PAJACYKI)).toBe(false);
});

test('zmiana własnego ćwiczenia wchodzi do treningów, ale zostawia ich serie i liczby', () => {
  const t = opisz(zCwiczen(przysiad, { ...PAJACYKI, serie: 5, ile: 20 }), [PAJACYKI]);
  const przed = zTreningiem(zCwiczeniem({}, PAJACYKI), t);
  const po = zCwiczeniem(przed, {
    ...PAJACYKI,
    nazwa: 'Pajacyki z hantlami',
    hantle: 2,
    partia: 'Góra',
  });
  expect(po.cwiczenia).toHaveLength(1);
  expect(po.treningi?.[0]).toMatchObject({ partia: 'całe ciało', sprzet: 'hantle' });
  expect(po.treningi?.[0]?.cwiczenia[1]).toMatchObject({
    nazwa: 'Pajacyki z hantlami',
    hantle: 2,
    serie: 5,
    ile: 20,
  });
});

test('zmiana powtórzeń na czas bierze liczbę z ćwiczenia, a zdjęcie gumy ją usuwa', () => {
  const zGuma: WlasneCwiczenie = { ...PAJACYKI, guma: true };
  const przed = zTreningiem(zCwiczeniem({}, zGuma), zCwiczen({ ...zGuma, serie: 5, ile: 20 }));
  const po = zCwiczeniem(przed, { ...PAJACYKI, rodzaj: 'czas', ile: 30 });
  const c = po.treningi?.[0]?.cwiczenia[0];
  expect(c).toMatchObject({ rodzaj: 'czas', serie: 5, ile: 30 });
  expect(c).not.toHaveProperty('guma');
});

test('własnego ćwiczenia nie da się usunąć, gdy jest w treningu', () => {
  const zapis = zTreningiem(zCwiczeniem({}, PAJACYKI), zCwiczen(PAJACYKI));
  expect(() => bezCwiczenia(zapis, 'wlasne-1')).toThrow();
  expect(bezCwiczenia(bezTreningu(zapis, 'wlasny-1'), 'wlasne-1').cwiczenia).toEqual([]);
});

test('nowe ćwiczenie i nowy trening mają różne id', () => {
  expect(noweCwiczenie('wlasne-1')).toMatchObject({ serie: 3, ile: 10, nazwa: '' });
  expect(nowyTrening('wlasny-1')).toMatchObject({ przerwa: 45, poziom: 'średni', cwiczenia: [] });
});
