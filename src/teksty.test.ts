import { expect, test } from 'vitest';
import {
  ciezar,
  czas,
  dzienTygodnia,
  godzina,
  liczbaSlowo,
  minutySesji,
  SERIE,
  wynikSerii,
} from './teksty';
import {
  CALE_CIALO_15,
  GORA_PUSH,
  liczbaSerii,
  NOGI_I_POSLADKI,
  PRZYSIADY_I_WYKROKI,
  szacowaneMinuty,
} from './treningi';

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

test('Całe ciało 15: 15 serii, około 14 minut', () => {
  expect(liczbaSerii(CALE_CIALO_15)).toBe(15);
  expect(szacowaneMinuty(CALE_CIALO_15)).toBe(14);
});

test('Nogi i pośladki: 15 serii, około 19 minut', () => {
  expect(liczbaSerii(NOGI_I_POSLADKI)).toBe(15);
  expect(szacowaneMinuty(NOGI_I_POSLADKI)).toBe(19);
});

test('Przysiady i wykroki: 15 serii, około 20 minut', () => {
  expect(liczbaSerii(PRZYSIADY_I_WYKROKI)).toBe(15);
  expect(szacowaneMinuty(PRZYSIADY_I_WYKROKI)).toBe(20);
});

test('Góra – push: 15 serii, około 19 minut', () => {
  expect(liczbaSerii(GORA_PUSH)).toBe(15);
  expect(szacowaneMinuty(GORA_PUSH)).toBe(19);
});

test('ciężar: jeden albo dwa hantle, także zmieniony w trakcie', () => {
  expect(ciezar(2, [5])).toBe('2 × 5 kg');
  expect(ciezar(1, [6, 6])).toBe('6 kg');
  expect(ciezar(2, [8, 7, 8])).toBe('2 × 7–8 kg');
});

test('wynik serii na powtórzenia i na czas', () => {
  const serie = [
    { ile: 30, kg: null },
    { ile: 22, kg: null },
  ];
  expect(wynikSerii({ rodzaj: 'powtorzenia', serie })).toBe('30 · 22');
  expect(wynikSerii({ rodzaj: 'czas', serie })).toBe('30 · 22 s');
});
