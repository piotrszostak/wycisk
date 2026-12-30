// Ograniczenie ruchu, bo happy-dom nie ma animacji (`animate`).
// @vitest-environment happy-dom
// @vitest-environment-options {"settings":{"device":{"prefersReducedMotion":"reduce"}}}
import { mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App.svelte';
import { nazwaPliku } from './glos';
import { NAGRANIA } from './nagrania';
import { RUCHY } from './rozgrzewka';
import { CALE_CIALO_15, TRENINGI, NOGI_I_POSLADKI, type Trening } from './treningi';
import { KLUCZ, PUSTY_ZAPIS, wczytaj, type Sesja, type Zapis } from './zapis';

/** Dwie serie na czas: przed każdą jest „Przygotuj się”, a po ostatniej Podsumowanie. */
const PROBNY: Trening = {
  id: 'probny',
  nazwa: 'Próbny',
  partia: 'core',
  sprzet: 'bez sprzętu',
  poziom: 'łatwy',
  przerwa: 30,
  cwiczenia: [
    {
      id: 'deska',
      nazwa: 'Deska',
      wskazowka: 'ciało w linii',
      rodzaj: 'czas',
      serie: 2,
      ile: 20,
      hantle: 0,
    },
  ],
};

const sesja = (nazwa: string, poczatek: string): Sesja => ({
  treningId: PROBNY.id,
  nazwa,
  poczatek,
  koniec: poczatek,
  sekundy: 60,
  trudnosc: null,
  notatka: '',
  cwiczenia: [
    {
      cwiczenieId: 'deska',
      nazwa: 'Deska',
      rodzaj: 'czas',
      hantle: 0,
      plan: { serie: 2, ile: 20 },
      serie: [{ ile: 17, kg: null }],
    },
  ],
});

const sygnaly = vi.fn();
/** Wszystko, co zagrało, po kolei: „ksylofon” albo nazwa nagrania. */
let slychac: string[] = [];
let przerwane = 0;
/** Ile razy ruszył cichy ton, który trzyma dźwięk przy zgaszonym ekranie. */
let czuwania = 0;
/** Czy dźwięk dobiega końca od razu; inaczej gra, aż ktoś go urwie. */
let krotkie = true;
const nazwyNagran = new Map(Object.entries(NAGRANIA).map(([nazwa, adres]) => [adres, nazwa]));
let aplikacja: ReturnType<typeof mount> | null = null;

beforeEach(() => {
  // Zmianę adresu udawana przeglądarka zgłasza własnym, prawdziwym zegarem, więc setTimeout zostaje.
  vi.useFakeTimers({
    toFake: ['Date', 'setInterval', 'clearInterval'],
    now: new Date('2026-12-29T17:00:00Z'),
  });
  vi.stubGlobal(
    'Audio',
    class {
      onended: (() => void) | null = null;
      loop = false;
      constructor(readonly src: string) {}
      play() {
        if (this.loop) {
          czuwania++;
          return Promise.resolve();
        }
        const nagranie = nazwyNagran.get(this.src);
        if (!nagranie) sygnaly();
        slychac.push(nagranie ?? 'ksylofon');
        if (krotkie) queueMicrotask(() => this.onended?.());
        return Promise.resolve();
      }
      pause() {
        if (!this.loop) przerwane++;
      }
      removeAttribute() {}
      load() {}
    },
  );
});

afterEach(async () => {
  if (aplikacja) await unmount(aplikacja);
  aplikacja = null;
  // Znikające objaśnienia cofają historię; bez czekania cofnęłyby adres następnego testu.
  await odswiez();
  document.body.replaceChildren();
  localStorage.clear();
  sygnaly.mockClear();
  slychac = [];
  przerwane = 0;
  czuwania = 0;
  krotkie = true;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, 'share');
  Reflect.deleteProperty(navigator, 'canShare');
});

/** Czeka, aż przeglądarka zgłosi zmianę adresu, a ekran się odświeży. */
async function odswiez() {
  await new Promise((r) => setTimeout(r, 5));
  await tick();
}

async function otworz(adres: string, zapis: Partial<Zapis> = {}) {
  localStorage.setItem(KLUCZ, JSON.stringify({ ...PUSTY_ZAPIS, treningi: [PROBNY], ...zapis }));
  location.hash = adres;
  await odswiez();
  aplikacja = mount(App, { target: document.body });
  await odswiez();
}

const okno = () => document.querySelector('dialog');
const tytulOkna = () => okno()?.querySelector('h2')?.textContent;
/** Bez zawinięć wierszy z kodu, tak jak pokazuje przeglądarka. */
const naEkranie = () => document.body.textContent.replace(/\s+/g, ' ');
const naTelefonie = () => wczytaj(localStorage);

const nazwa = (e: Element) =>
  e.getAttribute('aria-label') ?? e.textContent.replace(/\s+/g, ' ').trim();

/** Otwarte okno zasłania resztę ekranu, więc wtedy klikać można tylko w nim. */
const przyciski = () => [...(okno() ?? document).querySelectorAll('button')];

async function kliknij(napis: string) {
  const pasujace = przyciski().filter((p) => nazwa(p) === napis);
  expect(pasujace, `„${napis}” wśród: ${przyciski().map(nazwa).join(', ')}`).toHaveLength(1);
  pasujace[0]?.click();
  await odswiez();
}

async function mija(sekundy: number) {
  await vi.advanceTimersByTimeAsync(sekundy * 1000);
  await odswiez();
}

async function wstecz() {
  history.back();
  await odswiez();
}

async function doRozgrzewki(zapis?: Partial<Zapis>) {
  await otworz('#szczegoly/probny', zapis);
  await kliknij('Start treningu');
  // Pierwsze 0,6 s po zmianie ekranu aplikacja bierze stuknięcie za pomyłkę.
  await mija(1);
}

/** Zeruje `slychac`, żeby zapowiedź rozgrzewki nie mieszała się z zapowiedzią serii. */
async function doTreningu(zapis?: Partial<Zapis>) {
  await doRozgrzewki(zapis);
  slychac = [];
  await kliknij('Pomiń rozgrzewkę');
}

const zegar = () => document.querySelector('[role=timer]')?.textContent;
const status = () => document.querySelector('[role=status]')?.textContent;
/** Przyciski sterowania pod zegarem i sam zegar, bez nagłówka i ćwiczenia. */
const sterowanie = () =>
  przyciski()
    .map(nazwa)
    .filter((n) => /^(Zatrzymaj|Wznów|Pomiń|Zakończ serię|Zrobione)/.test(n));

async function otworzPonownieTrening() {
  location.hash = '#szczegoly/probny';
  await odswiez();
  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
}

/** Przygotowanie (5 s) i seria, z zapasem na odświeżanie zegara. Bez wcześniejszego wyniku to
    pierwszy raz na stopniu, więc seria deski odlicza 45 s, a nie 20 s z celu. */
async function calaSeria() {
  await mija(5.2);
  await mija(45.2);
}

test('„Zakończyć trening?” bez zrobionej serii pozwala tylko wrócić albo odrzucić', async () => {
  await doTreningu();
  await kliknij('Zakończ trening');
  expect(tytulOkna()).toBe('Zakończyć trening?');
  expect(przyciski().map(nazwa)).toEqual(['Wróć do treningu', 'Odrzuć']);
  await kliknij('Wróć do treningu');
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Seria 1 z 2');
});

test('„Zakończ i zapisz” prowadzi przez Podsumowanie do Historii', async () => {
  await doTreningu();
  await calaSeria();
  await kliknij('Zakończ trening');
  expect(okno()?.textContent).toContain('Zrobione: 1 seria.');
  await kliknij('Zakończ i zapisz');
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Trening zakończony');
  await kliknij('Zapisz sesję');
  expect(location.hash).toBe('#historia');
  expect(naTelefonie().sesje.map((s) => s.nazwa)).toEqual(['Próbny']);
  expect(naTelefonie().wToku).toBeNull();
});

test('„Odrzuć” kasuje trwający trening i wraca na Start', async () => {
  await doTreningu();
  await calaSeria();
  expect(naTelefonie().wToku).not.toBeNull();
  await kliknij('Zakończ trening');
  await kliknij('Odrzuć');
  expect(okno()).toBeNull();
  expect(location.hash).toBe('#start');
  expect(naTelefonie()).toMatchObject({ sesje: [], wToku: null });
});

test('gdy ostatnia seria skończy się pod otwartym oknem, okno znika i nic nie przepada', async () => {
  await doTreningu();
  await calaSeria();
  await mija(30.2);
  await mija(5.2);
  await kliknij('Zakończ trening');
  await mija(45.2);
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Trening zakończony');
  expect(naTelefonie().wToku?.wykonane).toHaveLength(1);
  expect(naTelefonie().wToku?.wykonane[0]).toHaveLength(2);
});

const MOST = {
  id: 'most',
  nazwa: 'Most',
  wskazowka: 'pięty w podłogę',
  rodzaj: 'powtorzenia',
  serie: 1,
  ile: 12,
  hantle: 0,
} as const;
const Z_MOSTEM: Trening = { ...PROBNY, cwiczenia: [...PROBNY.cwiczenia, MOST] };

test('„Pomiń tylko to ćwiczenie” przechodzi dalej, a w Historii jest „pominięte”', async () => {
  await doTreningu({ treningi: [Z_MOSTEM] });
  await calaSeria();
  await mija(30.2);
  await kliknij('Zakończ trening');
  expect(okno()?.textContent).toContain('Teraz: Deska na kolanach. Zrobione: 1 seria.');
  expect(przyciski().map(nazwa)).toEqual([
    'Wróć do treningu',
    'Pomiń tylko to ćwiczenie',
    'Zakończ i zapisz',
    'Odrzuć',
  ]);
  await kliknij('Pomiń tylko to ćwiczenie');
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Ćwiczenie 2 z 2');
  expect(naTelefonie().wToku?.pominiete).toEqual([true, false]);

  await kliknij('Zakończ trening');
  await kliknij('Pomiń tylko to ćwiczenie');
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Trening zakończony');
  expect(naEkranie()).toContain('pominięte');
  await kliknij('Zapisz sesję');
  expect(naTelefonie().sesje[0]?.cwiczenia.map((c) => c.serie.length)).toEqual([1, 0]);
});

test('pominięte ćwiczenie nie wraca po zamknięciu i otwarciu aplikacji', async () => {
  await doTreningu({ treningi: [Z_MOSTEM] });
  await calaSeria();
  await kliknij('Zakończ trening');
  await kliknij('Pomiń tylko to ćwiczenie');
  if (aplikacja) await unmount(aplikacja);
  await otworz('#start', naTelefonie());
  await kliknij('Wróć do treningu');
  expect(naEkranie()).toContain('Ćwiczenie 2 z 2');
});

test('gdy ćwiczenie skończy się pod otwartym oknem, pominięcie nie zabiera następnego', async () => {
  await doTreningu({ treningi: [Z_MOSTEM] });
  await calaSeria();
  await mija(30.2);
  await mija(5.2);
  await kliknij('Zakończ trening');
  await mija(45.2);
  expect(okno()?.textContent).toContain('Teraz: Deska na kolanach.');
  await kliknij('Pomiń tylko to ćwiczenie');
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Ćwiczenie 2 z 2');
  expect(naTelefonie().wToku?.pominiete).toBeUndefined();
});

test('sygnał gra, gdy kończy się „Przygotuj się” i zaczyna seria', async () => {
  await doTreningu();
  await mija(4);
  expect(naEkranie()).toContain('Pomiń odliczanie');
  expect(sygnaly).not.toHaveBeenCalled();
  await mija(1.2);
  expect(naEkranie()).toContain('Zakończ serię');
  expect(sygnaly).toHaveBeenCalledOnce();
});

test('deska bokiem: sygnał w połowie serii każe zmienić stronę', async () => {
  const cwiczenia = PROBNY.cwiczenia.map((c) => ({ ...c, id: 'deska-bokiem' }));
  await doTreningu({ treningi: [{ ...PROBNY, cwiczenia }] });
  await mija(5.2);
  expect(naEkranie()).toContain('Deska bokiem, kolana');
  expect(naEkranie()).not.toContain('w zapasie');
  expect(sygnaly).toHaveBeenCalledTimes(1);
  await mija(14);
  expect(sygnaly).toHaveBeenCalledTimes(1);
  await mija(1.4);
  expect(sygnaly).toHaveBeenCalledTimes(2);
  await mija(10);
  expect(sygnaly).toHaveBeenCalledTimes(2);
});

test('deska bokiem: pauza stuknięta równo w połowie serii nie gubi sygnału', async () => {
  const cwiczenia = PROBNY.cwiczenia.map((c) => ({ ...c, id: 'deska-bokiem' }));
  await doTreningu({ treningi: [{ ...PROBNY, cwiczenia }] });
  await mija(5.2);
  // Pauza 1,1 s przesuwa połowę serii między dwa odświeżenia zegara (co 0,2 s).
  await mija(5.1);
  await kliknij('Zatrzymaj serię');
  await mija(1.1);
  await kliknij('Wznów serię');
  await mija(9.7);
  expect(sygnaly).toHaveBeenCalledTimes(1);
  await kliknij('Zatrzymaj serię');
  expect(sygnaly).toHaveBeenCalledTimes(2);
  await mija(5);
  expect(sygnaly).toHaveBeenCalledTimes(2);
});

test('przy wyłączonym dźwięku seria zaczyna się bez sygnału', async () => {
  await doTreningu();
  await kliknij('Dźwięk i wibracja');
  await mija(5.2);
  expect(naEkranie()).toContain('Zakończ serię');
  expect(sygnaly).not.toHaveBeenCalled();
});

const DESKA = nazwaPliku('Deska na kolanach');

test('głos zapowiada pierwszą serię, a po przerwie następną, po ksylofonie', async () => {
  await doTreningu();
  expect(slychac).toEqual([DESKA, 'seria-pierwsza']);
  await calaSeria();
  slychac = [];
  await mija(30.2);
  expect(naEkranie()).toContain('Pomiń odliczanie');
  expect(slychac).toEqual(['ksylofon', DESKA, 'seria-druga']);
});

test('po stuknięciu „Pomiń” głos milczy', async () => {
  await doTreningu();
  await calaSeria();
  await mija(1);
  slychac = [];
  await kliknij('Pomiń przerwę');
  expect(naEkranie()).toContain('Pomiń odliczanie');
  expect(slychac).toEqual([]);
});

test('po powrocie do przerwanego treningu głos milczy', async () => {
  await doTreningu();
  await calaSeria();
  if (aplikacja) await unmount(aplikacja);
  slychac = [];
  await otworz('#start', naTelefonie());
  await kliknij('Wróć do treningu');
  expect(naEkranie()).toContain('Pomiń odliczanie');
  expect(slychac).toEqual([]);
});

test('własne ćwiczenie bez nagranej nazwy ma w zapowiedzi sam numer serii', async () => {
  const cwiczenia = PROBNY.cwiczenia.map((c) => ({ ...c, id: 'wlasne-1', nazwa: 'Mój ruch' }));
  await doTreningu({ treningi: [{ ...PROBNY, cwiczenia }] });
  expect(slychac).toEqual(['seria-pierwsza']);
});

test('głośnik wycisza głos także w trakcie zapowiedzi', async () => {
  krotkie = false;
  await doTreningu();
  expect(slychac).toEqual([DESKA]);
  const przedtem = przerwane;
  await kliknij('Dźwięk i wibracja');
  expect(przerwane).toBe(przedtem + 1);
  expect(slychac).toEqual([DESKA]);
});

test('w rozgrzewce głos mówi nazwę ruchu od razu po starcie i po każdej zmianie z zegara', async () => {
  await otworz('#szczegoly/probny');
  await kliknij('Start treningu');
  expect(slychac).toEqual(['marsz-w-miejscu']);
  await mija(1);
  await kliknij('Zatrzymaj ruch');
  await mija(1);
  await kliknij('Wznów ruch');
  expect(slychac).toEqual(['marsz-w-miejscu']);
  slychac = [];
  await mija(180);
  expect(slychac).toEqual(['ksylofon', 'piety-w-przod']);
  slychac = [];
  await mija(1);
  await kliknij('Pomiń ruch');
  expect(naEkranie()).toContain('Unoszenie kolan');
  expect(slychac).toEqual([]);
});

test('przy wyłączonym dźwięku rozgrzewka rusza bez głosu', async () => {
  await doRozgrzewki({ dzwiek: false });
  expect(zegar()).toBe('2:59');
  expect(slychac).toEqual([]);
});

test('po rozgrzewce dokończonej przez zegar start zapowiada się po ksylofonie i go nie urywa', async () => {
  await doRozgrzewki();
  await kliknij('Przejdź do: Płytkie ugięcia');
  slychac = [];
  const przedtem = przerwane;
  await mija(30.2);
  expect(naEkranie()).toContain('Seria 1 z 2');
  expect(slychac).toEqual(['ksylofon', DESKA, 'seria-pierwsza']);
  expect(przerwane).toBe(przedtem);
});

test('czuwanie przy zgaszonym ekranie rusza raz: od „Start treningu” do Podsumowania', async () => {
  await otworz('#szczegoly/probny');
  expect(czuwania).toBe(0);
  await kliknij('Start treningu');
  expect(czuwania).toBe(1);
  await mija(1);
  // Drugi start zatrzymałby muzykę, którą użytkownik włączył już z powrotem.
  await kliknij('Zatrzymaj ruch');
  await kliknij('Pomiń rozgrzewkę');
  await calaSeria();
  await mija(30.2);
  await calaSeria();
  expect(czuwania).toBe(1);
  expect(naEkranie()).toContain('Odrzuć');
  await kliknij('Odrzuć');
  await kliknij('Odrzuć');
  await otworzPonownieTrening();
  expect(czuwania).toBe(2);
});

test('przy wyłączonym dźwięku nic nie czuwa, więc muzyka gra dalej', async () => {
  await doTreningu({ dzwiek: false });
  await calaSeria();
  expect(czuwania).toBe(0);
  await kliknij('Dźwięk i wibracja');
  expect(czuwania).toBe(1);
});

test('w treningu bez przerw głos zapowiada serię od razu po poprzedniej', async () => {
  await doTreningu({ treningi: [{ ...PROBNY, przerwa: 0 }] });
  await mija(5.2);
  slychac = [];
  await mija(45.2);
  expect(naEkranie()).toContain('Pomiń odliczanie');
  expect(slychac).toEqual(['ksylofon', DESKA, 'seria-druga']);
});

test('przy wyłączonym dźwięku głos milczy na starcie i po przerwie', async () => {
  await doTreningu({ dzwiek: false });
  await calaSeria();
  await mija(30.2);
  expect(naEkranie()).toContain('Pomiń odliczanie');
  expect(slychac).toEqual([]);
});

test('stuknięcie, które zmienia fazę, urywa zapowiedź, a pauza nie', async () => {
  krotkie = false;
  await doTreningu();
  const przedtem = przerwane;
  await mija(1);
  await kliknij('Zatrzymaj odliczanie');
  expect(przerwane).toBe(przedtem);
  await kliknij('Wznów odliczanie');
  await kliknij('Pomiń odliczanie');
  expect(naEkranie()).toContain('Zakończ serię');
  expect(przerwane).toBe(przedtem + 1);
  expect(slychac).toEqual([DESKA]);
});

test('stuknięcie w zegar zatrzymuje przerwę i oddaje resztę czasu', async () => {
  await doTreningu();
  await calaSeria();
  await mija(10);
  expect(sterowanie()).toEqual(['Zatrzymaj przerwę', 'Pomiń przerwę']);
  expect([...document.querySelectorAll('.kolo button')].map(nazwa)).toEqual(['Zatrzymaj przerwę']);
  await kliknij('Zatrzymaj przerwę');
  const stoi = zegar();
  expect(stoi).toMatch(/^0:(19|20)$/);
  await mija(100);
  expect(zegar()).toBe(stoi);
  expect(document.querySelector('.kolo .podpis')?.textContent).toBe('pauza');
  expect(status()).toMatch(/^Zatrzymane\. Przerwa\. /);
  expect(sterowanie()).toEqual(['Wznów przerwę', 'Pomiń przerwę']);

  await kliknij('Wznów przerwę');
  expect(zegar()).toBe(stoi);
  expect(document.querySelector('.kolo .podpis')?.textContent).toBe('przerwa');
  expect(status()).toMatch(/^Przerwa\. /);
  await mija(18);
  expect(sterowanie()).toEqual(['Zatrzymaj przerwę', 'Pomiń przerwę']);
  await mija(2.4);
  expect(sterowanie()).toEqual(['Zatrzymaj odliczanie', 'Pomiń odliczanie']);
});

test('zatrzymaną przerwę da się pominąć, a następne odliczanie idzie od razu', async () => {
  await doTreningu();
  await calaSeria();
  await mija(1);
  await kliknij('Zatrzymaj przerwę');
  await kliknij('Pomiń przerwę');
  expect(sterowanie()).toEqual(['Zatrzymaj odliczanie', 'Pomiń odliczanie']);
  await mija(5.2);
  expect(sterowanie()).toEqual(['Zatrzymaj serię', 'Zakończ serię']);
});

test('serię na czas da się zatrzymać, wznowić i zakończyć z pauzy z krótszym czasem', async () => {
  await doTreningu();
  await mija(5.2);
  await mija(10);
  await kliknij('Zatrzymaj serię');
  await mija(60);
  await kliknij('Wznów serię');
  await mija(10);
  await kliknij('Zatrzymaj serię');
  await mija(60);
  await kliknij('Zakończ serię');
  expect(naTelefonie().wToku?.wykonane[0]).toEqual([{ ile: 20, kg: null }]);
  expect(sterowanie()).toEqual(['Zatrzymaj przerwę', 'Pomiń przerwę']);
});

/** Dwie serie po 12 powtórzeń, czyli po 36 s. */
const SAM_MOST: Trening = { ...PROBNY, cwiczenia: [{ ...MOST, serie: 2 }] };
const powtorzenia = () => document.querySelector('.kolo .liczba')?.textContent;
const podpis = () => document.querySelector('.kolo .podpis')?.textContent;

test('w serii na powtórzenia zegar rusza sam, a stuknięcie zatrzymuje go i wznawia', async () => {
  await doTreningu({ treningi: [SAM_MOST] });
  expect(zegar()).toBe('0:36');
  expect(powtorzenia()).toBe('12');
  expect(podpis()).toBe('z 12 powtórzeń');
  expect(sterowanie()).toEqual(['Zatrzymaj serię', 'Zrobione']);
  await mija(10);
  expect(zegar()).toBe('0:26');

  await kliknij('Zatrzymaj serię');
  await mija(60);
  expect(zegar()).toBe('0:26');
  expect(podpis()).toBe('z 12 powtórzeń');
  expect(status()).toMatch(/^Zatrzymane\. Seria 1 z 2/);
  expect(sterowanie()).toEqual(['Wznów serię', 'Zrobione']);

  await kliknij('Wznów serię');
  await mija(6);
  expect(zegar()).toBe('0:20');
});

test('na 0:00 seria na powtórzenia czeka w ciszy na „Zrobione”', async () => {
  await doTreningu({ treningi: [SAM_MOST] });
  await kliknij('Dodaj powtórzenie');
  expect(powtorzenia()).toBe('13');
  expect(zegar()).toBe('0:36');
  slychac = [];
  await mija(100);
  expect(zegar()).toBe('0:00');
  expect(slychac).toEqual([]);
  expect(sterowanie()).toEqual(['Zrobione']);
  expect(document.querySelectorAll('.kolo button')).toHaveLength(0);
  expect(naTelefonie().wToku?.wykonane.flat() ?? []).toEqual([]);

  await kliknij('Zrobione');
  expect(naTelefonie().wToku?.wykonane).toEqual([[{ ile: 13, kg: null }]]);
  expect(sterowanie()).toEqual(['Zatrzymaj przerwę', 'Pomiń przerwę']);
});

const tytulObjasnien = () => document.querySelector('#objasnienia-tytul')?.textContent;
const wpisObjasnien = () => (history.state as { objasnienia?: true } | null)?.objasnienia === true;
const DESKA_1 = 'Deska na kolanach';

test('objaśnienia zatrzymują przerwę, a po zamknięciu oddają resztę czasu', async () => {
  await doTreningu();
  await calaSeria();
  await mija(10);
  const przed = zegar();
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  expect(tytulObjasnien()).toBe(DESKA_1);
  for (const napis of ['Jak zrobić', 'Najczęstszy błąd', 'Łatwiej', 'Trudniej', 'Twoja ścieżka'])
    expect(okno()?.textContent).toContain(napis);
  slychac = [];
  await mija(100);
  expect(tytulObjasnien()).toBe(DESKA_1);
  expect(zegar()).toBe(przed);
  await kliknij('Zamknij');
  expect(okno()).toBeNull();
  expect(zegar()).toBe(przed);
  expect(status()).toMatch(/^Przerwa\. /);
  expect(wpisObjasnien()).toBe(false);
  await mija(20.2);
  expect(sterowanie()).toEqual(['Zatrzymaj odliczanie', 'Pomiń odliczanie']);
  expect(slychac).toEqual(['ksylofon', DESKA, 'seria-druga']);
});

test('objaśnienia zatrzymują serię na czas, a wskazówka otwiera to samo', async () => {
  await doTreningu();
  await mija(5.2);
  await mija(10);
  const przed = zegar();
  await kliknij(`Jak zrobić: ${DESKA_1}`);
  await mija(60);
  await kliknij('Zamknij objaśnienia');
  expect(zegar()).toBe(przed);
  await mija(1);
  expect(sterowanie()).toEqual(['Zatrzymaj serię', 'Zakończ serię']);
  await kliknij('Zakończ serię');
  expect(naTelefonie().wToku?.wykonane[0]).toEqual([{ ile: 11, kg: null }]);
});

test('objaśnienia otwarte tuż po zmianie fazy też zatrzymują zegar', async () => {
  await doTreningu();
  await calaSeria();
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  await mija(60);
  expect(zegar()).toBe('0:30');
  await kliknij('Zamknij');
  expect(zegar()).toBe('0:30');
  await mija(1);
  expect(zegar()).toBe('0:29');
});

test('objaśnienia otwarte na 0:00 czekają, a następna faza zaczyna się po nich', async () => {
  await doTreningu();
  await calaSeria();
  // Czas przerwy mija, zanim zegar zdąży to zauważyć.
  vi.setSystemTime(Date.now() + 31_000);
  slychac = [];
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  await mija(5);
  expect(zegar()).toBe('0:00');
  expect(slychac).toEqual([]);
  await kliknij('Zamknij');
  await mija(0.2);
  expect(status()).toMatch(/^Przygotuj się\. /);
  expect(slychac).toEqual(['ksylofon', DESKA, 'seria-druga']);
});

test('na 0:00 serii na powtórzenia objaśnienia niczego nie kończą', async () => {
  await doTreningu({ treningi: [{ ...PROBNY, cwiczenia: [{ ...MOST, id: 'przysiad' }] }] });
  await mija(100);
  expect(zegar()).toBe('0:00');
  const ludzik = przyciski()
    .map(nazwa)
    .find((n) => n.startsWith('Pokaż objaśnienia'));
  await kliknij(ludzik ?? '');
  expect(tytulObjasnien()).toBeDefined();
  await mija(5);
  await kliknij('Zamknij');
  await mija(1);
  expect(zegar()).toBe('0:00');
  expect(sterowanie()).toEqual(['Zrobione']);
});

test('zegar zatrzymany ręcznie zostaje zatrzymany po objaśnieniach', async () => {
  await doTreningu();
  await calaSeria();
  await mija(1);
  await kliknij('Zatrzymaj przerwę');
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  await mija(5);
  await kliknij('Zamknij');
  await mija(1);
  expect(status()).toMatch(/^Zatrzymane\. Przerwa\. /);
  expect(sterowanie()).toEqual(['Wznów przerwę', 'Pomiń przerwę']);
});

test('deska bokiem: objaśnienia w połowie serii nie gubią sygnału ani go nie powtarzają', async () => {
  const cwiczenia = PROBNY.cwiczenia.map((c) => ({ ...c, id: 'deska-bokiem' }));
  await doTreningu({ treningi: [{ ...PROBNY, cwiczenia }] });
  await mija(5.2);
  await mija(14);
  expect(sygnaly).toHaveBeenCalledTimes(1);
  // Połowa mija między odświeżeniami zegara.
  vi.setSystemTime(Date.now() + 1_150);
  await kliknij('Pokaż objaśnienia: Deska bokiem, kolana');
  expect(sygnaly).toHaveBeenCalledTimes(2);
  await mija(20);
  await kliknij('Zamknij');
  await mija(5);
  expect(sygnaly).toHaveBeenCalledTimes(2);
});

test('objaśnienia rozgrzewki zatrzymują ruch i mówią, jak go zrobić', async () => {
  await otworz('#szczegoly/probny');
  await kliknij('Start treningu');
  await kliknij('Pokaż objaśnienia: Marsz w miejscu');
  expect(okno()?.textContent).toContain('machaj rękami w rytm kroków');
  const naglowki = [...(okno()?.querySelectorAll('h3') ?? [])].map((h) => h.textContent);
  expect(naglowki).toEqual(['Jak zrobić', 'Najczęstszy błąd', 'Łatwiej', 'Trudniej']);
  await mija(200);
  expect(zegar()).toBe('3:00');
  await kliknij('Zamknij');
  await mija(10);
  expect(zegar()).toBe('2:50');
  expect(status()).toBe('Marsz w miejscu');

  await kliknij('Zatrzymaj ruch');
  await kliknij('Jak zrobić: Marsz w miejscu');
  await kliknij('Zamknij');
  await mija(10);
  expect(status()).toBe('Zatrzymane. Marsz w miejscu');
  expect(zegar()).toBe('2:50');
});

test('„wstecz” zamyka tylko objaśnienia, a drugie pyta o zakończenie treningu', async () => {
  await doTreningu();
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  expect(wpisObjasnien()).toBe(true);
  await wstecz();
  expect(okno()).toBeNull();
  expect(location.hash).toBe('#trening');
  expect(naEkranie()).toContain('Ćwiczenie 1 z 1');
  await wstecz();
  expect(tytulOkna()).toBe('Zakończyć trening?');
  expect(location.hash).toBe('#trening');
});

test('po zamknięciu objaśnień przyciskiem pierwsze „wstecz” pyta o zakończenie treningu', async () => {
  await doTreningu();
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  await kliknij('Zamknij');
  await wstecz();
  expect(tytulOkna()).toBe('Zakończyć trening?');
});

test('Escape i okno zamknięte przez przeglądarkę zamykają objaśnienia i zdejmują wpis', async () => {
  await doTreningu();
  const escape = new Event('cancel', { cancelable: true });
  for (const zamknij of [() => okno()?.dispatchEvent(escape), () => okno()?.close()]) {
    await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
    expect(wpisObjasnien()).toBe(true);
    zamknij();
    await odswiez();
    expect(okno()).toBeNull();
    expect(wpisObjasnien()).toBe(false);
    expect(location.hash).toBe('#trening');
    expect(status()).not.toContain('Zatrzymane');
  }
  expect(escape.defaultPrevented).toBe(true);
});

test('drugie szybkie stuknięcie X w objaśnieniach nie pyta o koniec treningu', async () => {
  await doTreningu();
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  await kliknij('Zamknij objaśnienia');
  await kliknij('Zakończ trening');
  expect(okno()).toBeNull();
  await mija(1);
  await kliknij('Zakończ trening');
  expect(tytulOkna()).toBe('Zakończyć trening?');
});

test('drugie szybkie stuknięcie „Zamknij” w Szczegółach nie zaczyna treningu', async () => {
  await otworz('#szczegoly/probny');
  const wiersz = przyciski().find((p) => p.textContent.includes(DESKA_1));
  wiersz?.click();
  await odswiez();
  expect(tytulObjasnien()).toBe(DESKA_1);
  expect(naEkranie()).toContain('Start treningu');
  await kliknij('Zamknij');
  await kliknij('Start treningu');
  expect(location.hash).toBe('#szczegoly/probny');
  expect(naEkranie()).not.toContain('Rozgrzewka');
  await mija(1);
  await kliknij('Start treningu');
  expect(naEkranie()).toContain('Rozgrzewka');
});

/** Pociągnięcie nazwy: o ile pikseli w dół i ile milisekund palec stoi przed puszczeniem. */
async function pociagnij(piksele: number, postoj: number) {
  const nazwaCwiczenia = document.querySelector('#objasnienia-tytul');
  const palec = (rodzaj: string, clientY: number) =>
    nazwaCwiczenia?.dispatchEvent(
      new PointerEvent(rodzaj, { bubbles: true, isPrimary: true, pointerId: 1, clientY }),
    );
  palec('pointerdown', 20);
  await odswiez();
  palec('pointermove', 20 + piksele);
  await new Promise((r) => setTimeout(r, postoj));
  palec('pointerup', 20 + piksele);
  await odswiez();
}

test('pociągnięcie nazwy w dół zamyka objaśnienia także przy ograniczeniu ruchu', async () => {
  await doTreningu();
  await kliknij(`Pokaż objaśnienia: ${DESKA_1}`);
  await pociagnij(30, 150);
  expect(tytulObjasnien()).toBe(DESKA_1);
  await pociagnij(100, 150);
  expect(okno()).toBeNull();
  expect(wpisObjasnien()).toBe(false);
});

test('własne ćwiczenie w treningu ma samą wskazówkę i niczego nie otwiera', async () => {
  const cwiczenia = PROBNY.cwiczenia.map((c) => ({ ...c, id: 'wlasne-1', nazwa: 'Mój ruch' }));
  await doTreningu({ treningi: [{ ...PROBNY, cwiczenia }] });
  expect(naEkranie()).toContain('ciało w linii');
  expect(
    przyciski()
      .map(nazwa)
      .filter((n) => /objaśnienia|Jak zrobić/.test(n)),
  ).toEqual([]);
});

const WLASNE = {
  id: 'wlasne-9',
  nazwa: 'Pajacyki',
  wskazowka: 'lekko na palcach',
  partia: 'Nogi',
  rodzaj: 'powtorzenia',
  serie: 3,
  ile: 10,
  hantle: 0,
} as const;

/** Biblioteka, zakładka „Ćwiczenia”, z otwartymi objaśnieniami. */
async function wBibliotece(cwiczenie: string) {
  await otworz('#start', { cwiczenia: [WLASNE] });
  location.hash = '#biblioteka';
  await odswiez();
  await kliknij('Ćwiczenia');
  przyciski()
    .find((p) => p.querySelector('.nazwa')?.textContent === cwiczenie)
    ?.click();
  await odswiez();
  expect(tytulObjasnien()).toBe(cwiczenie);
}

/** Kroki „Jak zrobić” i błąd, które da się stuknąć, w kolejności z ekranu. */
const czesci = () => [...(okno()?.querySelectorAll<HTMLElement>('button[aria-pressed]') ?? [])];
const wcisniete = () => czesci().map((p) => p.getAttribute('aria-pressed') === 'true');
/** Znaki na ludziku w objaśnieniach: ile linii i czy to błąd; null, gdy nic nie świeci. */
const znaki = () => {
  const grupa = okno()?.querySelector('.znaki');
  if (!grupa) return null;
  return {
    linie: grupa.querySelectorAll('polyline').length,
    blad: grupa.classList.contains('znaki-bledu'),
  };
};

async function stuknijCzesc(numer: number) {
  czesci()[numer]?.click();
  await odswiez();
}

async function wskaznik(rodzaj: string, numer: number, pointerType: string) {
  czesci()[numer]?.dispatchEvent(new PointerEvent(rodzaj, { pointerType }));
  await odswiez();
}

test('stuknięty krok objaśnień świeci na ludziku, drugie stuknięcie gasi, a inne przełącza', async () => {
  await wBibliotece('Przysiad');
  expect(czesci().map((p) => p.textContent.trim().slice(0, 8))).toEqual([
    '1.Stań t',
    '2.Z wdec',
    '3.Z wyde',
    'Pięty si',
  ]);
  expect(wcisniete()).toEqual([false, false, false, false]);
  expect(znaki()).toBeNull();

  // Brzuch.
  await stuknijCzesc(0);
  expect(znaki()).toEqual({ linie: 1, blad: false });
  expect(wcisniete()).toEqual([true, false, false, false]);
  await stuknijCzesc(0);
  expect(znaki()).toBeNull();
  expect(wcisniete()).toEqual([false, false, false, false]);

  // Dwie stopy, a potem błąd: dwie pięty i dwa kolana.
  await stuknijCzesc(2);
  expect(znaki()).toEqual({ linie: 2, blad: false });
  await stuknijCzesc(3);
  expect(znaki()).toEqual({ linie: 4, blad: true });
  expect(wcisniete()).toEqual([false, false, false, true]);
});

test('najechanie myszą pokazuje miejsca i oddaje wybrane, a palec niczego nie najeżdża', async () => {
  await wBibliotece('Przysiad');
  await wskaznik('pointerenter', 3, 'touch');
  expect(znaki()).toBeNull();

  await wskaznik('pointerenter', 3, 'mouse');
  expect(znaki()).toEqual({ linie: 4, blad: true });
  expect(wcisniete()).toEqual([false, false, false, false]);
  await wskaznik('pointerleave', 3, 'mouse');
  expect(znaki()).toBeNull();

  await stuknijCzesc(0);
  await wskaznik('pointerenter', 3, 'mouse');
  expect(znaki()).toEqual({ linie: 4, blad: true });
  await wskaznik('pointerleave', 3, 'mouse');
  expect(znaki()).toEqual({ linie: 1, blad: false });
});

test('Biblioteka zostaje pod objaśnieniami, a „wstecz” wraca do niej', async () => {
  await wBibliotece('Przysiad');
  await wstecz();
  expect(okno()).toBeNull();
  expect(location.hash).toBe('#biblioteka');
  expect(naEkranie()).toContain('Biblioteka');
  await wstecz();
  expect(location.hash).toBe('#start');
});

test('po odświeżeniu strony z otwartymi objaśnieniami „wstecz” działa za pierwszym razem', async () => {
  await wBibliotece('Przysiad');
  // Wpis w historii przeżywa odświeżenie, a okno nie.
  const stan: unknown = history.state;
  if (aplikacja) await unmount(aplikacja);
  await odswiez();
  history.pushState(stan, '');
  aplikacja = mount(App, { target: document.body });
  await odswiez();
  expect(wpisObjasnien()).toBe(false);
  expect(naEkranie()).toContain('Biblioteka');
  await wstecz();
  expect(location.hash).toBe('#start');
});

test('„wstecz” ze Szczegółów otwartych z objaśnień wraca do Biblioteki za pierwszym razem', async () => {
  await wBibliotece('Przysiad');
  // Udawane replace() dopisuje wpis zamiast go podmienić, a prawdziwe zgłasza też zmianę adresu.
  vi.spyOn(location, 'replace').mockImplementation((adres) => {
    history.replaceState(null, '', adres);
  });
  const link = [...(okno()?.querySelectorAll('a') ?? [])].find((a) => a.hash.includes('cale'));
  const ile = history.length;
  link?.click();
  await odswiez();
  expect(location.hash).toBe(link?.hash);
  expect(history.length).toBe(ile);
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Start treningu');
  await wstecz();
  expect(location.hash).toBe('#biblioteka');
  expect(naEkranie()).toContain('Biblioteka');
  await wstecz();
  expect(location.hash).toBe('#start');
});

test('„Zmień” i „Usuń” przy własnym ćwiczeniu zdejmują wpis objaśnień z historii', async () => {
  for (const [napis, tytul] of [
    ['Zmień', 'Zmień ćwiczenie'],
    ['Usuń', 'Usunąć „Pajacyki”?'],
  ] as const) {
    await wBibliotece('Pajacyki');
    expect(okno()?.textContent).toContain('lekko na palcach');
    await kliknij(napis);
    expect(tytulOkna()).toBe(tytul);
    expect(wpisObjasnien()).toBe(false);
    expect(location.hash).toBe('#biblioteka');
    await wstecz();
    expect(location.hash).toBe('#start');
    if (aplikacja) await unmount(aplikacja);
    aplikacja = null;
  }
});

test('„Pomiń tylko to ćwiczenie” i wyjście z rozgrzewki urywają zapowiedź', async () => {
  krotkie = false;
  await doRozgrzewki({ treningi: [Z_MOSTEM] });
  await kliknij('Przerwij rozgrzewkę');
  await kliknij('Wyjdź');
  expect(przerwane).toBe(1);

  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
  expect(przerwane).toBe(2);
  await kliknij('Zakończ trening');
  await kliknij('Pomiń tylko to ćwiczenie');
  expect(naEkranie()).toContain('Ćwiczenie 2 z 2');
  expect(przerwane).toBe(3);
});

test('„Odrzuć” urywa zapowiedź', async () => {
  krotkie = false;
  await doTreningu();
  const przedtem = przerwane;
  await kliknij('Zakończ trening');
  expect(przerwane).toBe(przedtem);
  await kliknij('Odrzuć');
  expect(przerwane).toBe(przedtem + 1);
});

test('„Zakończ i zapisz” urywa zapowiedź', async () => {
  await doTreningu();
  await calaSeria();
  krotkie = false;
  await mija(30.2);
  expect(slychac.at(-1)).toBe('ksylofon');
  await kliknij('Zakończ trening');
  const przedtem = przerwane;
  await kliknij('Zakończ i zapisz');
  expect(przerwane).toBe(przedtem + 1);
});

test('sesję z Historii da się otworzyć, zostawić i usunąć', async () => {
  const sesje = [
    sesja('Nowsza', '2026-12-28T17:00:00.000Z'),
    sesja('Starsza', '2026-12-26T17:00:00.000Z'),
  ];
  await otworz('#historia', { sesje });
  const wiersz = () =>
    przyciski()
      .map(nazwa)
      .find((n) => n.includes('Nowsza')) ?? '';

  await kliknij(wiersz());
  expect(tytulOkna()).toBe('Nowsza');
  expect(okno()?.textContent).toContain('Deska');
  await kliknij('Zamknij');
  expect(okno()).toBeNull();

  await kliknij(wiersz());
  await kliknij('Usuń');
  expect(tytulOkna()).toBe('Usunąć sesję?');
  await kliknij('Zostaw');
  expect(okno()).toBeNull();
  expect(naTelefonie().sesje).toHaveLength(2);

  await kliknij(wiersz());
  await kliknij('Usuń');
  await kliknij('Usuń sesję');
  expect(okno()).toBeNull();
  expect(naEkranie()).not.toContain('Nowsza');
  expect(naEkranie()).toContain('Starsza');
  expect(naTelefonie().sesje.map((s) => s.nazwa)).toEqual(['Starsza']);
});

test('rozgrzewka rusza sama i bez stukania prowadzi przez wszystkie ruchy do pierwszej serii', async () => {
  await otworz('#szczegoly/probny');
  await kliknij('Start treningu');
  expect(zegar()).toBe('3:00');
  expect(sterowanie()).toEqual(['Zatrzymaj ruch', 'Pomiń rozgrzewkę', 'Pomiń ruch']);
  for (const [i, ruch] of RUCHY.entries()) {
    expect(status()).toBe(ruch.nazwa);
    expect(naEkranie()).toContain(`Ruch ${i + 1} z ${RUCHY.length}`);
    await mija(ruch.sekundy + 0.2);
  }
  expect(sygnaly).toHaveBeenCalledTimes(RUCHY.length);
  expect(naEkranie()).toContain('Ćwiczenie 1 z 1');
  expect(naEkranie()).toContain('Seria 1 z 2');
});

test('„Pomiń ruch” przechodzi dalej bez sygnału, a zatrzymany ruch stoi do wznowienia', async () => {
  await doRozgrzewki();
  await kliknij('Pomiń ruch');
  expect(status()).toBe('Pięty w przód');
  expect(sygnaly).not.toHaveBeenCalled();
  await mija(1);
  await kliknij('Zatrzymaj ruch');
  await mija(200);
  expect(status()).toBe('Zatrzymane. Pięty w przód');
  expect(zegar()).toBe('0:59');
  await kliknij('Wznów ruch');
  await mija(59.2);
  expect(status()).toBe('Unoszenie kolan');
});

test('drugie szybkie stuknięcie „Start treningu” nic nie zatrzymuje ani nie pomija', async () => {
  await otworz('#szczegoly/probny');
  await kliknij('Start treningu');
  await kliknij('Zatrzymaj ruch');
  await kliknij('Pomiń ruch');
  await kliknij('Pomiń rozgrzewkę');
  expect(status()).toBe('Marsz w miejscu');
  await mija(1);
  expect(zegar()).toBe('2:59');
});

test('X i „wstecz” tuż po starcie rozgrzewki pytają, czy ją przerwać', async () => {
  await otworz('#szczegoly/probny');
  await kliknij('Start treningu');
  await kliknij('Przerwij rozgrzewkę');
  expect(tytulOkna()).toBe('Przerwać rozgrzewkę?');
  await kliknij('Wróć do rozgrzewki');
  await wstecz();
  expect(tytulOkna()).toBe('Przerwać rozgrzewkę?');
  expect(location.hash).toBe('#trening');
});

test('kreski na górze przenoszą między ruchami rozgrzewki, też wstecz', async () => {
  await doRozgrzewki();
  await kliknij('Zatrzymaj ruch');
  await kliknij('Przejdź do: Krążenia barków');
  expect(naEkranie()).toContain('Ruch 4 z 5');
  await kliknij('Przejdź do: Pięty w przód');
  expect(naEkranie()).toContain('Ruch 2 z 5');
  expect(document.querySelector('[role=status]')?.textContent).toBe('Zatrzymane. Pięty w przód');
});

const NA_EKRANIE_ZOSTALO = (n: string) => /^(Deska|M Most|Zrób|Pomiń)/.test(n);

test('kreski na górze przenoszą między ćwiczeniami, a na końcu jest ekran z ominiętymi', async () => {
  const przysiad = { ...MOST, id: 'przysiad-probny', nazwa: 'Przysiad próbny' };
  await doTreningu({ treningi: [{ ...Z_MOSTEM, cwiczenia: [...Z_MOSTEM.cwiczenia, przysiad] }] });
  await calaSeria();
  await kliknij('Przejdź do: Przysiad próbny');
  expect(naEkranie()).toContain('Ćwiczenie 3 z 3');
  expect(naEkranie()).toContain('Następna: seria 1 z 1');
  expect(naEkranie()).toContain('Po tej serii Zostało do zrobienia: 2 ćwiczenia');
  expect(przyciski().map(nazwa)).toContain('Przejdź do: Deska na kolanach, 1 z 2 serii');
  expect(przyciski().map(nazwa)).toContain('Przejdź do: Most, pominięte');
  await mija(30.2);
  await kliknij('Zrobione');

  expect(status()).toBe('Zostało do zrobienia');
  expect(naEkranie()).toContain('Zostały 2 ćwiczenia');
  expect(przyciski().map(nazwa).filter(NA_EKRANIE_ZOSTALO)).toEqual([
    'Deska na kolanach 1 z 2 serii 1×20 s',
    'M Most pominięte 1×12',
    'Zrób wszystkie',
    'Pomiń i zakończ',
  ]);
  // Drugie szybkie stuknięcie „Zrobione” trafia w przyciski, które właśnie się pokazały.
  await kliknij('Pomiń i zakończ');
  await kliknij('Zrób wszystkie');
  await kliknij('M Most pominięte 1×12');
  expect(status()).toBe('Zostało do zrobienia');

  await mija(1);
  await kliknij('Zakończ trening');
  expect(przyciski().map(nazwa)).toEqual(['Wróć do treningu', 'Zakończ i zapisz', 'Odrzuć']);
  await kliknij('Wróć do treningu');

  await kliknij('M Most pominięte 1×12');
  expect(naEkranie()).toContain('Ćwiczenie 2 z 3');
  await mija(1);
  await kliknij('Zrobione');
  expect(naEkranie()).toContain('Zostało 1 ćwiczenie');
  expect(przyciski().map(nazwa)).toContain('Zrób teraz');
  await mija(1);
  await kliknij('Pomiń i zakończ');
  expect(naEkranie()).toContain('Trening zakończony');
  expect(naTelefonie().wToku?.zakonczony).toBe(true);
  await kliknij('Zapisz sesję');
  expect(naTelefonie().sesje[0]?.cwiczenia.map((c) => c.serie.length)).toEqual([1, 1, 1]);
});

test('„Pomiń i zakończ” bez żadnej zrobionej serii pyta tak jak X', async () => {
  await doTreningu({ treningi: [Z_MOSTEM] });
  await kliknij('Przejdź do: Most');
  await kliknij('Zakończ trening');
  await kliknij('Pomiń tylko to ćwiczenie');
  expect(status()).toBe('Zostało do zrobienia');
  await mija(1);
  await kliknij('Pomiń i zakończ');
  expect(tytulOkna()).toBe('Zakończyć trening?');
  expect(przyciski().map(nazwa)).toEqual(['Wróć do treningu', 'Odrzuć']);
});

test('po ostatniej serii na czas gra ksylofon, a głos nie zapowiada niczego z listy', async () => {
  await doTreningu({ treningi: [{ ...Z_MOSTEM, cwiczenia: [MOST, ...PROBNY.cwiczenia] }] });
  await kliknij('Przejdź do: Deska na kolanach');
  await calaSeria();
  await mija(30.2);
  await mija(5.2);
  await kliknij('Zakończ trening');
  slychac = [];
  await mija(45.2);
  expect(okno()).toBeNull();
  expect(status()).toBe('Zostało do zrobienia');
  expect(slychac).toEqual(['ksylofon']);
});

test('„wstecz” w trakcie ruchu pyta, a „Wyjdź” wraca do Szczegółów', async () => {
  await doRozgrzewki();
  await wstecz();
  expect(tytulOkna()).toBe('Przerwać rozgrzewkę?');
  expect(location.hash).toBe('#trening');
  await kliknij('Wróć do rozgrzewki');
  expect(okno()).toBeNull();
  expect(naEkranie()).toContain('Ruch 1 z 5');

  await kliknij('Przerwij rozgrzewkę');
  await kliknij('Wyjdź');
  expect(okno()).toBeNull();
  expect(location.hash).toBe('#szczegoly/probny');
  expect(naEkranie()).toContain('Start treningu');
  expect(naTelefonie().wToku).toBeNull();
});

test('Start bez planu na ten tydzień prowadzi do Planu', async () => {
  const link = () =>
    [...document.querySelectorAll('a')].find((a) => nazwa(a) === 'Zaplanuj tydzień');
  const dni = [{ treningId: PROBNY.id, nazwa: PROBNY.nazwa }, null, null, null, null, null, null];

  await otworz('#start', { plan: [{ poniedzialek: '2026-12-21', dni }] });
  link()?.click();
  await odswiez();
  expect(location.hash).toBe('#plan');
  expect(document.querySelector('h1')?.textContent).toBe('Plan');

  if (aplikacja) await unmount(aplikacja);
  await otworz('#start', { plan: [{ poniedzialek: '2026-12-28', dni }] });
  expect(naEkranie()).toContain('Z planu');
  expect(link()).toBeUndefined();
});

test('podpis „3 treningi” pokazuje pełne nazwy, gdy któryś trening ma zmienioną', async () => {
  const a = TRENINGI.filter((t) => t.id === 'cale-cialo-z-hantlami');
  await otworz('#plan', { treningi: a.map((t) => ({ ...t, nazwa: 'Poranny' })) });
  await kliknij('Wypełnij tydzień');
  await kliknij('3 treningi pon Poranny · śr Całe ciało B · pt Poranny');
  expect(naTelefonie().plan?.[0]?.dni[0]?.nazwa).toBe('Poranny');
});

/** Sesja „Całe ciało 15” z samymi pompkami na pierwszym stopniu. */
const zPompkami = (poczatek: string): Sesja => ({
  ...sesja('Całe ciało 15', poczatek),
  treningId: 'cale-cialo-15',
  cwiczenia: [
    {
      cwiczenieId: 'pompki-na-kolanach',
      nazwa: 'Pompki przy blacie',
      rodzaj: 'powtorzenia',
      hantle: 0,
      stopien: 1,
      plan: { serie: 3, ile: 12 },
      serie: [12, 12, 12].map((ile) => ({ ile, kg: null })),
    },
  ],
});
const DWA_PELNE = [zPompkami('2026-12-28T17:00:00.000Z'), zPompkami('2026-12-26T17:00:00.000Z')];

test('„3 treningi” w następnym tygodniu wstawia kolejność odwrotną, taką jak w podpisie', async () => {
  await otworz('#plan');
  const tydzien = (numer: number) =>
    naTelefonie().plan?.[numer]?.dni.flatMap((p) => (p ? [p.nazwa] : []));
  await kliknij('Wypełnij tydzień');
  await kliknij('3 treningi Całe ciało: pon A · śr B · pt A');
  expect(tydzien(0)).toEqual(['Całe ciało A', 'Całe ciało B', 'Całe ciało A']);
  await kliknij('Następny tydzień');
  await kliknij('Wypełnij tydzień');
  await kliknij('3 treningi Całe ciało: pon B · śr A · pt B');
  expect(tydzien(1)).toEqual(['Całe ciało B', 'Całe ciało A', 'Całe ciało B']);
});

test('„Tak” na karcie stopnia od razu zmienia ćwiczenie na trudniejsze', async () => {
  await otworz('#szczegoly/cale-cialo-15', { sesje: DWA_PELNE });
  expect(naEkranie()).toContain('Gotowe na więcej?');
  expect(naEkranie()).toContain('stopień 1 z 4');
  await mija(1);
  await kliknij('Tak');
  expect(naEkranie()).not.toContain('Gotowe na więcej?');
  expect(naEkranie()).toContain('stopień 2 z 4');
  expect(naTelefonie().stopnie).toEqual([
    { treningId: 'cale-cialo-15', cwiczenieId: 'pompki-na-kolanach', stopien: 2 },
  ]);
});

test('podwójne stuknięcie „Tak” nie odpowiada na następne pytanie', async () => {
  const pompki = CALE_CIALO_15.cwiczenia.find((c) => c.id === 'pompki-na-kolanach')!;
  const obie = { ...CALE_CIALO_15, cwiczenia: [pompki, { ...pompki, id: 'pompki' }] };
  const sesje = DWA_PELNE.map((s) => ({
    ...s,
    cwiczenia: s.cwiczenia.flatMap((c) => [c, { ...c, cwiczenieId: 'pompki' }]),
  }));
  await otworz('#szczegoly/cale-cialo-15', { sesje, treningi: [obie] });
  await mija(1);
  await kliknij('Tak');
  await kliknij('Tak');
  expect(naTelefonie().stopnie).toHaveLength(1);
  await mija(1);
  await kliknij('Tak');
  expect(naTelefonie().stopnie).toHaveLength(2);
});

test('„Jeszcze nie” chowa kartę, a trening rusza na starym stopniu i go zapisuje', async () => {
  const bezInnych = {
    ...CALE_CIALO_15,
    cwiczenia: CALE_CIALO_15.cwiczenia.filter((c) => c.id === 'pompki-na-kolanach'),
  };
  await otworz('#szczegoly/cale-cialo-15', { sesje: DWA_PELNE, treningi: [bezInnych] });
  await mija(1);
  await kliknij('Jeszcze nie');
  expect(naEkranie()).not.toContain('Gotowe na więcej?');
  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
  await mija(1);
  expect(naEkranie()).toContain('Pompki przy blacie');
  expect(naEkranie()).toContain('z 12 powtórzeń');
  await kliknij('Zrobione');
  await kliknij('Zakończ trening');
  await kliknij('Zakończ i zapisz');
  await kliknij('Zapisz sesję');
  expect(naTelefonie().sesje[0]?.cwiczenia[0]).toMatchObject({
    cwiczenieId: 'pompki-na-kolanach',
    nazwa: 'Pompki przy blacie',
    stopien: 1,
  });
});

/** „Nogi i pośladki” z samym przysiadem z hantlami. */
const Z_HANTLAMI = {
  ...NOGI_I_POSLADKI,
  cwiczenia: NOGI_I_POSLADKI.cwiczenia.filter((c) => c.id === 'przysiad-z-hantlami'),
};

test('trening z hantlami rusza od 2 kg, a okno ciężaru ma tylko przyciski 2 i 6 kg', async () => {
  await otworz('#szczegoly/nogi-i-posladki', { treningi: [Z_HANTLAMI] });
  expect(naEkranie()).toContain('stopień 1 z 3 · 2 × 2 kg');
  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
  await mija(1);
  expect(naEkranie()).toContain('8 albo więcej');
  expect(naEkranie()).toContain('· zostaw 2–3 w zapasie');
  await kliknij('Ciężar: 2 × 2 kg, zmień');
  expect(tytulOkna()).toBe('Ciężar jednego hantla');
  const ciezary = [...(okno()?.querySelectorAll('button') ?? [])];
  expect(ciezary.map((b) => b.textContent.trim())).toEqual(['2 kg', '6 kg']);
  expect(ciezary.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
  await kliknij('6 kg');
  expect(okno()).toBeNull();
  await kliknij('Zrobione');
  expect(naTelefonie().wToku?.wykonane[0]).toEqual([{ ile: 8, kg: 6 }]);
});

test('karta stopnia mówi, o jaki ciężar chodzi, a zgoda od razu go zmienia', async () => {
  const sesje = ['2026-12-28T17:00:00.000Z', '2026-12-26T17:00:00.000Z'].map((poczatek) => ({
    ...sesja('Nogi i pośladki', poczatek),
    treningId: 'nogi-i-posladki',
    cwiczenia: [
      {
        cwiczenieId: 'przysiad-z-hantlami',
        nazwa: 'Przysiad z hantlami',
        rodzaj: 'powtorzenia' as const,
        hantle: 2 as const,
        stopien: 1,
        plan: { serie: 3, ile: 20 },
        serie: [20, 20, 20].map((ile) => ({ ile, kg: 2 })),
      },
    ],
  }));
  await otworz('#szczegoly/nogi-i-posladki', { sesje, treningi: [Z_HANTLAMI] });
  const karta = document.querySelector('section.karta')?.textContent.replace(/\s+/g, ' ');
  expect(karta).toContain('Przysiad z hantlami, 2 × 6 kg');
  expect(karta).toContain('Przysiad z hantlami, 2 × 2 kg: dwa razy z rzędu 3×20.');
  expect(karta).toContain('W nowej wersji cel to 3×12.');
  await mija(1);
  await kliknij('Tak');
  expect(naEkranie()).toContain('stopień 2 z 3 · 2 × 6 kg');
});

/** Dwa treningi z pompkami na kolanach, w których ostatnia seria wyszła poniżej ośmiu. */
const PO_SLABSZYCH: Partial<Zapis> = {
  sesje: DWA_PELNE.map((s) => ({
    ...s,
    cwiczenia: s.cwiczenia.map((c) => ({
      ...c,
      nazwa: 'Pompki na kolanach',
      stopien: 2,
      serie: [9, 8, 6].map((ile) => ({ ile, kg: null })),
    })),
  })),
  stopnie: [{ treningId: 'cale-cialo-15', cwiczenieId: 'pompki-na-kolanach', stopien: 2 }],
};

test('po dwóch słabszych treningach „Wróć” od razu daje łatwiejszą wersję', async () => {
  await otworz('#szczegoly/cale-cialo-15', PO_SLABSZYCH);
  const karta = document.querySelector('section.karta')?.textContent.replace(/\s+/g, ' ');
  expect(karta).toContain('Za ciężko?');
  expect(karta).toContain('Pompki na kolanach: dwa razy z rzędu seria poniżej 8.');
  expect(karta).toContain('W łatwiejszej wersji cel to 3×8.');
  expect(karta).not.toContain('Gotowe na więcej?');
  await mija(1);
  await kliknij('Wróć');
  expect(naEkranie()).not.toContain('Za ciężko?');
  expect(naEkranie()).toContain('Pompki przy blacie');
  expect(naTelefonie().stopnie).toEqual([
    { treningId: 'cale-cialo-15', cwiczenieId: 'pompki-na-kolanach', stopien: 1 },
  ]);
});

test('„Zostaję” chowa kartę i zostawia stopień', async () => {
  await otworz('#szczegoly/cale-cialo-15', PO_SLABSZYCH);
  await mija(1);
  await kliknij('Zostaję');
  expect(naEkranie()).not.toContain('Za ciężko?');
  expect(naEkranie()).toContain('stopień 2 z 4');
  expect(naTelefonie().stopnie?.[0]).toMatchObject({ stopien: 2 });
});

test('gdy 3 tygodnie mijają przy otwartej aplikacji, po powrocie do niej cel jest już niższy', async () => {
  const [ostatnia] = DWA_PELNE;
  await otworz('#szczegoly/cale-cialo-15', { sesje: [ostatnia!] });
  const wiersz = () =>
    przyciski().find((p) => p.textContent.includes('Pompki przy blacie'))?.textContent;
  expect(wiersz()).toContain('3×12');
  vi.setSystemTime(new Date('2027-01-19T17:00:00Z'));
  document.dispatchEvent(new Event('visibilitychange'));
  await odswiez();
  expect(wiersz()).toContain('3×8');
});

test('na samym dole Historii jest data i godzina wersji aplikacji', async () => {
  await otworz('#historia');
  const ostatni = document.querySelector('main')?.lastElementChild;
  expect(ostatni?.textContent).toMatch(/^Wersja z \d{1,2} \p{L}+ \d{4}, \d{2}:\d{2}$/u);
});

test('Historia pokazuje postęp bez hantli: najpierw 5 ćwiczeń, a po stuknięciu wszystkie', async () => {
  const zWynikiem = (poczatek: string, ile: number): Sesja => {
    const s = sesja('Próbny', poczatek);
    const wynik = (cwiczenieId: string, nazwa: string) => ({
      ...s.cwiczenia[0]!,
      cwiczenieId,
      nazwa,
      serie: [{ ile, kg: null }],
    });
    const wlasne = [1, 2, 3, 4, 5].map((n) => wynik(`moje-${n}`, `Moje ${n}`));
    return {
      ...s,
      cwiczenia: [{ ...wynik('deska', 'Deska na kolanach'), stopien: 1 }, ...wlasne],
    };
  };
  await otworz('#historia', {
    sesje: [zWynikiem('2026-12-28T17:00:00.000Z', 35), zWynikiem('2026-12-26T17:00:00.000Z', 20)],
  });
  const karta = () =>
    [...document.querySelectorAll('section')].find(
      (s) => s.querySelector('h2')?.textContent === 'Powtórzenia i czas',
    );
  const wiersze = () => [...(karta()?.querySelectorAll('li') ?? [])].map(nazwa);
  expect(wiersze()).toHaveLength(5);
  expect(wiersze()[0]).toBe('Deska na kolanach stopień 1 z 3 20 → 35 s');
  expect(wiersze()[1]).toBe('Moje 1 20 → 35 s');
  await kliknij('Pokaż wszystkie (6)');
  expect(wiersze()).toHaveLength(6);
  expect(karta()?.querySelector('button')).toBeNull();
});

async function wybierzKopie(tresc: string) {
  const pole = document.querySelector('input[type=file]');
  if (!pole) throw new Error('Brak pola wyboru pliku');
  // Okna wyboru pliku nie da się otworzyć w teście, więc plik trafia do pola wprost.
  Object.defineProperty(pole, 'files', {
    configurable: true,
    value: [new File([tresc], 'kopia.json', { type: 'application/json' })],
  });
  pole.dispatchEvent(new Event('change', { bubbles: true }));
  await odswiez();
}

test('wczytanie kopii pyta: rezygnacja niczego nie zmienia, a zgoda zastępuje dane', async () => {
  const naKopii: Zapis = {
    ...PUSTY_ZAPIS,
    dzwiek: false,
    sesje: [
      sesja('Z kopii', '2026-12-20T17:00:00.000Z'),
      sesja('Z kopii 2', '2026-12-18T17:00:00.000Z'),
    ],
  };
  await otworz('#historia', { sesje: [sesja('Z telefonu', '2026-12-28T17:00:00.000Z')] });
  const przed = naTelefonie();

  await wybierzKopie(JSON.stringify(naKopii));
  expect(tytulOkna()).toBe('Wczytać kopię?');
  expect(okno()?.textContent).toContain('Na telefonie: 1 trening, w kopii: 2 treningi.');
  await kliknij('Zostaw, jak jest');
  expect(okno()).toBeNull();
  expect(naTelefonie()).toEqual(przed);
  expect(naEkranie()).toContain('Z telefonu');

  await wybierzKopie(JSON.stringify(naKopii));
  await kliknij('Wczytaj kopię');
  expect(okno()).toBeNull();
  expect(naTelefonie()).toEqual(naKopii);
  expect(naEkranie()).toContain('Z kopii 2');
  expect(naEkranie()).not.toContain('Z telefonu');
});

test('zły plik kopii pokazuje błąd zamiast pytania i niczego nie zmienia', async () => {
  await otworz('#historia', { sesje: [sesja('Z telefonu', '2026-12-28T17:00:00.000Z')] });
  const przed = naTelefonie();
  await wybierzKopie('to nie kopia');
  expect(okno()).toBeNull();
  expect(document.querySelector('[role=alert]')?.textContent).toBe(
    'Nie udało się wczytać pliku „kopia.json”: to nie jest plik kopii. Dane na telefonie zostają bez zmian.',
  );
  expect(naTelefonie()).toEqual(przed);
});

/** Menu udostępniania telefonu; `blad` to odpowiedź Brave na rezygnację albo odmowę. */
function menuTelefonu(blad?: DOMException) {
  const share = vi.fn<(dane: { files: File[] }) => Promise<void>>(() =>
    blad ? Promise.reject(blad) : Promise.resolve(),
  );
  Object.defineProperty(navigator, 'share', { configurable: true, value: share });
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
  return share;
}

const NA_TELEFONIE = { sesje: [sesja('Z telefonu', '2026-11-20T17:00:00.000Z')] };

test('„Wyślij kopię” podaje menu telefonu plik .txt z całą kopią i zapisuje jej datę', async () => {
  const share = menuTelefonu();
  await otworz('#historia', NA_TELEFONIE);
  await kliknij('Wyślij kopię');
  expect(share).toHaveBeenCalledTimes(1);
  const plik = share.mock.calls[0]![0].files[0]!;
  expect(plik.name).toBe('wycisk-kopia-2026-12-29.txt');
  expect(plik.type).toBe('text/plain');
  expect(naTelefonie().kopia).toBe('2026-12-29T17:00:00.000Z');
  expect(JSON.parse(await plik.text())).toEqual(naTelefonie());
  expect(naEkranie()).toContain('Ostatnia: 29 grudnia');
});

test('rezygnacja z wysyłania kopii niczego nie zmienia i nie jest błędem', async () => {
  menuTelefonu(new DOMException('Share canceled', 'AbortError'));
  await otworz('#historia', NA_TELEFONIE);
  const przed = naTelefonie();
  await kliknij('Wyślij kopię');
  expect(naTelefonie()).toEqual(przed);
  expect(document.querySelector('[role=alert]')).toBeNull();
});

test('przypomnienie na Starcie wysyła kopię i znika', async () => {
  const share = menuTelefonu();
  await otworz('#start', NA_TELEFONIE);
  expect(naEkranie()).toContain('Wyślij kopię treningów');
  expect(przyciski().map(nazwa)).not.toContain('Zapisz kopię');
  await kliknij('Wyślij kopię');
  expect(share).toHaveBeenCalledTimes(1);
  expect(przyciski().map(nazwa)).not.toContain('Wyślij kopię');
});

test('nieudane wysłanie z przypomnienia pokazuje błąd i daje „Zapisz kopię”', async () => {
  menuTelefonu(new DOMException('Permission denied', 'NotAllowedError'));
  await otworz('#start', NA_TELEFONIE);
  await kliknij('Wyślij kopię');
  expect(document.querySelector('[role=alert]')?.textContent).toBe(
    'Nie udało się wysłać kopii: Permission denied. Użyj „Zapisz kopię”.',
  );
  expect(przyciski().map(nazwa)).toContain('Zapisz kopię');
  expect(naTelefonie().kopia).toBeUndefined();
});

test('bez menu udostępniania zostaje samo „Zapisz kopię”', async () => {
  await otworz('#historia', NA_TELEFONIE);
  expect(przyciski().map(nazwa)).toContain('Zapisz kopię');
  expect(przyciski().map(nazwa)).not.toContain('Wyślij kopię');
});

test('do wczytania można wybrać kopię .txt i .json', async () => {
  await otworz('#historia');
  const typy = document.querySelector('input[type=file]')?.getAttribute('accept')?.split(',');
  expect(typy).toEqual(expect.arrayContaining(['.txt', 'text/plain', '.json', 'application/json']));
});

/** Stary zapis z liczbami ustawionymi jeszcze w Kreatorze: gotowe na powtórzenia, na czas i własne. */
const Z_LICZBAMI: Trening = {
  ...PROBNY,
  id: 'wlasny-1',
  nazwa: 'Poranny',
  cwiczenia: [
    {
      id: 'przysiad',
      nazwa: 'Przysiad',
      wskazowka: 'pięty na podłodze',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 99,
      hantle: 0,
    },
    { ...PROBNY.cwiczenia[0]!, serie: 2, ile: 300 },
    {
      id: 'wlasne-1',
      nazwa: 'Pajacyki',
      wskazowka: '',
      rodzaj: 'powtorzenia',
      serie: 3,
      ile: 10,
      hantle: 0,
    },
  ],
};

const liczniki = () =>
  [...(okno()?.querySelectorAll('[role=group]') ?? [])].map((l) => l.getAttribute('aria-label'));

test('w Kreatorze gotowe ćwiczenie ma tylko serie, a własne także powtórzenia', async () => {
  await otworz('#szczegoly/wlasny-1', { treningi: [Z_LICZBAMI] });
  await kliknij('Zmień');
  const podpisy = [...document.querySelectorAll('.lista .podpis')].map((p) => p.textContent);
  expect(podpisy).toEqual(['3 serie · bez sprzętu', '2 serie · bez sprzętu', '3×10 · bez sprzętu']);

  await kliknij('Przysiad, 3 serie, zmień');
  expect(liczniki()).toEqual(['Serie']);
  expect(okno()?.textContent).toContain('Powtórzenia dobiera aplikacja według ostatnich wyników.');
  await kliknij('Serie: więcej');
  await kliknij('Gotowe');

  await kliknij('Deska, 2 serie, zmień');
  expect(liczniki()).toEqual(['Serie']);
  expect(okno()?.textContent).toContain('Czas dobiera aplikacja według ostatnich wyników.');
  await kliknij('Gotowe');

  await kliknij('Pajacyki, 3×10, zmień');
  expect(liczniki()).toEqual(['Serie', 'Powtórzenia']);
  expect(okno()?.textContent).not.toContain('dobiera aplikacja');
  await kliknij('Powtórzenia: więcej');
  await kliknij('Gotowe');

  await kliknij('Zapisz');
  expect(naTelefonie().treningi?.[0]?.cwiczenia).toMatchObject([
    { serie: 4, ile: 99 },
    { serie: 2, ile: 300 },
    { serie: 3, ile: 11 },
  ]);
});

test('Kreator podaje minuty z celów ze ścieżki, nie z dawno ustawionych liczb', async () => {
  await otworz('#szczegoly/wlasny-1', { treningi: [Z_LICZBAMI] });
  await kliknij('Zmień');
  // 3×12 i 3×10 po 3 s, 2×20 s i 7 przerw po 30 s: 448 s. Z zapisanych liczb byłoby 30 min.
  expect(document.querySelector('header .nadtytul')?.textContent).toContain('· 7 min');
});

test('„Usuń z treningu” zamyka okno i zdejmuje ćwiczenie z listy', async () => {
  await otworz('#szczegoly/wlasny-1', { treningi: [Z_LICZBAMI] });
  await kliknij('Zmień');
  for (const napis of ['Przysiad, 3 serie, zmień', 'Pajacyki, 3×10, zmień']) {
    await kliknij(napis);
    await kliknij('Usuń z treningu');
    expect(okno()).toBeNull();
  }
  expect([...document.querySelectorAll('.lista .nazwa')].map((n) => n.textContent)).toEqual([
    'Deska',
  ]);
});

const PO_PRZERWIE = 'Po 3 tygodniach przerwy cele są niższe. Stopnie zostają.';

test('po 3 tygodniach przerwy Szczegóły mówią o niższych celach zamiast karty stopnia', async () => {
  await otworz('#szczegoly/cale-cialo-15', PO_SLABSZYCH);
  expect(naEkranie()).toContain('Za ciężko?');
  expect(naEkranie()).not.toContain(PO_PRZERWIE);
  vi.setSystemTime(new Date('2027-01-19T17:00:00Z'));
  document.dispatchEvent(new Event('visibilitychange'));
  await odswiez();
  expect(naEkranie()).toContain(PO_PRZERWIE);
  expect(naEkranie()).not.toContain('Za ciężko?');
});

test('napis o przerwie znika po pierwszym zapisanym treningu', async () => {
  const dawna = sesja('Próbny', '2026-12-01T17:00:00.000Z');
  await otworz('#szczegoly/probny', { sesje: [dawna] });
  expect(naEkranie()).toContain(PO_PRZERWIE);
  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
  await calaSeria();
  await kliknij('Zakończ trening');
  await kliknij('Zakończ i zapisz');
  await kliknij('Zapisz sesję');
  location.hash = '#szczegoly/probny';
  await odswiez();
  expect(naTelefonie().sesje).toHaveLength(2);
  expect(naEkranie()).toContain('Start treningu');
  expect(naEkranie()).not.toContain(PO_PRZERWIE);
});

/** Napisy i przyciski wyboru w jednym rzędzie okna, np. „2 × 2 kg*”, gdzie * to wybrany. */
const rzad = (etykieta: string) =>
  [...(okno()?.querySelectorAll(`[aria-label="${etykieta}"] button`) ?? [])].map(
    (p) => nazwa(p) + (p.getAttribute('aria-pressed') === 'true' ? '*' : ''),
  );

test('wynik w Historii da się poprawić, a „Anuluj” niczego nie zmienia', async () => {
  const sesje = [
    sesja('Nowsza', '2026-12-28T17:00:00.000Z'),
    sesja('Starsza', '2026-12-26T17:00:00.000Z'),
  ];
  await otworz('#historia', { sesje });
  await kliknij(
    przyciski()
      .map(nazwa)
      .find((n) => n.includes('Nowsza')) ?? '',
  );
  await kliknij('Deska, 17 s, popraw');
  expect(tytulOkna()).toBe('Popraw wynik');
  await kliknij('Seria 1: więcej');
  expect(okno()?.textContent).toContain('22 s');
  await kliknij('Anuluj');
  expect(tytulOkna()).toBe('Nowsza');
  expect(naTelefonie().sesje).toEqual(sesje);

  await kliknij('Deska, 17 s, popraw');
  await kliknij('Seria 1: więcej');
  await kliknij('Zapisz');
  expect(tytulOkna()).toBe('Nowsza');
  expect(okno()?.textContent).toContain('22 s');
  expect(naTelefonie().sesje.map((s) => s.cwiczenia[0]?.serie)).toEqual([
    [{ ile: 22, kg: null }],
    [{ ile: 17, kg: null }],
  ]);
});

test('ciężar poprawia się osobno w każdej serii, a dawny zostaje do wyboru', async () => {
  const stara = sesja('Z hantlami', '2026-12-28T17:00:00.000Z');
  const hantle: Sesja['cwiczenia'][number] = {
    cwiczenieId: 'przysiad-z-hantlami',
    nazwa: 'Przysiad z hantlami',
    rodzaj: 'powtorzenia',
    hantle: 2,
    plan: { serie: 2, ile: 12 },
    serie: [
      { ile: 12, kg: 5 },
      { ile: 10, kg: 5 },
    ],
  };
  await otworz('#historia', { sesje: [{ ...stara, cwiczenia: [hantle] }] });
  await kliknij(
    przyciski()
      .map(nazwa)
      .find((n) => n.includes('Z hantlami')) ?? '',
  );
  await kliknij('Przysiad z hantlami, 2 × 5 kg, 12 · 10, popraw');
  expect(rzad('Seria 2, ciężar')).toEqual(['2 × 2 kg', '2 × 5 kg*', '2 × 6 kg']);
  document
    .querySelector<HTMLButtonElement>('[aria-label="Seria 2, ciężar"] button:last-child')
    ?.click();
  await odswiez();
  expect(rzad('Seria 1, ciężar')).toEqual(['2 × 2 kg', '2 × 5 kg*', '2 × 6 kg']);
  expect(rzad('Seria 2, ciężar')).toEqual(['2 × 2 kg', '2 × 5 kg', '2 × 6 kg*']);
  await kliknij('Zapisz');
  expect(okno()?.textContent).toContain('2 × 5–6 kg');
  expect(naTelefonie().sesje[0]?.cwiczenia[0]?.serie).toEqual([
    { ile: 12, kg: 5 },
    { ile: 10, kg: 6 },
  ]);
});

test('poprawka na Podsumowaniu przetrwa zamknięcie aplikacji i trafia do sesji', async () => {
  await doTreningu();
  await calaSeria();
  await kliknij('Zakończ trening');
  await kliknij('Zakończ i zapisz');
  await kliknij('Deska na kolanach, 45 s, popraw');
  await kliknij('Seria 1: mniej');
  await kliknij('Zapisz');
  expect(okno()).toBeNull();
  expect(naTelefonie().wToku).toMatchObject({ wykonane: [[{ ile: 40 }]], zakonczony: true });
  await kliknij('Zapisz sesję');
  expect(naTelefonie().sesje[0]?.cwiczenia[0]?.serie).toEqual([{ ile: 40, kg: null }]);
});

test('gdy poprawka się nie zapisze, okno zostaje z błędem', async () => {
  await otworz('#historia', { sesje: [sesja('Nowsza', '2026-12-28T17:00:00.000Z')] });
  await kliknij(
    przyciski()
      .map(nazwa)
      .find((n) => n.includes('Nowsza')) ?? '',
  );
  await kliknij('Deska, 17 s, popraw');
  localStorage.setItem(KLUCZ, JSON.stringify(PUSTY_ZAPIS));
  await kliknij('Zapisz');
  expect(tytulOkna()).toBe('Popraw wynik');
  expect(okno()?.textContent).toContain('Nie udało się zapisać poprawki: tej sesji już nie ma');
});

const NOWY_STOPIEN =
  'Nowy stopień: zrób, ile wyjdzie, z zapasem 2–3 powtórzeń albo 5 sekund. Cel dopasuje się sam.';

const PIERWSZY_RAZ =
  'Pierwszy raz: zrób, ile wyjdzie, z zapasem 2–3 powtórzeń albo 5 sekund. Cel dopasuje się sam.';

test('trening, którego jeszcze nie było, mówi o pierwszym razie, a nie o stopniu i przerwie', async () => {
  const inny = { ...sesja('Inny', '2026-11-20T17:00:00.000Z'), treningId: 'core-20' };
  await otworz('#szczegoly/probny', { sesje: [inny] });
  expect(naEkranie()).toContain(PIERWSZY_RAZ);
  expect(naEkranie()).not.toContain('Nowy stopień');
  expect(naEkranie()).not.toContain(PO_PRZERWIE);
});

test('robiony już trening z ćwiczeniem na nowym stopniu mówi o nowym stopniu', async () => {
  await otworz('#szczegoly/probny', {
    sesje: [sesja('Próbny', '2026-12-28T17:00:00.000Z')],
    stopnie: [{ treningId: 'probny', cwiczenieId: 'deska', stopien: 2 }],
  });
  expect(naEkranie()).toContain(NOWY_STOPIEN);
  expect(naEkranie()).not.toContain(PIERWSZY_RAZ);
});

test('pierwszy raz na stopniu: seria na czas idzie do 45 s i kończy ją „Zakończ serię”', async () => {
  await otworz('#szczegoly/probny');
  expect(naEkranie()).toContain(PIERWSZY_RAZ);
  expect(naEkranie()).toContain('2×20 s');
  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
  expect(naEkranie()).toContain('· zostaw 5 s w zapasie');
  await mija(5.2);
  await mija(30);
  await kliknij('Zakończ serię');
  expect(naTelefonie().wToku?.wykonane[0]).toEqual([{ ile: 30, kg: null }]);
  // W przerwie dopisek się nie mieści.
  expect(naEkranie()).toContain('Następna: seria 2 z 2');
  expect(naEkranie()).not.toContain('w zapasie');

  if (aplikacja) await unmount(aplikacja);
  await otworz('#start', naTelefonie());
  await kliknij('Wróć do treningu');
  expect(naEkranie()).toContain('· zostaw 5 s w zapasie');
  await calaSeria();
  await kliknij('Zapisz sesję');
  expect(naTelefonie().sesje[0]?.cwiczenia[0]?.serie.map((x) => x.ile)).toEqual([30, 45]);

  // Następny trening na tym samym stopniu jest już zwykły.
  location.hash = '#szczegoly/probny';
  await odswiez();
  expect(naEkranie()).not.toContain(NOWY_STOPIEN);
  expect(naEkranie()).not.toContain(PIERWSZY_RAZ);
  await kliknij('Start treningu');
  await mija(1);
  await kliknij('Pomiń rozgrzewkę');
  expect(naEkranie()).not.toContain('w zapasie');
  // Najsłabsza seria to 30 s, więc cel 35 s: tyle odlicza ten trening.
  await mija(5.2);
  await mija(35.2);
  expect(naEkranie()).toContain('Następna: seria 2 z 2');
});
