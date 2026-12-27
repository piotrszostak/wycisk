import { expect, test } from 'vitest';
import { czas, dzienTygodnia, godzina, liczbaSlowo, minutySesji, SERIE } from './teksty';
import { CALE_CIALO_15, liczbaSerii, szacowaneMinuty } from './treningi';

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
  const s = { poczatek: '2026-12-27T17:00:00.000Z', koniec: '2026-12-27T17:00:20.000Z' };
  expect(minutySesji(s)).toBe(1);
  expect(minutySesji({ ...s, koniec: '2026-12-27T17:13:50.000Z' })).toBe(14);
});

test('Całe ciało 15: 15 serii, około 14 minut', () => {
  expect(liczbaSerii(CALE_CIALO_15)).toBe(15);
  expect(szacowaneMinuty(CALE_CIALO_15)).toBe(14);
});
