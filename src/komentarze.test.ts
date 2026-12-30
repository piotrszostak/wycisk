import { expect, test } from 'vitest';
import { KOMENTARZE } from './komentarze';
import { RUCHY } from './rozgrzewka';
import { SCIEZKI } from './sciezki';
import { TRENINGI } from './treningi';

const STOPNIE = Object.values(SCIEZKI).flatMap((s) => s?.stopnie ?? []);
const CWICZENIA = [...TRENINGI.flatMap((t) => t.cwiczenia), ...STOPNIE];
const ID = [...new Set([...CWICZENIA, ...RUCHY].map((c) => c.id))];

test('komentarz ma każde gotowe ćwiczenie, każdy stopień i ruch rozgrzewki, i nic poza nimi', () => {
  expect(Object.keys(KOMENTARZE).sort()).toEqual(ID.sort());
});

test.each(RUCHY)('ruch rozgrzewki „$nazwa” ma objaśnienia', ({ id }) => {
  expect(KOMENTARZE[id]).toBeDefined();
});

test.each(Object.entries(KOMENTARZE))('%s: trzy kroki i pełne, krótkie zdania', (_, k) => {
  expect(k.jak).toHaveLength(3);
  for (const zdanie of [...k.jak, k.blad, k.latwiej, k.trudniej]) {
    expect(zdanie).toMatch(/^\p{Lu}.*\.$/u);
    expect(zdanie.length, zdanie).toBeLessThanOrEqual(130);
  }
});

/** Miejsca, które zajmują całą kończynę albo tułów. */
const DUZE = /^(rece|nogi|uda|tulow|.*-noga)$/;

test.each(Object.entries(KOMENTARZE))(
  '%s: każdy krok i błąd ma jedno albo dwa miejsca na ludziku',
  (_, { miejsca }) => {
    expect(miejsca.jak).toHaveLength(3);
    for (const lista of [...miejsca.jak, miejsca.blad]) {
      expect([1, 2]).toContain(lista.length);
      expect(new Set(lista).size).toBe(lista.length);
      // Dwie takie plamy naraz zakrywają prawie całego ludzika.
      expect(lista.filter((m) => DUZE.test(m)).length).toBeLessThanOrEqual(1);
    }
  },
);
