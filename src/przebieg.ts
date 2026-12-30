import { element } from './lista';
import { dwieStrony, goraZakresu, obciazenie, pierwszyRaz, SCIEZKI } from './sciezki';
import { czasSerii, type Cwiczenie, type Opor, type Trening } from './treningi';
import type { Seria, Sesja, WToku } from './zapis';

/** Trening w toku. Czasy to milisekundy z zegara (Date.now()), więc odliczanie działa też w tle. */
export type Przebieg = {
  trening: Trening;
  /** Przygotowanie to chwila na ustawienie się przed serią na czas, a „zostalo” to ekran
      „Zostało do zrobienia” po ostatnim ćwiczeniu. */
  faza: 'przygotowanie' | 'seria' | 'przerwa' | 'zostalo' | 'koniec';
  /** Numery od zera. W czasie przerwy wskazują już następną serię. */
  cwiczenie: number;
  seria: number;
  /** Powtórzenia bieżącej serii, a w ćwiczeniu na czas jej sekundy z planu. */
  ile: number;
  /** Ciężar jednego hantla, osobno dla każdego ćwiczenia; puste bez hantli. */
  ciezary: (number | null)[];
  /** Opór gumy, osobno dla każdego ćwiczenia; puste bez gumy. */
  gumy: (Opor | null)[];
  /** Zrobione serie, osobno dla każdego ćwiczenia. */
  wykonane: Seria[][];
  /** Czy to pierwszy trening na stopniu, osobno dla każdego ćwiczenia. Liczy się z sesji, nie z zapisu. */
  pierwsze: boolean[];
  /** Czy użytkownik pominął resztę ćwiczenia, osobno dla każdego. */
  pominiete: boolean[];
  /** Co zrobić z ekranu „Zostało do zrobienia”; puste, dopóki trening na niego nie wszedł. Poza zapisem. */
  dogrywka: 'jedno' | 'wszystkie' | null;
  poczatek: number;
  koniec: number | null;
  /** Od kiedy liczy się czas treningu po ostatnim otwarciu i ile uzbierało się wcześniej. */
  od: number;
  wczesniej: number;
  fazaOd: number;
  /** Koniec odliczania; w serii na powtórzenia szacowany, więc może już być w przeszłości.
      Puste po końcu treningu, na ekranie „Zostało do zrobienia” i gdy odliczanie jest zatrzymane. */
  doKiedy: number | null;
  /** Ile milisekund zostało w chwili zatrzymania; puste, gdy nic nie jest zatrzymane. */
  pauza: number | null;
};

// Ten sam przycisk kończy serię i pomija przerwę, więc drugie stuknięcie tuż po zmianie to pomyłka.
const PODWOJNE_STUKNIECIE = 600;
export const PRZYGOTOWANIE = 5_000;
const PIERWSZY_CIEZAR = 2;
const PIERWSZA_GUMA: Opor = 'lekka';

/** Ciężary jednego hantla, które da się złożyć: gryf 2 kg i cztery talerze po 2 kg. */
export function ciezaryDla(hantle: Cwiczenie['hantle']): readonly number[] {
  if (hantle === 0) return [];
  return hantle === 1 ? [2, 6, 10] : [2, 6];
}

function pierwszyCiezar(c: Cwiczenie, sesje: readonly Sesja[]): number | null {
  if (c.hantle === 0) return null;
  const { kg } = obciazenie(c);
  if (kg !== undefined) return kg;
  const ostatni = ostatnia(sesje, c.id, 'kg');
  return ostatni !== null && ciezaryDla(c.hantle).includes(ostatni) ? ostatni : PIERWSZY_CIEZAR;
}

function pierwsze(trening: Trening, sesje: readonly Sesja[], poczatek: number): boolean[] {
  return trening.cwiczenia.map((c) => pierwszyRaz(trening.id, c, sesje, poczatek));
}

export function rozpocznij(trening: Trening, sesje: readonly Sesja[], teraz: number): Przebieg {
  return ustawSerie(
    {
      trening,
      faza: 'seria',
      cwiczenie: 0,
      seria: 0,
      ile: 0,
      ciezary: trening.cwiczenia.map((c) => pierwszyCiezar(c, sesje)),
      gumy: trening.cwiczenia.map((c) =>
        c.guma ? (obciazenie(c).opor ?? ostatnia(sesje, c.id, 'opor') ?? PIERWSZA_GUMA) : null,
      ),
      wykonane: trening.cwiczenia.map(() => []),
      pierwsze: pierwsze(trening, sesje, teraz),
      pominiete: trening.cwiczenia.map(() => false),
      dogrywka: null,
      poczatek: teraz,
      koniec: null,
      od: teraz,
      wczesniej: 0,
      fazaOd: teraz,
      doKiedy: null,
      pauza: null,
    },
    teraz,
  );
}

/** Ciężar albo opór z ostatniej serii ćwiczenia w najnowszej sesji, która je ma. */
function ostatnia<K extends 'kg' | 'opor'>(sesje: readonly Sesja[], id: string, pole: K) {
  for (const sesja of sesje) {
    const wartosc = sesja.cwiczenia.find((c) => c.cwiczenieId === id)?.serie.at(-1)?.[pole];
    if (wartosc != null) return wartosc;
  }
  return null;
}

/** Powtórzenia albo sekundy tej samej serii (od zera) z najnowszej sesji tego treningu,
    która ma to ćwiczenie na tym samym stopniu. */
export function ostatnioWSerii(
  sesje: readonly Sesja[],
  treningId: string,
  { id, rodzaj, stopien }: Pick<Cwiczenie, 'id' | 'rodzaj' | 'stopien'>,
  seria: number,
): number | null {
  for (const sesja of sesje) {
    if (sesja.treningId !== treningId) continue;
    const c = sesja.cwiczenia.find(
      (c) => c.cwiczenieId === id && c.rodzaj === rodzaj && c.stopien === stopien,
    );
    if (c && c.serie.length > 0) return c.serie[seria]?.ile ?? null;
  }
  return null;
}

type Postep = Pick<WToku, 'trening' | 'wykonane' | 'pominiete'>;

/** Czy ćwiczenie o tym numerze ma już wszystkie serie. */
export function zrobioneCwiczenie({ trening, wykonane }: Postep, numer: number): boolean {
  return element(wykonane, numer).length >= element(trening.cwiczenia, numer).serie;
}

/** Numery ćwiczeń, w których jest jeszcze coś do zrobienia, bez pominiętych przez użytkownika. */
export function coZostalo(w: Postep): number[] {
  return [...w.trening.cwiczenia.keys()].filter(
    (i) => !w.pominiete?.[i] && !zrobioneCwiczenie(w, i),
  );
}

/** Wskazuje najbliższą niezrobioną serię od trwającego ćwiczenia do końca, a przy ćwiczeniu wybranym
    z „Zostało do zrobienia” tylko w nim; gdy takiej nie ma, zwraca null. */
function nastepnaSeria(p: Przebieg): Przebieg | null {
  const cwiczenie = coZostalo(p).find((i) =>
    p.dogrywka === 'jedno' ? i === p.cwiczenie : i >= p.cwiczenie,
  );
  if (cwiczenie === undefined) return null;
  return {
    ...p,
    cwiczenie,
    seria: element(p.wykonane, cwiczenie).length,
    ile: ileWSerii(element(p.trening.cwiczenia, cwiczenie), element(p.pierwsze, cwiczenie)),
  };
}

/** Pierwszy raz na stopniu seria na czas odlicza od góry zakresu, żeby dało się zrobić więcej niż cel. */
function ileWSerii(c: Cwiczenie, pierwszy: boolean): number {
  const sciezka = SCIEZKI[c.id];
  return pierwszy && c.rodzaj === 'czas' && sciezka && c.stopien
    ? goraZakresu(sciezka, c.stopien)
    : c.ile;
}

function ustawSerie(p: Przebieg, teraz: number): Przebieg {
  const nastepna = nastepnaSeria(p);
  return nastepna ? poPrzerwie(nastepna, teraz) : poOstatniej(p, teraz);
}

/** Dalej nie ma już serii: zostaje pytanie o niedokończone ćwiczenia albo koniec. */
function poOstatniej(p: Przebieg, teraz: number): Przebieg {
  return coZostalo(p).length > 0 ? odliczaj(p, 'zostalo', null, teraz) : zakoncz(p, teraz);
}

function naCzas(p: Przebieg): boolean {
  return element(p.trening.cwiczenia, p.cwiczenie).rodzaj === 'czas';
}

function odliczaj(p: Przebieg, faza: Przebieg['faza'], ms: number | null, teraz: number): Przebieg {
  return { ...p, faza, fazaOd: teraz, doKiedy: ms === null ? null : teraz + ms, pauza: null };
}

function poPrzerwie(p: Przebieg, teraz: number): Przebieg {
  return naCzas(p)
    ? odliczaj(p, 'przygotowanie', PRZYGOTOWANIE, teraz)
    : odliczaj(p, 'seria', czasSerii(element(p.trening.cwiczenia, p.cwiczenie)) * 1000, teraz);
}

export function zmienPowtorzenia(p: Przebieg, zmiana: number): Przebieg {
  return { ...p, ile: Math.min(99, Math.max(1, p.ile + zmiana)) };
}

export function zmienCiezar(p: Przebieg, kg: number): Przebieg {
  if (element(p.ciezary, p.cwiczenie) === null) return p;
  return { ...p, ciezary: p.ciezary.map((c, i) => (i === p.cwiczenie ? kg : c)) };
}

export function zmienGume(p: Przebieg, opor: Opor): Przebieg {
  if (element(p.gumy, p.cwiczenie) === null) return p;
  return { ...p, gumy: p.gumy.map((g, i) => (i === p.cwiczenie ? opor : g)) };
}

export function podwojneStukniecie(p: Pick<Przebieg, 'fazaOd'>, teraz: number): boolean {
  // Ujemna różnica znaczy, że telefon cofnął zegar: wtedy przycisk ma działać.
  const minelo = teraz - p.fazaOd;
  return minelo >= 0 && minelo < PODWOJNE_STUKNIECIE;
}

export function zakonczSerie(p: Przebieg, teraz: number): Przebieg {
  if (p.faza !== 'seria' || podwojneStukniecie(p, teraz)) return p;
  const ile = naCzas(p) ? Math.max(1, p.ile - Math.round(zostalo(p, teraz) / 1000)) : p.ile;
  return zapiszSerie(p, ile, teraz);
}

function zSeria(p: Przebieg, seria: Seria): Przebieg {
  const wykonane = p.wykonane.map((serie, i) => (i === p.cwiczenie ? [...serie, seria] : serie));
  return { ...p, wykonane };
}

/** Co przyjdzie po bieżącej serii (w przerwie: po tej, która zaraz się zacznie): następna seria albo ekran
    „Zostało do zrobienia” z tyloma ćwiczeniami; null, gdy potem jest podsumowanie. */
export function poSerii(
  p: Przebieg,
): Pick<Przebieg, 'cwiczenie' | 'seria'> | { zostalo: number } | null {
  const po = zSeria(p, { ile: p.ile, kg: null });
  const nastepna = nastepnaSeria(po);
  if (nastepna) return { cwiczenie: nastepna.cwiczenie, seria: nastepna.seria };
  const zostalo = coZostalo(po).length;
  return zostalo > 0 ? { zostalo } : null;
}

function zapiszSerie(p: Przebieg, ile: number, teraz: number): Przebieg {
  const opor = element(p.gumy, p.cwiczenie);
  const po = zSeria(p, { ile, kg: element(p.ciezary, p.cwiczenie), ...(opor && { opor }) });
  const nastepna = nastepnaSeria(po);
  if (!nastepna) return poOstatniej(po, teraz);
  return zPrzerwa(nastepna, teraz);
}

function zPrzerwa(nastepna: Przebieg, teraz: number): Przebieg {
  const { przerwa } = nastepna.trening;
  return przerwa === 0
    ? poPrzerwie(nastepna, teraz)
    : odliczaj(nastepna, 'przerwa', przerwa * 1000, teraz);
}

/** Podmienia zrobione serie jednego ćwiczenia, zanim trening trafi do Historii. */
export function poprawWykonane(p: Przebieg, cwiczenieId: string, serie: Seria[]): Przebieg {
  const wykonane = p.wykonane.map((stare, i) =>
    element(p.trening.cwiczenia, i).id === cwiczenieId ? serie : stare,
  );
  return { ...p, wykonane };
}

/** Następna faza, gdy odliczanie się skończyło. Rusza od teraz, a nie od chwili końca odliczania:
    inaczej po długim czasie w tle zaliczyłaby się seria, której nikt nie zrobił.
    Czas serii na powtórzenia jest tylko szacowany, więc kończy ją dopiero „Zrobione”. */
export function uplynelo(p: Przebieg, teraz: number): Przebieg {
  if (p.doKiedy === null || teraz < p.doKiedy) return p;
  if (p.faza === 'seria') return naCzas(p) ? zapiszSerie(p, p.ile, teraz) : p;
  return nastepnaFaza(p, teraz);
}

function nastepnaFaza(p: Przebieg, teraz: number): Przebieg {
  return p.faza === 'przygotowanie'
    ? odliczaj(p, 'seria', p.ile * 1000, teraz)
    : poPrzerwie(p, teraz);
}

export function zostalo(p: Pick<Przebieg, 'doKiedy' | 'pauza'>, teraz: number): number {
  return p.pauza ?? Math.max(0, (p.doKiedy ?? 0) - teraz);
}

/** Czy między dwiema chwilami minęła połowa serii, w której zmienia się stronę. */
export function polowaMiedzy(p: Przebieg, od: number, teraz: number): boolean {
  if (p.faza !== 'seria' || p.doKiedy === null) return false;
  if (!dwieStrony(element(p.trening.cwiczenia, p.cwiczenie))) return false;
  const polowa = p.doKiedy - p.ile * 500;
  return od < polowa && polowa <= teraz;
}

type Zegar = Pick<Przebieg, 'doKiedy' | 'pauza'>;

/** Zatrzymuje zegar na czas objaśnień, też rozgrzewki. Po czasie zostawia 0 ms i nie przechodzi dalej. */
export function zatrzymaj<T extends Zegar>(p: T, teraz: number): T {
  return p.doKiedy === null ? p : { ...p, doKiedy: null, pauza: zostalo(p, teraz) };
}

/** Rusza zatrzymany zegar od tego samego miejsca. */
export function rusz<T extends Zegar>(p: T, teraz: number): T {
  return p.pauza === null ? p : { ...p, doKiedy: teraz + p.pauza, pauza: null };
}

export function przelaczPauze(p: Przebieg, teraz: number): Przebieg {
  if (podwojneStukniecie(p, teraz)) return p;
  if (p.pauza !== null) return rusz(p, teraz);
  if (p.doKiedy !== null && teraz >= p.doKiedy) return uplynelo(p, teraz);
  return zatrzymaj(p, teraz);
}

/** Kończy przerwę albo przygotowanie przed czasem. */
export function pomin(p: Przebieg, teraz: number): Przebieg {
  if ((p.faza !== 'przerwa' && p.faza !== 'przygotowanie') || podwojneStukniecie(p, teraz))
    return p;
  return nastepnaFaza(p, teraz);
}

function bezReszty(p: Przebieg): Przebieg {
  return { ...p, pominiete: p.pominiete.map((b, i) => b || i === p.cwiczenie) };
}

/** Bez żadnej zrobionej serii ostatnie ćwiczenie zostaje: po nim nie byłoby czego zapisać. */
export function moznaPominac(p: Przebieg): boolean {
  if (p.faza === 'koniec' || p.faza === 'zostalo') return false;
  return zrobioneSerie(p) > 0 || coZostalo(bezReszty(p)).length > 0;
}

/** Pomija resztę ćwiczenia o podanym numerze. Gdy skończyło się, zanim użytkownik
    odpowiedział, nic nie robi: inaczej przepadłoby następne. */
export function pominCwiczenie(p: Przebieg, numer: number, teraz: number): Przebieg {
  if (p.cwiczenie !== numer || !moznaPominac(p)) return p;
  const bez = bezReszty(p);
  const nastepna = nastepnaSeria(bez);
  return nastepna ? zmienCwiczenie(nastepna, teraz) : poOstatniej(bez, teraz);
}

/** Trwająca przerwa biegnie dalej, a poza nią wskazana seria zaczyna się od razu. */
function zmienCwiczenie(nastepna: Przebieg, teraz: number): Przebieg {
  return nastepna.faza === 'przerwa' ? { ...nastepna, fazaOd: teraz } : poPrzerwie(nastepna, teraz);
}

/** Skok do ćwiczenia wybranego na pasku albo z „Zostało do zrobienia”. Niedokończona seria przepada,
    a pominięte ćwiczenie wraca do planu. */
export function przejdzDo(przed: Przebieg, numer: number, teraz: number): Przebieg {
  // Seria, której czas minął tuż przed stuknięciem, jest zrobiona i nie może przepaść.
  const p = uplynelo(przed, teraz);
  if (p.faza === 'koniec' || zrobioneCwiczenie(p, numer)) return p;
  const zEkranu = przed.faza === 'zostalo';
  if (zEkranu ? podwojneStukniecie(p, teraz) : numer === p.cwiczenie) return p;
  const pominiete = p.pominiete.map((b, i) => b && i !== numer);
  const dogrywka = zEkranu || p.dogrywka ? 'jedno' : null;
  const nastepna = nastepnaSeria({ ...p, cwiczenie: numer, pominiete, dogrywka });
  if (!nastepna) return p;
  // Ekran pojawiłby się dopiero teraz: skok go wyprzedził, więc jest zwykła przerwa po tamtej serii.
  if (!zEkranu && p.faza === 'zostalo') return zPrzerwa(nastepna, teraz);
  return zmienCwiczenie(nastepna, teraz);
}

/** Z ekranu „Zostało do zrobienia”: wszystko po kolei, już bez wracania na niego. */
export function zrobWszystkie(p: Przebieg, teraz: number): Przebieg {
  if (p.faza !== 'zostalo' || podwojneStukniecie(p, teraz)) return p;
  return ustawSerie({ ...p, cwiczenie: 0, dogrywka: 'wszystkie' }, teraz);
}

export type StanCwiczenia = 'zrobione' | 'czesciowe' | 'pominiete' | 'trwa' | 'przed';

/** Stan każdego ćwiczenia na górnym pasku i jaka część jego serii jest zrobiona (0–1). */
export function stanCwiczen(p: Przebieg): { stan: StanCwiczenia; czesc: number }[] {
  // Od pierwszego wejścia na „Zostało do zrobienia” ominięte jest każde niezaczęte, nie tylko sprzed bieżącego.
  const poKolejce = p.faza === 'zostalo' || p.dogrywka !== null;
  return p.trening.cwiczenia.map((c, i) => {
    const czesc = Math.min(1, element(p.wykonane, i).length / c.serie);
    const stan = (): StanCwiczenia => {
      if (zrobioneCwiczenie(p, i)) return 'zrobione';
      if (i === p.cwiczenie && p.faza !== 'zostalo') return 'trwa';
      if (czesc > 0) return 'czesciowe';
      return p.pominiete[i] || i < p.cwiczenie || poKolejce ? 'pominiete' : 'przed';
    };
    return { stan: stan(), czesc };
  });
}

export function zakoncz(p: Przebieg, teraz: number): Przebieg {
  return { ...odliczaj(p, 'koniec', null, teraz), koniec: Math.max(p.poczatek, teraz) };
}

export function zrobioneSerie(p: Pick<Przebieg, 'wykonane'>): number {
  return p.wykonane.reduce((suma, serie) => suma + serie.length, 0);
}

/** Czas treningu w milisekundach, bez czasu, gdy aplikacja była zamknięta. */
export function trwanie(p: Przebieg, teraz: number): number {
  return p.wczesniej + Math.max(0, (p.koniec ?? teraz) - p.od);
}

export function doZapisu(p: Przebieg, teraz: number): WToku {
  return {
    trening: p.trening,
    poczatek: new Date(p.poczatek).toISOString(),
    zapisano: new Date(p.koniec ?? teraz).toISOString(),
    sekundy: Math.round(trwanie(p, teraz) / 1000),
    ciezary: p.ciezary,
    gumy: p.gumy,
    wykonane: p.wykonane,
    ...(p.pominiete.includes(true) && { pominiete: p.pominiete }),
    ...(p.faza === 'koniec' && { zakonczony: true as const }),
  };
}

/** Czy trening czeka już tylko na zapisanie: zakończony przez użytkownika albo zrobiony do końca. */
export function czekaNaZapis(w: WToku): boolean {
  return w.zakonczony === true || coZostalo(w).length === 0;
}

export function wznow(w: WToku, teraz: number, sesje: readonly Sesja[] = []): Przebieg {
  const koniec = czekaNaZapis(w);
  // Zakończony, ale niezapisany trening skończył się wtedy, a nie w chwili powrotu.
  const od = koniec ? Date.parse(w.zapisano) : teraz;
  const p: Przebieg = {
    ...rozpocznij(w.trening, [], od),
    ciezary: w.ciezary,
    ...(w.gumy && { gumy: w.gumy }),
    wykonane: w.wykonane,
    pierwsze: pierwsze(w.trening, sesje, Date.parse(w.poczatek)),
    ...(w.pominiete && { pominiete: w.pominiete }),
    poczatek: Date.parse(w.poczatek),
    wczesniej: w.sekundy * 1000,
  };
  return koniec ? zakoncz(p, od) : ustawSerie(p, od);
}

/** Sesja z przerwanego treningu, do którego użytkownik już nie wraca. */
export function sesjaZPrzerwanego(w: WToku): Sesja {
  const kiedy = Date.parse(w.zapisano);
  return sesjaZPrzebiegu(zakoncz(wznow(w, kiedy), kiedy), null, '');
}

export function sesjaZPrzebiegu(p: Przebieg, trudnosc: number | null, notatka: string): Sesja {
  if (p.koniec === null) throw new Error('Nie można zapisać treningu, który jeszcze trwa');
  return {
    treningId: p.trening.id,
    nazwa: p.trening.nazwa,
    poczatek: new Date(p.poczatek).toISOString(),
    koniec: new Date(p.koniec).toISOString(),
    sekundy: Math.round(trwanie(p, p.koniec) / 1000),
    trudnosc,
    notatka: notatka.trim(),
    cwiczenia: p.trening.cwiczenia.map((c, i) => ({
      cwiczenieId: c.id,
      nazwa: c.nazwa,
      rodzaj: c.rodzaj,
      hantle: c.hantle,
      ...(c.stopien && { stopien: c.stopien }),
      plan: { serie: c.serie, ile: c.ile },
      serie: element(p.wykonane, i),
    })),
  };
}
