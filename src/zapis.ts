import type { Opor, Rodzaj, Trening } from './treningi';

/** Jedna zrobiona seria: powtórzenia albo sekundy, ciężar jednego hantla i opór gumy, jeśli była. */
export type Seria = { ile: number; kg: number | null; opor?: Opor };

/** Format zapisu na telefonie. Zmiana tylko po decyzji użytkownika; stare wersje muszą się wczytywać. */
export type Sesja = {
  treningId: string;
  nazwa: string;
  /** Data i godzina w UTC, np. 2026-12-27T17:02:00.000Z. */
  poczatek: string;
  koniec: string;
  /** Długość treningu bez czasu, gdy aplikacja była zamknięta. */
  sekundy: number;
  trudnosc: number | null;
  notatka: string;
  cwiczenia: {
    cwiczenieId: string;
    nazwa: string;
    rodzaj: Rodzaj;
    hantle: 0 | 1 | 2;
    plan: { serie: number; ile: number };
    serie: Seria[];
  }[];
};

/** Przerwany trening. Miejsce, w którym stanął, wynika z liczby zrobionych serii. */
export type WToku = {
  trening: Trening;
  poczatek: string;
  zapisano: string;
  sekundy: number;
  ciezary: (number | null)[];
  /** Brak w zapisach sprzed treningu z gumą. */
  gumy?: (Opor | null)[];
  wykonane: Seria[][];
};

export type Zapis = { wersja: 2; sesje: Sesja[]; wToku: WToku | null; dzwiek: boolean };

type SesjaV1 = Omit<Sesja, 'sekundy' | 'cwiczenia'> & {
  cwiczenia: {
    cwiczenieId: string;
    nazwa: string;
    rodzaj: 'powtorzenia';
    plan: { serie: number; powtorzenia: number };
    serie: { powtorzenia: number }[];
  }[];
};

type Pamiec = Pick<Storage, 'getItem' | 'setItem'>;

export const KLUCZ = 'wycisk';

export const PUSTY_ZAPIS: Zapis = { wersja: 2, sesje: [], wToku: null, dzwiek: true };

function sesjaZV1(s: SesjaV1): Sesja {
  return {
    ...s,
    sekundy: Math.round((Date.parse(s.koniec) - Date.parse(s.poczatek)) / 1000),
    cwiczenia: s.cwiczenia.map((c) => ({
      ...c,
      hantle: 0,
      plan: { serie: c.plan.serie, ile: c.plan.powtorzenia },
      serie: c.serie.map(({ powtorzenia }) => ({ ile: powtorzenia, kg: null })),
    })),
  };
}

/** Sesje od najnowszej. Rzuca błąd, gdy zapisu nie da się odczytać, żeby nikt go nie nadpisał. */
export function wczytaj(pamiec: Pamiec): Zapis {
  const tekst = pamiec.getItem(KLUCZ);
  if (tekst === null) return PUSTY_ZAPIS;
  const zapis = JSON.parse(tekst) as { wersja?: unknown; sesje?: unknown } | null;
  if (zapis && Array.isArray(zapis.sesje)) {
    if (zapis.wersja === 1) {
      return { ...PUSTY_ZAPIS, sesje: (zapis.sesje as SesjaV1[]).map(sesjaZV1) };
    }
    if (zapis.wersja === 2) return zapis as Zapis;
  }
  throw new Error(`Nieznany format zapisu (wersja: ${String(zapis?.wersja ?? 'brak')})`);
}

export function zmienZapis(pamiec: Pamiec, zmiana: Partial<Omit<Zapis, 'wersja'>>): Zapis {
  const zapis = { ...wczytaj(pamiec), ...zmiana };
  pamiec.setItem(KLUCZ, JSON.stringify(zapis));
  return zapis;
}

/** Zakończona sesja zastępuje trening w toku. */
export function dopiszSesje(pamiec: Pamiec, sesja: Sesja): Zapis {
  return zmienZapis(pamiec, { sesje: [sesja, ...wczytaj(pamiec).sesje], wToku: null });
}
