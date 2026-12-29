import { dniTygodnia, poniedzialek, przesunTydzien, zrobione, type Tydzien } from './plan';
import { serieStopnia } from './sciezki';
import type { Opor } from './treningi';
import type { Sesja } from './zapis';

/** Treningi z planu na ten tydzień; bez planu wszystkie sesje od poniedziałku i zero zaplanowanych. */
export function tenTydzien(
  plan: readonly Tydzien[],
  sesje: readonly Pick<Sesja, 'treningId' | 'poczatek'>[],
  dzis: Date,
): { zrobione: number; zaplanowane: number } {
  const tydzien = poniedzialek(dzis);
  const dni = dniTygodnia(plan, tydzien);
  const zaplanowane = dni.filter(Boolean).length;
  return {
    zrobione:
      zaplanowane > 0
        ? zrobione({ poniedzialek: tydzien, dni }, sesje).filter(Boolean).length
        : sesje.filter((s) => poniedzialek(new Date(s.poczatek)) === tydzien).length,
    zaplanowane,
  };
}

/** Liczba treningów w każdym z ostatnich tygodni, od najstarszego do trwającego. */
export function ostatnieTygodnie(
  sesje: readonly Pick<Sesja, 'poczatek'>[],
  dzis: Date,
  ile: number,
): { poniedzialek: string; ile: number }[] {
  const poniedzialki = sesje.map((s) => poniedzialek(new Date(s.poczatek)));
  return Array.from({ length: ile }, (_, i) => {
    const tydzien = przesunTydzien(poniedzialek(dzis), i - ile + 1);
    return { poniedzialek: tydzien, ile: poniedzialki.filter((p) => p === tydzien).length };
  });
}

export type PostepCiezaru = { id: string; nazwa: string; od: number; do: number };

type CwiczenieZCiezarem = Pick<
  Sesja['cwiczenia'][number],
  'cwiczenieId' | 'nazwa' | 'stopien' | 'serie'
>;

/**
 * Najcięższa seria z pierwszej i z ostatniej sesji każdego ćwiczenia z hantlami. Sesje od najnowszej.
 * Gdy ostatni wynik ma stopień, te sprzed stopni się nie liczą: ciężar dobierało się wtedy inaczej.
 */
export function postepCiezaru(
  sesje: readonly { cwiczenia: readonly CwiczenieZCiezarem[] }[],
): PostepCiezaru[] {
  const postepy = new Map<string, { postep: PostepCiezaru; naStopniu: boolean }>();
  for (const { cwiczenieId: id, nazwa, stopien, serie } of sesje.flatMap((s) => s.cwiczenia)) {
    const kilogramy = serie.flatMap((s) => s.kg ?? []);
    if (kilogramy.length === 0) continue;
    const kg = Math.max(...kilogramy);
    const nowszy = postepy.get(id);
    if (nowszy?.naStopniu && !stopien) continue;
    postepy.set(id, {
      postep: nowszy ? { ...nowszy.postep, od: kg } : { id, nazwa, od: kg, do: kg },
      naStopniu: nowszy ? nowszy.naStopniu : stopien !== undefined,
    });
  }
  return [...postepy.values()].map((p) => p.postep);
}

export type PostepBezHantli = Pick<Wynik, 'nazwa' | 'rodzaj' | 'stopien'> & {
  id: string;
  od: number;
  do: number;
};

type Wynik = Pick<
  Sesja['cwiczenia'][number],
  'cwiczenieId' | 'nazwa' | 'rodzaj' | 'stopien' | 'serie'
>;

/**
 * Najlepsza seria z pierwszej i z ostatniej sesji każdego ćwiczenia bez hantli, tylko z tego
 * samego stopnia i z tą samą gumą co ostatnio. Sesje od najnowszej.
 */
export function postepBezHantli(
  sesje: readonly { cwiczenia: readonly Wynik[] }[],
): PostepBezHantli[] {
  const postepy = new Map<string, { postep: PostepBezHantli; opor: Opor | undefined }>();
  for (const wynik of sesje.flatMap((s) => s.cwiczenia)) {
    const { cwiczenieId: id, nazwa, rodzaj, stopien } = wynik;
    const serie = serieStopnia(wynik).filter((s) => s.kg === null);
    const nowszy = postepy.get(id);
    if (nowszy && (nowszy.postep.stopien !== stopien || nowszy.postep.rodzaj !== rodzaj)) continue;
    const opor = nowszy ? nowszy.opor : serie.at(-1)?.opor;
    const porownywalne = serie.filter((s) => s.opor === opor);
    if (porownywalne.length === 0) continue;
    const ile = Math.max(...porownywalne.map((s) => s.ile));
    const postep = nowszy
      ? { ...nowszy.postep, od: ile }
      : { id, nazwa, rodzaj, ...(stopien && { stopien }), od: ile, do: ile };
    postepy.set(id, { postep, opor });
  }
  return [...postepy.values()].map((p) => p.postep);
}

type CwiczenieZHantlami = Pick<Sesja['cwiczenia'][number], 'rodzaj' | 'hantle' | 'serie'>;

/** Podniesione kilogramy: ciężar wszystkich hantli razy powtórzenia. Ćwiczenia na czas ich nie mają. */
export function objetosc({ cwiczenia }: { cwiczenia: readonly CwiczenieZHantlami[] }): number {
  return cwiczenia
    .filter((c) => c.rodzaj === 'powtorzenia')
    .flatMap((c) => c.serie.map((s) => s.ile * c.hantle * (s.kg ?? 0)))
    .reduce((suma, kg) => suma + kg, 0);
}
