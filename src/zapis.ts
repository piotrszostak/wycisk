import type { Szablon, Tydzien } from './plan';
import type { Opor, Rodzaj, Trening, WlasneCwiczenie } from './treningi';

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
    /** Stopień ścieżki od 1; brak w ćwiczeniach bez ścieżki i w starszych sesjach. */
    stopien?: number;
    plan: { serie: number; ile: number };
    serie: Seria[];
  }[];
};

/** Przerwany trening. Miejsce, w którym stanął, wynika ze zrobionych serii i pominiętych ćwiczeń. */
export type WToku = {
  trening: Trening;
  poczatek: string;
  zapisano: string;
  sekundy: number;
  ciezary: (number | null)[];
  /** Brak w zapisach sprzed treningu z gumą. */
  gumy?: (Opor | null)[];
  wykonane: Seria[][];
  /** Które ćwiczenia pominięto; brak, gdy żadnego, i w starszych zapisach. */
  pominiete?: boolean[];
  /** Trening zakończony na Podsumowaniu, ale jeszcze niezapisany jako sesja; brak w starszych zapisach. */
  zakonczony?: true;
};

/** Gdzie na ścieżce jest ćwiczenie w danym treningu. */
export type StopienCwiczenia = {
  treningId: string;
  cwiczenieId: string;
  stopien: number;
  /** Początek najnowszej sesji w chwili „Jeszcze nie” albo „Zostaję”; pytanie wraca po nowszej. */
  odlozone?: string;
};

export type Zapis = {
  wersja: 2;
  sesje: Sesja[];
  wToku: WToku | null;
  dzwiek: boolean;
  /** Kiedy ostatnio zapisano kopię w pliku; brak, gdy jeszcze nigdy. */
  kopia?: string;
  /** Kiedy odłożono przypomnienie o kopii. */
  kopiaOdlozona?: string;
  /** Własne treningi oraz zmienione gotowe, pod ich id; brak w zapisach sprzed Kreatora. */
  treningi?: Trening[];
  /** Własne ćwiczenia; brak w zapisach sprzed Kreatora. */
  cwiczenia?: WlasneCwiczenie[];
  /** Tygodnie z planem; brak w zapisach sprzed Planera. */
  plan?: Tydzien[];
  /** Własne szablony tygodnia; brak w zapisach sprzed Planera. */
  szablony?: Szablon[];
  /** Stopnie ćwiczeń; brak wpisu to pierwszy stopień, a w zapisach sprzed ścieżek brak całości. */
  stopnie?: StopienCwiczenia[];
};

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

/** Zapis z tekstu, także w starszej wersji. Rzuca błąd, gdy nie da się go odczytać. */
export function odczytaj(tekst: string): Zapis {
  const zapis = JSON.parse(tekst) as { wersja?: unknown; sesje?: unknown } | null;
  if (zapis && Array.isArray(zapis.sesje)) {
    if (zapis.wersja === 1) {
      return { ...PUSTY_ZAPIS, sesje: (zapis.sesje as SesjaV1[]).map(sesjaZV1) };
    }
    if (zapis.wersja === 2) return zapis as Zapis;
  }
  throw new Error(`Nieznany format zapisu (wersja: ${String(zapis?.wersja ?? 'brak')})`);
}

/** Sesje od najnowszej. Rzuca błąd, gdy zapisu nie da się odczytać, żeby nikt go nie nadpisał. */
export function wczytaj(pamiec: Pamiec): Zapis {
  const tekst = pamiec.getItem(KLUCZ);
  return tekst === null ? PUSTY_ZAPIS : odczytaj(tekst);
}

/** Podmienia wszystko, także zapis, którego nie da się odczytać: tylko po zgodzie użytkownika. */
export function zastapZapis(pamiec: Pamiec, zapis: Zapis): Zapis {
  pamiec.setItem(KLUCZ, JSON.stringify(zapis));
  return zapis;
}

export function zmienZapis(pamiec: Pamiec, zmiana: Partial<Omit<Zapis, 'wersja'>>): Zapis {
  return zastapZapis(pamiec, { ...wczytaj(pamiec), ...zmiana });
}

/** Zakończona sesja zastępuje trening w toku. */
export function dopiszSesje(pamiec: Pamiec, sesja: Sesja): Zapis {
  return zmienZapis(pamiec, { sesje: [sesja, ...wczytaj(pamiec).sesje], wToku: null });
}

/** Sesję rozpoznaje jej początek: dwie nie mogą zacząć się w tej samej chwili. */
export function usunSesje(pamiec: Pamiec, poczatek: string): Zapis {
  const { sesje } = wczytaj(pamiec);
  return zmienZapis(pamiec, { sesje: sesje.filter((s) => s.poczatek !== poczatek) });
}

/** Podmienia serie jednego ćwiczenia w zapisanej sesji. */
export function poprawWynik(
  pamiec: Pamiec,
  poczatek: string,
  cwiczenieId: string,
  serie: Seria[],
): Zapis {
  const { sesje } = wczytaj(pamiec);
  if (!sesje.some((s) => s.poczatek === poczatek)) throw new Error('tej sesji już nie ma');
  return zmienZapis(pamiec, {
    sesje: sesje.map((s) =>
      s.poczatek === poczatek
        ? {
            ...s,
            cwiczenia: s.cwiczenia.map((c) =>
              c.cwiczenieId === cwiczenieId ? { ...c, serie } : c,
            ),
          }
        : s,
    ),
  });
}
