import type { Trening } from './treningi';
import type { Sesja, Zapis } from './zapis';

/** Trening w planie. Nazwa zostaje w minionych tygodniach, gdy treningu już nie ma. */
export type PozycjaPlanu = {
  treningId: string;
  nazwa: string;
  /** Np. „18:00”. */ godzina?: string;
};

/** Siedem dni od poniedziałku; null to dzień bez treningu. */
export type DniPlanu = readonly (PozycjaPlanu | null)[];

/** Tydzień planu pod datą swojego poniedziałku, np. „2026-12-28”. */
export type Tydzien = { poniedzialek: string; dni: DniPlanu };

export type Szablon = { id: string; nazwa: string; dni: DniPlanu };

type SesjaPlanu = Pick<Sesja, 'treningId' | 'poczatek'>;

const PUSTE_DNI: DniPlanu = [null, null, null, null, null, null, null];

const naDzien = (treningId: string): PozycjaPlanu => ({ treningId, nazwa: '' });

const CALE_CIALO_A = 'cale-cialo-z-hantlami';
const CALE_CIALO_B = 'cale-cialo-b';

/** „3 treningi” idą na zmianę: A–B–A, a gdy poprzedni tydzień skończył się na A, to B–A–B. */
export function gotoweSzablony(poprzedni: DniPlanu): readonly Szablon[] {
  const ostatni = poprzedni.findLast(
    (p) => p?.treningId === CALE_CIALO_A || p?.treningId === CALE_CIALO_B,
  );
  const [skrajny, srodkowy] =
    ostatni?.treningId === CALE_CIALO_A
      ? [CALE_CIALO_B, CALE_CIALO_A]
      : [CALE_CIALO_A, CALE_CIALO_B];
  return [
    {
      id: 'gotowy-3',
      nazwa: '3 treningi',
      dni: [naDzien(skrajny), null, naDzien(srodkowy), null, naDzien(skrajny), null, null],
    },
    {
      id: 'gotowy-4',
      nazwa: '4 treningi',
      dni: [
        naDzien('nogi-i-posladki'),
        naDzien('gora-push'),
        null,
        naDzien(CALE_CIALO_A),
        null,
        naDzien('plecy-z-guma'),
        null,
      ],
    },
  ];
}

const dwie = (n: number) => String(n).padStart(2, '0');

function data(d: Date): string {
  return `${d.getFullYear()}-${dwie(d.getMonth() + 1)}-${dwie(d.getDate())}`;
}

/** Numer dnia od poniedziałku (0) do niedzieli (6). */
export function numerDnia(d: Date): number {
  return (d.getDay() + 6) % 7;
}

/** Data poniedziałku tygodnia, w którym jest podany dzień, według zegara telefonu. */
export function poniedzialek(d: Date): string {
  return data(new Date(d.getFullYear(), d.getMonth(), d.getDate() - numerDnia(d)));
}

/** Północ danego dnia tygodnia. Liczona z kalendarza, bo dzień zmiany czasu nie ma 24 godzin. */
export function dataDnia(tydzien: string, numer: number): Date {
  const [rok = 0, miesiac = 1, dzien = 1] = tydzien.split('-').map(Number);
  return new Date(rok, miesiac - 1, dzien + numer);
}

export function przesunTydzien(tydzien: string, o: number): string {
  return data(dataDnia(tydzien, 7 * o));
}

export function dniTygodnia(plan: readonly Tydzien[], tydzien: string): DniPlanu {
  return plan.find((t) => t.poniedzialek === tydzien)?.dni ?? PUSTE_DNI;
}

export const pusty = (dni: DniPlanu) => dni.every((p) => p === null);

/** Podmienia cały tydzień; tydzień bez treningów nie zostaje w planie. */
export function zTygodniem(plan: readonly Tydzien[], tydzien: string, dni: DniPlanu): Tydzien[] {
  const inne = plan.filter((t) => t.poniedzialek !== tydzien);
  return pusty(dni) ? inne : [...inne, { poniedzialek: tydzien, dni }];
}

export function zDniem(
  plan: readonly Tydzien[],
  tydzien: string,
  numer: number,
  pozycja: PozycjaPlanu | null,
): Tydzien[] {
  return zTygodniem(
    plan,
    tydzien,
    dniTygodnia(plan, tydzien).map((p, i) => (i === numer ? pozycja : p)),
  );
}

/** Dni do wstawienia w nowy tydzień: bez treningów, których już nie ma, i z obecnymi nazwami. */
export function doWypelnienia(dni: DniPlanu, treningi: readonly Trening[]): DniPlanu {
  return dni.map((p) => {
    const trening = treningi.find((t) => t.id === p?.treningId);
    return p && trening ? { ...p, nazwa: trening.nazwa } : null;
  });
}

/**
 * Które dni są zrobione. Liczy się dowolny dzień tygodnia, ale jedna sesja zalicza jeden trening:
 * najpierw ten zaplanowany na jej dzień, potem najwcześniejszy.
 */
export function zrobione({ poniedzialek: tydzien, dni }: Tydzien, sesje: readonly SesjaPlanu[]) {
  const wynik = dni.map(() => false);
  const wolne = sesje
    .map((s) => ({ id: s.treningId, kiedy: new Date(s.poczatek) }))
    .filter((s) => poniedzialek(s.kiedy) === tydzien);
  const zalicz = (pasuje: (dzienSesji: number, dzienPlanu: number) => boolean) =>
    dni.forEach((p, i) => {
      if (!p || wynik[i]) return;
      const numer = wolne.findIndex((s) => s.id === p.treningId && pasuje(numerDnia(s.kiedy), i));
      if (numer === -1) return;
      wolne.splice(numer, 1);
      wynik[i] = true;
    });
  zalicz((dzienSesji, dzienPlanu) => dzienSesji === dzienPlanu);
  zalicz(() => true);
  return wynik;
}

/** Ile tygodni z rzędu ma wykonany cały plan. Trwający się dolicza, ale przed końcem nie zeruje. */
export function seriaTygodni(
  plan: readonly Tydzien[],
  sesje: readonly SesjaPlanu[],
  dzis: Date,
): number {
  const biezacy = poniedzialek(dzis);
  const caly = (t: Tydzien) => {
    const gotowe = zrobione(t, sesje);
    return t.dni.every((p, i) => p === null || gotowe[i]);
  };
  // Tygodnia bez treningów nie ma w planie, więc niczego nie przerywa.
  const odNajnowszego = plan
    .filter((t) => t.poniedzialek < biezacy || (t.poniedzialek === biezacy && caly(t)))
    .sort((a, b) => (a.poniedzialek < b.poniedzialek ? 1 : -1));
  const przerwa = odNajnowszego.findIndex((t) => !caly(t));
  return przerwa === -1 ? odNajnowszego.length : przerwa;
}

export type ZPlanu = {
  trening: Trening;
  pozycja: PozycjaPlanu;
  dzien: number;
  kiedy: 'dzis' | 'zalegly' | 'najblizszy';
};

/** Trening z planu na Start: dzisiejszy, potem najstarszy zaległy, potem najbliższy z tego tygodnia. */
export function zPlanu(
  plan: readonly Tydzien[],
  treningi: readonly Trening[],
  sesje: readonly SesjaPlanu[],
  dzis: Date,
): ZPlanu | null {
  const tydzien = poniedzialek(dzis);
  const dni = dniTygodnia(plan, tydzien);
  const gotowe = zrobione({ poniedzialek: tydzien, dni }, sesje);
  const dzisiaj = numerDnia(dzis);
  const doZrobienia = dni.flatMap((pozycja, dzien): ZPlanu[] => {
    const trening = treningi.find((t) => t.id === pozycja?.treningId);
    if (!pozycja || !trening || gotowe[dzien]) return [];
    const kiedy = dzien === dzisiaj ? 'dzis' : dzien < dzisiaj ? 'zalegly' : 'najblizszy';
    return [{ trening, pozycja, dzien, kiedy }];
  });
  // Dni idą po kolei, więc bez dzisiejszego pierwszy jest zaległy, a potem najbliższy.
  return doZrobienia.find((z) => z.kiedy === 'dzis') ?? doZrobienia[0] ?? null;
}

type ZPlanem = Pick<Zapis, 'plan' | 'szablony'>;

/** Czy trening zniknąłby z planu albo szablonu, gdyby go usunąć. */
export function jestWPlanie(
  zapis: ZPlanem & { sesje: readonly SesjaPlanu[] },
  id: string,
  dzis: Date,
): boolean {
  const po = bezTreninguWPlanie(zapis, id, dzis);
  const ile = ({ plan = [], szablony = [] }: ZPlanem) =>
    [...plan, ...szablony].flatMap((t) => t.dni).filter(Boolean).length;
  return ile(po) < ile(zapis);
}

/** Wyjmuje usuwany trening z szablonów i z planu od bieżącego tygodnia; zrobione zostają. */
export function bezTreninguWPlanie(
  { plan = [], szablony = [], sesje }: ZPlanem & { sesje: readonly SesjaPlanu[] },
  id: string,
  dzis: Date,
): Required<ZPlanem> {
  const biezacy = poniedzialek(dzis);
  const niepuste = <T extends { dni: DniPlanu }>(lista: T[]) => lista.filter((t) => !pusty(t.dni));
  return {
    plan: niepuste(
      plan.map((t) => {
        if (t.poniedzialek < biezacy) return t;
        const gotowe = zrobione(t, sesje);
        return { ...t, dni: t.dni.map((p, i) => (p?.treningId === id && !gotowe[i] ? null : p)) };
      }),
    ),
    szablony: niepuste(
      szablony.map((s) => ({ ...s, dni: s.dni.map((p) => (p?.treningId === id ? null : p)) })),
    ),
  };
}

/** Dzień i godzina treningu według zegara telefonu. */
export function poczatekTreningu(tydzien: string, numer: number, godzina: string): Date {
  const poczatek = dataDnia(tydzien, numer);
  const [h = 0, min = 0] = godzina.split(':').map(Number);
  poczatek.setHours(h, min);
  return poczatek;
}

const wUtc = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, '');

/** Plik kalendarza (iCalendar, RFC 5545) z jednym treningiem i przypomnieniem 15 minut wcześniej. */
export function wydarzenie(
  { id, nazwa }: Pick<Trening, 'id' | 'nazwa'>,
  poczatek: Date,
  minuty: number,
  teraz: Date,
): string {
  const tytul = `Trening: ${nazwa.replace(/[\\,;]/g, '\\$&')}`;
  const koniec = new Date(poczatek.getTime() + minuty * 60_000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//wycisk//PL',
    'BEGIN:VEVENT',
    // To samo wydarzenie dodane drugi raz ma ten sam numer, więc kalendarz może nie zrobić dubla.
    `UID:${wUtc(poczatek)}-${id}@wycisk`,
    `DTSTAMP:${wUtc(teraz)}`,
    `DTSTART:${wUtc(poczatek)}`,
    `DTEND:${wUtc(koniec)}`,
    `SUMMARY:${tytul}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${tytul}`,
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function nazwaWydarzenia(poczatek: Date): string {
  return `wycisk-${data(poczatek)}.ics`;
}
