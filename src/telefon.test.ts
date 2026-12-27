import { afterEach, expect, test, vi } from 'vitest';
import { nieGasEkranu, sygnal } from './telefon';

afterEach(() => vi.unstubAllGlobals());

const chwila = () => new Promise((r) => setTimeout(r));

function telefon() {
  const strona = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const blokady: { zwolniona: boolean }[] = [];
  const request = vi.fn(() => {
    const blokada = {
      zwolniona: false,
      release() {
        blokada.zwolniona = true;
        return Promise.resolve();
      },
    };
    blokady.push(blokada);
    return Promise.resolve(blokada);
  });
  const vibrate = vi.fn(() => true);
  vi.stubGlobal('document', strona);
  vi.stubGlobal('navigator', { wakeLock: { request }, vibrate });
  return { strona, blokady, vibrate };
}

test('ekran nie gaśnie w trakcie treningu, także po powrocie do aplikacji', async () => {
  const { strona, blokady } = telefon();
  const przestan = nieGasEkranu();
  await chwila();
  expect(blokady).toHaveLength(1);
  // Telefon sam zwalnia blokadę, gdy strona znika z ekranu.
  strona.visibilityState = 'hidden';
  strona.dispatchEvent(new Event('visibilitychange'));
  strona.visibilityState = 'visible';
  strona.dispatchEvent(new Event('visibilitychange'));
  await chwila();
  expect(blokady).toHaveLength(2);
  przestan();
  await chwila();
  expect(blokady[1]?.zwolniona).toBe(true);
  strona.dispatchEvent(new Event('visibilitychange'));
  await chwila();
  expect(blokady).toHaveLength(2);
});

test('trening zamknięty, zanim telefon odpowie, nie zostawia włączonego ekranu', async () => {
  const { blokady } = telefon();
  nieGasEkranu()();
  await chwila();
  expect(blokady.every((b) => b.zwolniona)).toBe(true);
});

test('telefon bez blokady ekranu i wibracji dalej prowadzi trening', () => {
  telefon();
  vi.stubGlobal('navigator', {});
  const play = vi.fn(() => Promise.resolve());
  vi.stubGlobal(
    'Audio',
    class {
      currentTime = 0;
      play = play;
    },
  );
  expect(() => nieGasEkranu()()).not.toThrow();
  expect(() => sygnal()).not.toThrow();
  expect(play).toHaveBeenCalledOnce();
});

test('sygnał gra od początku i wibruje', () => {
  const { vibrate } = telefon();
  const zagrane: number[] = [];
  vi.stubGlobal(
    'Audio',
    class {
      currentTime = 0;
      play() {
        zagrane.push(this.currentTime);
        this.currentTime = 0.4;
        return Promise.resolve();
      }
    },
  );
  sygnal();
  sygnal();
  expect(zagrane.every((t) => t === 0)).toBe(true);
  expect(vibrate).toHaveBeenCalledTimes(2);
});
