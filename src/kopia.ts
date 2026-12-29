import { dataDnia, poniedzialek } from './plan';
import { PARTIE } from './treningi';
import { odczytaj, type Zapis } from './zapis';

const MIESIAC_MS = 30 * 24 * 60 * 60 * 1000;

export function nazwaKopii(data: Date, rozszerzenie: 'json' | 'txt' = 'json'): string {
  const [miesiac, dzien] = [data.getMonth() + 1, data.getDate()].map((n) =>
    String(n).padStart(2, '0'),
  );
  return `wycisk-kopia-${data.getFullYear()}-${miesiac}-${dzien}.${rozszerzenie}`;
}

export function trescKopii(zapis: Zapis): string {
  return JSON.stringify(zapis);
}

type Nieznane = Record<string, unknown> | null | undefined;

const toData = (d: unknown) => typeof d === 'string' && !Number.isNaN(Date.parse(d));
const toLiczba = (n: unknown, od: number) => Number.isInteger(n) && (n as number) >= od;

function toPrzerwany(w: Nieznane): boolean {
  const trening = w?.trening as Nieznane;
  const cwiczenia = trening?.cwiczenia;
  if (!w || !Array.isArray(cwiczenia)) return false;
  const dlaKazdego = (lista: unknown) => Array.isArray(lista) && lista.length === cwiczenia.length;
  return (
    typeof trening?.nazwa === 'string' &&
    typeof w.sekundy === 'number' &&
    toData(w.poczatek) &&
    toData(w.zapisano) &&
    dlaKazdego(w.ciezary) &&
    (w.gumy === undefined || dlaKazdego(w.gumy)) &&
    dlaKazdego(w.wykonane) &&
    (w.wykonane as unknown[]).every(Array.isArray) &&
    (w.pominiete === undefined ||
      (dlaKazdego(w.pominiete) &&
        (w.pominiete as unknown[]).every((b) => typeof b === 'boolean'))) &&
    (w.zakonczony === undefined || w.zakonczony === true)
  );
}

function toSesja(s: Nieznane): boolean {
  return (
    typeof s?.nazwa === 'string' &&
    typeof s.sekundy === 'number' &&
    toData(s.poczatek) &&
    toData(s.koniec) &&
    Array.isArray(s.cwiczenia) &&
    s.cwiczenia.every(
      (c: Nieznane) =>
        Array.isArray(c?.serie) && (c.stopien === undefined || toLiczba(c.stopien, 1)),
    )
  );
}

const saTeksty = (o: Nieznane, ...pola: string[]) => pola.every((p) => typeof o?.[p] === 'string');

function toCwiczenie(c: Nieznane): boolean {
  return (
    saTeksty(c, 'id', 'nazwa', 'wskazowka') &&
    ['powtorzenia', 'czas'].includes(c?.rodzaj as string) &&
    [0, 1, 2].includes(c?.hantle as number) &&
    toLiczba(c?.serie, 1) &&
    toLiczba(c?.ile, 1)
  );
}

function toTrening(t: Nieznane): boolean {
  return (
    saTeksty(t, 'id', 'nazwa', 'partia', 'sprzet', 'poziom') &&
    toLiczba(t?.przerwa, 0) &&
    Array.isArray(t?.cwiczenia) &&
    t.cwiczenia.length > 0 &&
    t.cwiczenia.every(toCwiczenie)
  );
}

function toWlasneCwiczenie(c: Nieznane): boolean {
  return toCwiczenie(c) && (PARTIE as readonly unknown[]).includes(c?.partia);
}

function toDni(dni: unknown): boolean {
  return (
    Array.isArray(dni) &&
    dni.length === 7 &&
    dni.every(
      (p: Nieznane) =>
        p === null ||
        (saTeksty(p, 'treningId', 'nazwa') &&
          (p?.godzina === undefined || /^([01]\d|2[0-3]):[0-5]\d$/.test(p.godzina as string))),
    )
  );
}

function toTydzien(t: Nieznane): boolean {
  const start = t?.poniedzialek;
  return (
    typeof start === 'string' &&
    // Data, której nie ma, albo inny dzień tygodnia dają inny poniedziałek.
    poniedzialek(dataDnia(start, 0)) === start &&
    toDni(t?.dni)
  );
}

function toStopien(s: Nieznane): boolean {
  return (
    saTeksty(s, 'treningId', 'cwiczenieId') &&
    toLiczba(s?.stopien, 1) &&
    (s?.odlozone === undefined || toData(s.odlozone))
  );
}

const brakAlboLista = (lista: unknown, dobry: (e: Nieznane) => boolean) =>
  lista === undefined || (Array.isArray(lista) && lista.every(dobry));

/** Dane z pliku kopii. Rzuca błąd, gdy to nie jest kopia wycisku. */
export function zKopii(tekst: string): Zapis {
  let zapis: Zapis;
  try {
    zapis = odczytaj(tekst);
  } catch (e) {
    if (e instanceof SyntaxError) throw new Error('to nie jest plik kopii', { cause: e });
    throw e;
  }
  const {
    sesje,
    wToku,
    dzwiek,
    kopia,
    kopiaOdlozona,
    treningi,
    cwiczenia,
    plan,
    szablony,
    stopnie,
  }: Record<string, unknown> = zapis;
  const cale =
    (sesje as Nieznane[]).every(toSesja) &&
    typeof dzwiek === 'boolean' &&
    (wToku === null || toPrzerwany(wToku as Nieznane)) &&
    [kopia, kopiaOdlozona].every((d) => d === undefined || toData(d)) &&
    brakAlboLista(treningi, toTrening) &&
    brakAlboLista(cwiczenia, toWlasneCwiczenie) &&
    brakAlboLista(plan, toTydzien) &&
    brakAlboLista(szablony, (s) => saTeksty(s, 'id', 'nazwa') && toDni(s?.dni)) &&
    brakAlboLista(stopnie, toStopien);
  if (!cale) throw new Error('w pliku brakuje części danych');
  return zapis;
}

/** Czy minął miesiąc od ostatniej kopii (albo pierwszego treningu) i przybył trening, którego w niej nie ma. */
export function przypomniecOKopii(
  { sesje, kopia, kopiaOdlozona }: Pick<Zapis, 'sesje' | 'kopia' | 'kopiaOdlozona'>,
  teraz: Date,
): boolean {
  const ostatnia = sesje[0];
  const pierwsza = sesje.at(-1);
  if (!ostatnia || !pierwsza) return false;
  const koniec = Date.parse(ostatnia.koniec);
  const nowszaNiz = (data: string | undefined) => data === undefined || koniec > Date.parse(data);
  return (
    nowszaNiz(kopia) &&
    nowszaNiz(kopiaOdlozona) &&
    teraz.getTime() - Date.parse(kopia ?? pierwsza.koniec) >= MIESIAC_MS
  );
}
