import { expect, test } from 'vitest';
import { LUDZIKI } from './ludziki';
import { rusz, zatrzymaj } from './przebieg';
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
const wRuchu = () => przedTreningiem(CALE_CIALO_15, START);

function trwa(r: Rozgrzewka | null): Rozgrzewka {
  if (r === null) throw new Error('Rozgrzewka skończyła się za wcześnie');
  return r;
}

test('zestaw trwa 6 minut, a każdy ruch ma ludzika', () => {
  expect(RUCHY).toHaveLength(5);
  expect(RUCHY.reduce((suma, r) => suma + r.sekundy, 0)).toBe(360);
  for (const r of RUCHY) expect(LUDZIKI[r.id], r.nazwa).toBeDefined();
});

test('rozgrzewka od razu odlicza 3:00 marszu', () => {
  expect(wRuchu()).toEqual({
    trening: CALE_CIALO_15,
    ruch: 0,
    fazaOd: START,
    doKiedy: START + 180_000,
    pauza: null,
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

test('drugie stuknięcie „Start treningu” nie zatrzymuje ani nie pomija rozgrzewki', () => {
  const r = wRuchu();
  expect(przelaczPauzeRuchu(r, START + 300)).toBe(r);
  expect(nastepnyRuch(r, START + 300)).toBe(r);
  expect(pominRozgrzewke(r, START + 300)).toBe(r);
  expect(pominRozgrzewke(r, START + 700)).toBeNull();
});

test('zatrzymana rozgrzewka zostaje zatrzymana po pominięciu ruchu i po skoku', () => {
  const zatrzymana = trwa(przelaczPauzeRuchu(wRuchu(), START + 10_000));
  expect(nastepnyRuch(zatrzymana, START + 20_000)).toMatchObject({
    ruch: 1,
    doKiedy: null,
    pauza: 60_000,
  });
  expect(przejdzDoRuchu(zatrzymana, 4, START + 20_000)).toMatchObject({
    ruch: 4,
    doKiedy: null,
    pauza: 30_000,
  });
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

test('objaśnienia zatrzymują ruch na 0:00, a po nich zwykły zegar przechodzi do następnego', () => {
  const stoi = zatrzymaj(wRuchu(), START + 180_050);
  expect(stoi).toMatchObject({ ruch: 0, doKiedy: null, pauza: 0 });
  const ruszyl = rusz(stoi, START + 300_000);
  expect(poCzasie(ruszyl, START + 300_000)).toMatchObject({ ruch: 1, doKiedy: START + 360_000 });
});
