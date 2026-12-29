import { element } from './lista';
import type { Cwiczenie, Trening } from './treningi';
import type { Sesja, Zapis } from './zapis';

/** Wersja ćwiczenia; pod jej `id` są ludzik i komentarz. */
type Stopien = Pick<Cwiczenie, 'id' | 'nazwa' | 'wskazowka'> & {
  /** Krótko, do listy stopni w oknie ćwiczenia. */
  skrot: string;
};

/** Stopnie od najłatwiejszego i zakres, w którym rośnie cel. */
export type Sciezka = { od: number; do: number; stopnie: readonly Stopien[] };

const POMPKI: Sciezka = {
  od: 8,
  do: 12,
  stopnie: [
    {
      id: 'pompki-przy-blacie',
      nazwa: 'Pompki przy blacie',
      wskazowka: 'dłonie na blacie, ciało w linii',
      skrot: 'przy blacie',
    },
    {
      id: 'pompki-na-kolanach',
      nazwa: 'Pompki na kolanach',
      wskazowka: 'ciało w linii od kolan do głowy',
      skrot: 'na kolanach',
    },
    {
      id: 'pompki',
      nazwa: 'Pompki',
      wskazowka: 'ciało w linii od pięt do głowy',
      skrot: 'zwykłe',
    },
    {
      id: 'pompki-wolne',
      nazwa: 'Wolne pompki',
      wskazowka: 'opuszczaj się przez 3 sekundy',
      skrot: 'wolne, 3 s w dół',
    },
  ],
};

/** Ścieżki pod id ćwiczenia. Ćwiczenie bez ścieżki trzyma liczbę z treningu. */
export const SCIEZKI: Readonly<Partial<Record<string, Sciezka>>> = {
  pompki: POMPKI,
  'pompki-na-kolanach': POMPKI,
};

type Dane = Pick<Zapis, 'sesje' | 'stopnie'>;
type Wynik = Sesja['cwiczenia'][number];

const DO_PYTANIA = 2;

/** Pod jakim id szukać ludzika i komentarza. */
export function wyglad({ id, stopien }: Pick<Cwiczenie, 'id' | 'stopien'>): string {
  return (stopien && SCIEZKI[id]?.stopnie[stopien - 1]?.id) || id;
}

/** Wyniki ćwiczenia w tym treningu od najnowszego, tylko z wszystkimi seriami. */
function pelneWyniki(sesje: readonly Sesja[], treningId: string, id: string) {
  return sesje
    .filter((s) => s.treningId === treningId)
    .flatMap((s) =>
      s.cwiczenia
        .filter((c) => c.cwiczenieId === id && c.serie.length >= c.plan.serie)
        .map((c) => ({ ...c, poczatek: s.poczatek })),
    );
}

const najslabsza = ({ serie }: Pick<Wynik, 'serie'>) => Math.min(...serie.map((s) => s.ile));

const wpis = ({ stopnie = [] }: Dane, treningId: string, id: string) =>
  stopnie.find((s) => s.treningId === treningId && s.cwiczenieId === id);

function naStopniu(c: Cwiczenie, sciezka: Sciezka, stopien: number, ile: number): Cwiczenie {
  const { nazwa, wskazowka } = element(sciezka.stopnie, stopien - 1);
  return { ...c, nazwa, wskazowka, ile, stopien };
}

function dzisiejsze(c: Cwiczenie, treningId: string, dane: Dane): Cwiczenie {
  const sciezka = SCIEZKI[c.id];
  if (!sciezka) return c;
  const stopien = Math.min(wpis(dane, treningId, c.id)?.stopien ?? 1, sciezka.stopnie.length);
  const ostatni = pelneWyniki(dane.sesje, treningId, c.id).find((w) => w.stopien === stopien);
  const cel = ostatni ? najslabsza(ostatni) + 1 : sciezka.od;
  return naStopniu(c, sciezka, stopien, Math.min(sciezka.do, Math.max(sciezka.od, cel)));
}

/** Trening na dziś: ćwiczenia ze ścieżką w wersji ze swojego stopnia i z celem z ostatniego razu. */
export function naStopniach(t: Trening, dane: Dane): Trening {
  return { ...t, cwiczenia: t.cwiczenia.map((c) => dzisiejsze(c, t.id, dane)) };
}

export type PytanieOStopien = {
  obecne: Cwiczenie;
  nowe: Cwiczenie;
  /** Powtórzenia, które wyszły w każdej serii. */
  gora: number;
};

/** Pierwsze ćwiczenie, w którym czas zapytać o następny stopień. */
export function pytanieOStopien(t: Trening, dane: Dane): PytanieOStopien | null {
  for (const obecne of naStopniach(t, dane).cwiczenia) {
    const sciezka = SCIEZKI[obecne.id];
    const { stopien } = obecne;
    if (!sciezka || !stopien || stopien === sciezka.stopnie.length) continue;
    const ostatnie = pelneWyniki(dane.sesje, t.id, obecne.id).slice(0, DO_PYTANIA);
    const odlozone = wpis(dane, t.id, obecne.id)?.odlozone;
    if (
      ostatnie.length === DO_PYTANIA &&
      ostatnie.every((w) => w.stopien === stopien && najslabsza(w) >= sciezka.do) &&
      (odlozone === undefined || element(ostatnie, 0).poczatek > odlozone)
    ) {
      return {
        obecne,
        nowe: naStopniu(obecne, sciezka, stopien + 1, sciezka.od),
        gora: sciezka.do,
      };
    }
  }
  return null;
}

/** Odpowiedź na pytanie: następny stopień albo odłożenie do nowszego treningu na górze zakresu. */
export function odpowiedz(
  dane: Dane,
  treningId: string,
  cwiczenieId: string,
  tak: boolean,
): Pick<Zapis, 'stopnie'> {
  const stopien = wpis(dane, treningId, cwiczenieId)?.stopien ?? 1;
  const ostatnia = pelneWyniki(dane.sesje, treningId, cwiczenieId)[0]?.poczatek;
  return {
    stopnie: [
      ...(dane.stopnie ?? []).filter(
        (s) => s.treningId !== treningId || s.cwiczenieId !== cwiczenieId,
      ),
      {
        treningId,
        cwiczenieId,
        stopien: tak ? stopien + 1 : stopien,
        ...(!tak && ostatnia && { odlozone: ostatnia }),
      },
    ],
  };
}
