import { expect, test } from 'vitest';
import { LUDZIKI } from './ludziki';
import {
  nastepnyRuch,
  poCzasie,
  pominRozgrzewke,
  przedTreningiem,
  przejdzDoRuchu,
  przelaczPauzeRuchu,
  RUCHY,
  type Rozgrzewka,
} from './rozgrzewka';
import { CALE_CIALO_15 } from './treningi';

const START = Date.UTC(2026, 11, 29, 17, 0, 0);
const nieruszona = () => przedTreningiem(CALE_CIALO_15, START - 1_000);
const wRuchu = () => trwa(przelaczPauzeRuchu(nieruszona(), START));

function trwa(r: Rozgrzewka | null): Rozgrzewka {
  if (r === null) throw new Error('Rozgrzewka skończyła się za wcześnie');
  return r;
}

test('zestaw trwa 6 minut, a każdy ruch ma ludzika', () => {
  expect(RUCHY).toHaveLength(5);
  expect(RUCHY.reduce((suma, r) => suma + r.sekundy, 0)).toBe(360);
  for (const r of RUCHY) expect(LUDZIKI[r.id], r.nazwa).toBeDefined();
});

test('rozgrzewka czeka zatrzymana na marszu 3:00, a rusza po ▶', () => {
  const r = nieruszona();
  expect(r).toMatchObject({ ruch: 0, doKiedy: null, pauza: 180_000, ruszyla: false });
  expect(poCzasie(r, START + 3_600_000)).toBe(r);
  expect(wRuchu()).toMatchObject({
    ruch: 0,
    doKiedy: START + 180_000,
    pauza: null,
    ruszyla: true,
  });
});

test('po czasie rusza następny ruch, liczony od teraz także po długiej chwili w tle', () => {
  const r = wRuchu();
  expect(poCzasie(r, START + 179_999)).toBe(r);
  expect(poCzasie(r, START + 1_000_000)).toMatchObject({ ruch: 1, doKiedy: START + 1_060_000 });
});

test('po ostatnim ruchu rozgrzewka się kończy, samym czasem i pomijaniem', () => {
  let r = wRuchu();
  let teraz = START;
  for (const sekundy of [180, 60, 30, 60]) {
    teraz += sekundy * 1000;
    r = trwa(poCzasie(r, teraz));
  }
  expect(r.ruch).toBe(4);
  expect(poCzasie(r, teraz + 30_000)).toBeNull();
  expect(nastepnyRuch(r, teraz + 1_000)).toBeNull();
});

test('drugie stuknięcie tuż po „Pomiń ruch” nie pomija dwóch ruchów', () => {
  const r = trwa(nastepnyRuch(wRuchu(), START + 5_000));
  expect(r.ruch).toBe(1);
  expect(nastepnyRuch(r, START + 5_300)).toBe(r);
});

test('drugie stuknięcie „Start treningu” nie rusza ani nie pomija rozgrzewki', () => {
  const r = przedTreningiem(CALE_CIALO_15, START);
  expect(przelaczPauzeRuchu(r, START + 300)).toBe(r);
  expect(pominRozgrzewke(r, START + 300)).toBe(r);
  expect(pominRozgrzewke(r, START + 700)).toBeNull();
});

test('zatrzymana rozgrzewka zostaje zatrzymana po pominięciu ruchu i po skoku', () => {
  expect(nastepnyRuch(nieruszona(), START)).toMatchObject({
    ruch: 1,
    doKiedy: null,
    pauza: 60_000,
    ruszyla: false,
  });
  expect(przejdzDoRuchu(nieruszona(), 4, START)).toMatchObject({ ruch: 4, pauza: 30_000 });
});

test('skok na pasku zaczyna wybrany ruch od początku, w przód i w tył', () => {
  const r = przejdzDoRuchu(wRuchu(), 3, START + 5_000);
  expect(r).toMatchObject({ ruch: 3, doKiedy: START + 65_000, pauza: null });
  expect(przejdzDoRuchu(r, 0, START + 10_000)).toMatchObject({
    ruch: 0,
    doKiedy: START + 190_000,
  });
});

test('pauza zatrzymuje ruch, a wznowienie oddaje resztę czasu', () => {
  const pauza = trwa(przelaczPauzeRuchu(wRuchu(), START + 60_000));
  expect(pauza).toMatchObject({ doKiedy: null, pauza: 120_000 });
  expect(poCzasie(pauza, START + 900_000)).toBe(pauza);
  expect(przelaczPauzeRuchu(pauza, START + 900_000)).toMatchObject({
    ruch: 0,
    doKiedy: START + 1_020_000,
    pauza: null,
  });
});

test('pauza stuknięta tuż po końcu czasu przechodzi do następnego ruchu', () => {
  expect(przelaczPauzeRuchu(wRuchu(), START + 180_050)).toMatchObject({ ruch: 1, pauza: null });
});
