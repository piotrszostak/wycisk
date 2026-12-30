import { expect, test } from 'vitest';
import { KOMENTARZE } from './komentarze';
import { RUCHY } from './rozgrzewka';
import { SCIEZKI } from './sciezki';
import { CALE_CIALO_15, TRENINGI } from './treningi';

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

const Z_MIEJSCAMI = CALE_CIALO_15.cwiczenia.flatMap(({ id }) => [
  id,
  ...(SCIEZKI[id]?.stopnie ?? []).map((s) => s.id),
]);

test.each([...new Set(Z_MIEJSCAMI)])('%s: każdy krok i błąd ma miejsca na ludziku', (id) => {
  const miejsca = KOMENTARZE[id]?.miejsca;
  expect(miejsca?.jak).toHaveLength(3);
  for (const lista of [...(miejsca?.jak ?? []), miejsca?.blad]) expect(lista).not.toHaveLength(0);
});
