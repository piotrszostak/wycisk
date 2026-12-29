import { expect, test } from 'vitest';
import { KOMENTARZE } from './komentarze';
import { TRENINGI } from './treningi';

const ID = [...new Set(TRENINGI.flatMap((t) => t.cwiczenia).map((c) => c.id))];

test('komentarz ma każde gotowe ćwiczenie i nic poza nimi', () => {
  expect(Object.keys(KOMENTARZE).sort()).toEqual(ID.sort());
});

test.each(Object.entries(KOMENTARZE))('%s: trzy kroki i pełne, krótkie zdania', (_, k) => {
  expect(k.jak).toHaveLength(3);
  for (const zdanie of [...k.jak, k.blad, k.latwiej, k.trudniej]) {
    expect(zdanie).toMatch(/^\p{Lu}.*\.$/u);
    expect(zdanie.length, zdanie).toBeLessThanOrEqual(130);
  }
});
