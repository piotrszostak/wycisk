import { afterEach, expect, test, vi } from 'vitest';
import { nieGasEkranu, powiedz, sygnal, ucisz } from './telefon';

afterEach(() => {
  ucisz();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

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
      pause() {}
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
      pause() {}
    },
  );
  sygnal();
  sygnal();
  expect(zagrane.every((t) => t === 0)).toBe(true);
  expect(vibrate).toHaveBeenCalledTimes(2);
});

/** Dźwięki, które ruszyły; każdy gra, aż test go skończy przez `onended`. */
function glosnik(play = () => Promise.resolve()) {
  const zagrane: { src: string; onended: (() => void) | null }[] = [];
  vi.stubGlobal(
    'Audio',
    class {
      onended: (() => void) | null = null;
      constructor(readonly src: string) {}
      play() {
        zagrane.push(this);
        return play();
      }
      pause() {}
    },
  );
  return zagrane;
}

test('zapowiedź czeka na koniec ksylofonu i mówi teksty po kolei', async () => {
  telefon();
  const zagrane = glosnik();
  sygnal();
  await powiedz(['Deska', 'seria druga']);
  expect(zagrane).toHaveLength(1);
  zagrane[0]?.onended?.();
  expect(zagrane).toHaveLength(2);
  zagrane[1]?.onended?.();
  expect(zagrane).toHaveLength(3);
  zagrane[2]?.onended?.();
  expect(zagrane).toHaveLength(3);
  expect(new Set(zagrane.map((d) => d.src)).size).toBe(3);
});

test('zapowiedź uciszona, zanim wczytają się nagrania, nie odzywa się później', async () => {
  telefon();
  const zagrane = glosnik();
  const zapowiedz = powiedz(['Deska']);
  ucisz();
  await zapowiedz;
  expect(zagrane).toEqual([]);
});

test('odmowa dźwięku trafia do konsoli, a urwanie go nie', async () => {
  telefon();
  const konsola = vi.spyOn(console, 'warn').mockImplementation(() => {});
  glosnik(() => Promise.reject(new Error('odmowa')));
  sygnal();
  ucisz();
  await chwila();
  expect(konsola).not.toHaveBeenCalled();
  sygnal();
  await chwila();
  expect(konsola).toHaveBeenCalledOnce();
});

test('bez nagrań zostaje sam ksylofon i wpis w konsoli', async () => {
  telefon();
  const konsola = vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.resetModules();
  vi.doMock('./nagrania', () => {
    throw new Error('brak pliku');
  });
  const swiezy = await import('./telefon');
  const zagrane = glosnik();
  swiezy.sygnal();
  await swiezy.powiedz(['Deska']);
  vi.doUnmock('./nagrania');
  zagrane[0]?.onended?.();
  expect(zagrane).toHaveLength(1);
  expect(konsola).toHaveBeenCalledOnce();
});
