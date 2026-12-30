import { expect, test } from 'vitest';
import { czyZamknac } from './przejscie';

test.each([
  ['wolno, mało', { droga: 0.3, predkosc: 0.1, postoj: 0 }, false],
  ['wolno, ponad 35% drogi', { droga: 0.36, predkosc: 0.1, postoj: 0 }, true],
  ['szybko w dół od samej góry', { droga: 0.1, predkosc: 0.6, postoj: 0 }, true],
  ['szybko w górę z samego dołu', { droga: 0.9, predkosc: -0.6, postoj: 0 }, false],
  ['szybko w dół, ale palec potem stał', { droga: 0.1, predkosc: 0.6, postoj: 150 }, false],
  ['szybko w górę, ale palec potem stał', { droga: 0.9, predkosc: -0.6, postoj: 150 }, true],
  ['bez ruchu', { droga: 0, predkosc: 0, postoj: 0 }, false],
])('puszczenie nazwy: %s', (_, puszczenie, zamyka) => {
  expect(czyZamknac({ ...puszczenie, przesuniecie: 50 })).toBe(zamyka);
});

test('samo dotknięcie nazwy w trakcie otwierania nie zamyka objaśnień', () => {
  const tuzPoOtwarciu = { droga: 0.8, predkosc: 0, postoj: 0 };
  expect(czyZamknac({ ...tuzPoOtwarciu, przesuniecie: 0 })).toBe(false);
  expect(czyZamknac({ ...tuzPoOtwarciu, predkosc: 0.6, przesuniecie: 4 })).toBe(false);
  expect(czyZamknac({ ...tuzPoOtwarciu, przesuniecie: 20 })).toBe(true);
});
