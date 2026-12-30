import { expect, test } from 'vitest';
import { nazwaPliku, zapowiedzSerii } from './glos';
import { ZAKRESY } from './kreator';
import { NAGRANIA } from './nagrania';
import { RUCHY } from './rozgrzewka';
import { SCIEZKI } from './sciezki';
import { CWICZENIA_POZA_TRENINGAMI, TRENINGI } from './treningi';

test('nazwa pliku jest bez ogonków, odstępów i przecinków', () => {
  expect(nazwaPliku('Deska bokiem, kolana')).toBe('deska-bokiem-kolana');
  expect(nazwaPliku('Łatwe unoszenie tułowia')).toBe('latwe-unoszenie-tulowia');
  expect(nazwaPliku('Ściąganie gumy z góry')).toBe('sciaganie-gumy-z-gory');
});

test('numer serii jest liczebnikiem porządkowym', () => {
  expect(zapowiedzSerii('Deska', 0)).toEqual(['Deska', 'seria pierwsza']);
  expect(zapowiedzSerii('Deska', 9)).toEqual(['Deska', 'seria dziesiąta']);
});

test('każda gotowa nazwa i każdy numer serii z Kreatora ma nagranie', () => {
  const teksty = [
    ...TRENINGI.flatMap((t) => t.cwiczenia),
    ...CWICZENIA_POZA_TRENINGAMI,
    ...Object.values(SCIEZKI).flatMap((s) => s?.stopnie ?? []),
    ...RUCHY,
  ].map((c) => c.nazwa);
  const serie = Array.from({ length: ZAKRESY.serie.do }, (_, i) => zapowiedzSerii('', i)[1] ?? '');
  const potrzebne = new Set([...teksty, ...serie].map(nazwaPliku));
  expect(potrzebne.size).toBeGreaterThan(80);
  // W obie strony: plik po zmienionej nazwie tylko powiększałby aplikację.
  expect(Object.keys(NAGRANIA).sort()).toEqual([...potrzebne].sort());
});
