import { partiaCwiczenia } from './biblioteka';
import { element } from './lista';
import {
  TRENINGI,
  type Cwiczenie,
  type Rodzaj,
  type Trening,
  type WlasneCwiczenie,
} from './treningi';
import type { Zapis } from './zapis';

/** To, co użytkownik ułożył sam: treningi (także zmienione gotowe, pod ich id) i ćwiczenia. */
type Wlasne = Pick<Zapis, 'treningi' | 'cwiczenia'>;

/** Najdłuższe teksty, przy których Tryb treningu mieści się na ekranie 360 × 640. */
export const NAJDLUZSZA_NAZWA = 23;
export const NAJDLUZSZA_WSKAZOWKA = 30;

export const PIERWSZE_ILE: Record<Rodzaj, number> = { powtorzenia: 10, czas: 30 };

export const ZAKRESY = {
  serie: { od: 1, do: 10, krok: 1 },
  powtorzenia: { od: 1, do: 99, krok: 1 },
  czas: { od: 5, do: 300, krok: 5 },
  przerwa: { od: 0, do: 180, krok: 5 },
};

type Kierunek = 1 | -1;

function krok(wartosc: number, kierunek: Kierunek, zakres: keyof typeof ZAKRESY): number {
  const z = ZAKRESY[zakres];
  return Math.min(z.do, Math.max(z.od, wartosc + kierunek * z.krok));
}

const gotowy = (id: string) => TRENINGI.find((t) => t.id === id);

/** Gotowe treningi, zmienione na swoich miejscach, a po nich własne. */
export function wszystkieTreningi({ treningi = [] }: Wlasne): Trening[] {
  return [
    ...TRENINGI.map((t) => treningi.find(({ id }) => id === t.id) ?? t),
    ...treningi.filter((t) => !gotowy(t.id)),
  ];
}

export function zmieniony(t: Trening): boolean {
  const oryginal = gotowy(t.id);
  return oryginal !== undefined && oryginal !== t;
}

export function rozne(a: Trening, b: Trening): boolean {
  return JSON.stringify(a) !== JSON.stringify(b);
}

export function noweId(rodzaj: 'wlasny' | 'wlasne'): string {
  return `${rodzaj}-${Date.now().toString(36)}`;
}

export function nowyTrening(id: string): Trening {
  return { id, nazwa: '', partia: '', sprzet: '', poziom: 'średni', przerwa: 45, cwiczenia: [] };
}

export function noweCwiczenie(id: string): WlasneCwiczenie {
  return {
    id,
    nazwa: '',
    wskazowka: '',
    rodzaj: 'powtorzenia',
    serie: 3,
    ile: PIERWSZE_ILE.powtorzenia,
    hantle: 0,
    partia: 'Nogi',
  };
}

export function przesun(t: Trening, numer: number, o: Kierunek): Trening {
  const cel = numer + o;
  if (cel < 0 || cel >= t.cwiczenia.length) return t;
  const cwiczenia = [...t.cwiczenia];
  cwiczenia[numer] = element(t.cwiczenia, cel);
  cwiczenia[cel] = element(t.cwiczenia, numer);
  return { ...t, cwiczenia };
}

/** Same pola, które należą do treningu, bez partii ani listy treningów. */
function doTreningu(c: Cwiczenie): Cwiczenie {
  const { id, nazwa, wskazowka, rodzaj, serie, ile, hantle, guma } = c;
  return { id, nazwa, wskazowka, rodzaj, serie, ile, hantle, ...(guma && { guma }) };
}

export function dodaj(t: Trening, nowe: readonly Cwiczenie[]): Trening {
  const brakujace = nowe.filter((n) => !t.cwiczenia.some((c) => c.id === n.id));
  return { ...t, cwiczenia: [...t.cwiczenia, ...brakujace.map(doTreningu)] };
}

export function usun(t: Trening, id: string): Trening {
  return { ...t, cwiczenia: t.cwiczenia.filter((c) => c.id !== id) };
}

export function zmienDawke(
  t: Trening,
  id: string,
  pole: 'serie' | 'ile',
  kierunek: Kierunek,
): Trening {
  return {
    ...t,
    cwiczenia: t.cwiczenia.map((c) =>
      c.id === id
        ? { ...c, [pole]: krok(c[pole], kierunek, pole === 'serie' ? 'serie' : c.rodzaj) }
        : c,
    ),
  };
}

export function zmienPrzerwe(t: Trening, kierunek: Kierunek): Trening {
  return { ...t, przerwa: krok(t.przerwa, kierunek, 'przerwa') };
}

/** Partia i sprzęt policzone z ćwiczeń. Gotowy trening z tym samym zestawem ćwiczeń zachowuje swój opis. */
export function opisz(t: Trening, wlasne: readonly WlasneCwiczenie[]): Trening {
  const oryginal = gotowy(t.id);
  if (
    oryginal?.cwiczenia.length === t.cwiczenia.length &&
    oryginal.cwiczenia.every((o) => t.cwiczenia.some((c) => c.id === o.id))
  ) {
    return { ...t, partia: oryginal.partia, sprzet: oryginal.sprzet };
  }
  const partie = new Set(t.cwiczenia.map((c) => partiaCwiczenia(c.id, wlasne)));
  const [pierwsza] = partie;
  const hantle = Math.max(0, ...t.cwiczenia.map((c) => c.hantle));
  const sprzet = [
    ...(hantle > 0 ? [hantle === 1 ? 'hantel' : 'hantle'] : []),
    ...(t.cwiczenia.some((c) => c.guma) ? ['guma'] : []),
  ];
  return {
    ...t,
    partia: partie.size === 1 && pierwsza ? pierwsza.toLowerCase() : 'całe ciało',
    sprzet: sprzet.join(' i ') || 'bez sprzętu',
  };
}

/** Czego brakuje, żeby zapisać trening. */
export function bladTreningu(t: Trening): { pole: 'nazwa' | 'cwiczenia' } | null {
  if (t.nazwa.trim() === '') return { pole: 'nazwa' };
  return t.cwiczenia.length === 0 ? { pole: 'cwiczenia' } : null;
}

export function bladCwiczenia(c: WlasneCwiczenie): boolean {
  return c.nazwa.trim() === '';
}

function podmien<T extends { id: string }>(lista: readonly T[], nowy: T): T[] {
  return lista.some((e) => e.id === nowy.id)
    ? lista.map((e) => (e.id === nowy.id ? nowy : e))
    : [...lista, nowy];
}

export function zTreningiem(w: Wlasne, t: Trening): Wlasne {
  const nowy = opisz({ ...t, nazwa: t.nazwa.trim() }, w.cwiczenia ?? []);
  const oryginal = gotowy(t.id);
  if (oryginal && !rozne(oryginal, nowy)) return bezTreningu(w, t.id);
  return { ...w, treningi: podmien(w.treningi ?? [], nowy) };
}

/** Usuwa własny trening, a gotowemu przywraca oryginał. */
export function bezTreningu(w: Wlasne, id: string): Wlasne {
  return { ...w, treningi: (w.treningi ?? []).filter((t) => t.id !== id) };
}

/** Zapisuje własne ćwiczenie i poprawia je w treningach; ich serie i liczby zostają. */
export function zCwiczeniem(w: Wlasne, c: WlasneCwiczenie): Wlasne {
  const nowe = { ...c, nazwa: c.nazwa.trim(), wskazowka: c.wskazowka.trim() };
  const cwiczenia = podmien(w.cwiczenia ?? [], nowe);
  const treningi = (w.treningi ?? []).map((t) => {
    if (!t.cwiczenia.some(({ id }) => id === c.id)) return t;
    const poprawione = t.cwiczenia.map((stare) =>
      stare.id === c.id
        ? {
            ...doTreningu(nowe),
            serie: stare.serie,
            ile: stare.rodzaj === nowe.rodzaj ? stare.ile : nowe.ile,
          }
        : stare,
    );
    return opisz({ ...t, cwiczenia: poprawione }, cwiczenia);
  });
  return { ...w, cwiczenia, treningi };
}

export function bezCwiczenia(w: Wlasne, id: string): Wlasne {
  if (w.treningi?.some((t) => t.cwiczenia.some((c) => c.id === id)))
    throw new Error('ćwiczenie jest jeszcze w treningu');
  return { ...w, cwiczenia: (w.cwiczenia ?? []).filter((c) => c.id !== id) };
}
