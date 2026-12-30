import { afterEach, expect, test, vi } from 'vitest';
import { czuwaj, nieGasEkranu, pominDrugieStukniecie, powiedz, sygnal, ucisz } from './telefon';

afterEach(() => {
  ucisz();
  vi.useRealTimers();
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

/** Strona z jednym przyciskiem; zwraca, czy stuknięcie do niego doszło. */
function stronaZPrzyciskiem() {
  const { strona } = telefon();
  return () => {
    const klik = new Event('click', { cancelable: true });
    const doszlo = vi.fn();
    strona.addEventListener('click', doszlo, { once: true });
    strona.dispatchEvent(klik);
    strona.removeEventListener('click', doszlo);
    return doszlo.mock.calls.length > 0 && !klik.defaultPrevented;
  };
}

test('drugie szybkie stuknięcie przepada, a po 0,6 s stuknięcia znów działają', () => {
  vi.useFakeTimers({ toFake: ['Date'], now: 1_000_000 });
  const stuknij = stronaZPrzyciskiem();
  pominDrugieStukniecie();
  vi.setSystemTime(1_000_300);
  expect(stuknij()).toBe(false);
  vi.setSystemTime(1_000_599);
  expect(stuknij()).toBe(false);
  vi.setSystemTime(1_000_600);
  expect(stuknij()).toBe(true);
  // Nasłuch już się sprzątnął, więc cofnięty później zegar niczego nie blokuje.
  vi.setSystemTime(1_000_100);
  expect(stuknij()).toBe(true);
});

test('zegar telefonu cofnięty tuż po stuknięciu nie blokuje następnych', () => {
  vi.useFakeTimers({ toFake: ['Date'], now: 1_000_000 });
  const stuknij = stronaZPrzyciskiem();
  pominDrugieStukniecie();
  vi.setSystemTime(900_000);
  expect(stuknij()).toBe(true);
});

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

/** Głośnik telefonu dla czuwania: cichy odtwarzacz w pętli i ton z Web Audio. */
function czuwanie(play = () => Promise.resolve()) {
  vi.useFakeTimers();
  const pliki: Blob[] = [];
  vi.spyOn(URL, 'createObjectURL').mockImplementation((plik) => {
    pliki.push(plik as Blob);
    return 'blob:ton';
  });
  const odtwarzacze: {
    loop: boolean;
    gra: boolean;
    ruszyl: number;
    pause: () => void;
    maZrodlo: boolean;
    onpause: (() => void) | null;
  }[] = [];
  vi.stubGlobal(
    'Audio',
    class {
      loop = false;
      gra = false;
      ruszyl = 0;
      maZrodlo = true;
      onpause: (() => void) | null = null;
      constructor() {
        odtwarzacze.push(this);
      }
      play() {
        this.gra = true;
        this.ruszyl++;
        return play();
      }
      pause() {
        this.gra = false;
      }
      removeAttribute(nazwa: string) {
        if (nazwa === 'src') this.maZrodlo = false;
      }
      load() {}
    },
  );
  const tony: { gra: boolean; glosnosc: number }[] = [];
  vi.stubGlobal(
    'AudioContext',
    class {
      gra = true;
      glosnosc = 1;
      constructor() {
        tony.push(this);
      }
      createGain() {
        const ustaw = (g: number) => (this.glosnosc = g);
        return {
          gain: {
            set value(g: number) {
              ustaw(g);
            },
          },
          connect() {},
        };
      }
      createOscillator() {
        return { frequency: { value: 0 }, connect() {}, start() {} };
      }
      close() {
        this.gra = false;
        return Promise.resolve();
      }
    },
  );
  return { pliki, odtwarzacze, tony };
}

test('czuwanie ma odtwarzacz dłuższy niż 5 s i niesłyszalny, ale niezerowy ton', async () => {
  const { pliki, odtwarzacze, tony } = czuwanie();
  const przestan = czuwaj();
  expect(odtwarzacze).toMatchObject([{ loop: true, gra: true }]);
  // Krótszy przeglądarka bierze za powiadomienie: ścisza muzykę i nie pokazuje odtwarzacza.
  const wav = new DataView(await (pliki[0] ?? new Blob()).arrayBuffer());
  expect(wav.getUint32(40, true) / wav.getUint32(28, true)).toBeGreaterThan(5);
  const probki = new Int16Array(wav.buffer, 44);
  const najglosniej = Math.max(...probki.map(Math.abs));
  expect(najglosniej).toBeGreaterThan(0);
  expect(najglosniej).toBeLessThan(0.01 * 32767);
  expect(tony).toMatchObject([{ gra: true, glosnosc: 0.001 }]);
  przestan();
});

test('czuwanie kończy się dopiero, gdy wybrzmi ksylofon po ostatniej serii', () => {
  const { odtwarzacze, tony } = czuwanie();
  czuwaj()();
  vi.advanceTimersByTime(2000);
  expect(odtwarzacze[0]?.gra).toBe(true);
  vi.advanceTimersByTime(2000);
  expect(odtwarzacze[0]?.gra).toBe(false);
  expect(tony[0]?.gra).toBe(false);
});

test('gdy muzyka zatrzyma cichy odtwarzacz, znika on z powiadomień i nie wraca, a ton gra dalej', () => {
  const { odtwarzacze, tony } = czuwanie();
  const przestan = czuwaj();
  const odtwarzacz = odtwarzacze[0];
  expect(odtwarzacz?.maZrodlo).toBe(true);
  odtwarzacz?.pause();
  odtwarzacz?.onpause?.();
  // Zatrzymany, ale obecny, zabierał muzyce powiadomienie i Android wyciszał ją po zgaszeniu ekranu.
  expect(odtwarzacz?.maZrodlo).toBe(false);
  vi.advanceTimersByTime(600_000);
  expect(odtwarzacz?.ruszyl).toBe(1);
  expect(tony[0]?.gra).toBe(true);
  przestan();
});

test('odmowa cichego odtwarzacza trafia do konsoli i nie przerywa treningu', async () => {
  const konsola = vi.spyOn(console, 'warn').mockImplementation(() => {});
  czuwanie(() => Promise.reject(new Error('odmowa')));
  const przestan = czuwaj();
  await vi.advanceTimersByTimeAsync(0);
  expect(konsola).toHaveBeenCalledOnce();
  przestan();
});
