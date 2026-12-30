import { expect, test } from 'vitest';
import {
  ciezar,
  czas,
  dzienTygodnia,
  godzina,
  guma,
  liczbaSlowo,
  MINUTY,
  minutySesji,
  opisReszty,
  postep,
  SERIE,
  sprzetCwiczenia,
  sprzetStopnia,
  wynikSerii,
} from './teksty';
import {
  CALE_CIALO_15,
  CALE_CIALO_B,
  CALE_CIALO_Z_HANTLAMI,
  CORE_20,
  czasSerii,
  GORA_PUSH,
  liczbaSerii,
  NOGI_I_POSLADKI,
  PLECY_Z_GUMA,
  PRZYSIADY_I_WYKROKI,
  szacowaneMinuty,
} from './treningi';

test('minuty odmienione przez liczbę', () => {
  expect([1, 2, 5, 12, 22, 26].map((n) => liczbaSlowo(n, MINUTY))).toEqual([
    '1 minuta',
    '2 minuty',
    '5 minut',
    '12 minut',
    '22 minuty',
    '26 minut',
  ]);
});

test('czas w minutach i sekundach', () => {
  expect(czas(0)).toBe('0:00');
  expect(czas(9_000)).toBe('0:09');
  expect(czas(836_900)).toBe('13:56');
  expect(czas(3_725_000)).toBe('62:05');
});

test.each([
  [1, '1 seria'],
  [2, '2 serie'],
  [5, '5 serii'],
  [12, '12 serii'],
  [15, '15 serii'],
  [22, '22 serie'],
  [0, '0 serii'],
])('odmiana: %i', (n, tekst) => {
  expect(liczbaSlowo(n, SERIE)).toBe(tekst);
});

test('data i godzina po polsku', () => {
  const d = new Date(2026, 11, 27, 8, 7);
  expect(dzienTygodnia(d)).toBe('niedziela · 27 grudnia');
  expect(godzina(d)).toBe('08:07');
});

test('sesja krótsza niż minuta to nie „0 min”', () => {
  expect(minutySesji({ sekundy: 20 })).toBe(1);
  expect(minutySesji({ sekundy: 830 })).toBe(14);
});

test('Całe ciało 15: 15 serii, około 15 minut', () => {
  expect(liczbaSerii(CALE_CIALO_15)).toBe(15);
  expect(szacowaneMinuty(CALE_CIALO_15)).toBe(15);
});

test('Całe ciało A: 15 serii, około 26 minut', () => {
  expect(liczbaSerii(CALE_CIALO_Z_HANTLAMI)).toBe(15);
  expect(szacowaneMinuty(CALE_CIALO_Z_HANTLAMI)).toBe(26);
});

test('Całe ciało B: 15 serii, około 26 minut', () => {
  expect(liczbaSerii(CALE_CIALO_B)).toBe(15);
  expect(szacowaneMinuty(CALE_CIALO_B)).toBe(26);
});

test('Nogi i pośladki: 15 serii, około 27 minut', () => {
  expect(liczbaSerii(NOGI_I_POSLADKI)).toBe(15);
  expect(szacowaneMinuty(NOGI_I_POSLADKI)).toBe(27);
});

test('Przysiady i wykroki: 15 serii, około 29 minut', () => {
  expect(liczbaSerii(PRZYSIADY_I_WYKROKI)).toBe(15);
  expect(szacowaneMinuty(PRZYSIADY_I_WYKROKI)).toBe(29);
});

test('Góra – push: 15 serii, około 26 minut', () => {
  expect(liczbaSerii(GORA_PUSH)).toBe(15);
  expect(szacowaneMinuty(GORA_PUSH)).toBe(26);
});

test('Plecy z gumą: 15 serii, około 26 minut', () => {
  expect(liczbaSerii(PLECY_Z_GUMA)).toBe(15);
  expect(szacowaneMinuty(PLECY_Z_GUMA)).toBe(26);
});

test('Core 20: 18 serii, około 20 minut', () => {
  expect(liczbaSerii(CORE_20)).toBe(18);
  expect(szacowaneMinuty(CORE_20)).toBe(20);
});

test('wolna wersja ćwiczenia wydłuża trening', () => {
  const przysiad = { ...CALE_CIALO_15.cwiczenia[0]!, serie: 3, ile: 20 };
  const trening = (stopien: number) => ({
    ...CALE_CIALO_15,
    przerwa: 60,
    cwiczenia: [{ ...przysiad, stopien }],
  });
  expect(szacowaneMinuty(trening(2))).toBe(5);
  expect(szacowaneMinuty(trening(3))).toBe(7);
});

test('czas serii: sekundy z planu albo powtórzenia razy tempo', () => {
  const przysiad = { ...CALE_CIALO_15.cwiczenia[0]!, ile: 12 };
  expect(czasSerii(przysiad)).toBe(36);
  expect(czasSerii({ ...przysiad, stopien: 3 })).toBe(60);
  expect(czasSerii({ ...przysiad, rodzaj: 'czas', ile: 45 })).toBe(45);
});

test('guma: opór od najsłabszego do najmocniejszego', () => {
  expect(guma(['srednia'])).toBe('guma: średnia');
  expect(guma(['mocna', 'mocna'])).toBe('guma: mocna');
  expect(guma(['mocna', 'lekka', 'srednia'])).toBe('guma: lekka–mocna');
});

test('sprzęt ćwiczenia na ekranie Szczegóły', () => {
  expect(sprzetCwiczenia({ hantle: 0 })).toBe('bez sprzętu');
  expect(sprzetCwiczenia({ hantle: 1 })).toBe('hantel');
  expect(sprzetCwiczenia({ hantle: 2 })).toBe('hantle');
  expect(sprzetCwiczenia({ hantle: 0, guma: true })).toBe('guma');
});

test('ciężar: jeden albo dwa hantle, także zmieniony w trakcie', () => {
  expect(ciezar(2, [5])).toBe('2 × 5 kg');
  expect(ciezar(1, [6, 6])).toBe('6 kg');
  expect(ciezar(2, [8, 7, 8])).toBe('2 × 7–8 kg');
});

test('sprzęt stopnia: ciężar z liczbą hantli albo guma', () => {
  expect(sprzetStopnia({ id: 'przysiad-z-hantlami', hantle: 2, stopien: 1 })).toBe('2 × 2 kg');
  expect(sprzetStopnia({ id: 'wyprost-ramion-w-gore', hantle: 1, stopien: 3 })).toBe('10 kg');
  expect(sprzetStopnia({ id: 'wioslowanie-guma', hantle: 0, stopien: 2 })).toBe('średnia guma');
  expect(sprzetStopnia({ id: 'pompki', hantle: 0, stopien: 1 })).toBeNull();
  expect(sprzetStopnia({ id: 'przysiad-z-hantlami', hantle: 2 })).toBeNull();
});

test('wynik serii na powtórzenia i na czas', () => {
  const serie = [
    { ile: 30, kg: null },
    { ile: 22, kg: null },
  ];
  expect(wynikSerii({ rodzaj: 'powtorzenia', serie })).toBe('30 · 22');
  expect(wynikSerii({ rodzaj: 'czas', serie })).toBe('30 · 22 s');
});

test('niedokończone ćwiczenie: pominięte albo ile serii jest zrobionych', () => {
  expect(opisReszty(0, 3)).toBe('pominięte');
  expect(opisReszty(1, 3)).toBe('1 z 3 serii');
});

test('postęp przerwanego treningu ma „serii” także po 2–4', () => {
  const cwiczenia = CALE_CIALO_15.cwiczenia.slice(0, 1);
  const trening = { ...CALE_CIALO_15, cwiczenia };
  expect(postep({ trening, wykonane: [[{ ile: 10, kg: null }]] })).toBe('1 z 3 serii');
});
