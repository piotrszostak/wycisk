import { element } from './lista';
import type { Trening } from './treningi';
import type { Sesja } from './zapis';

/** Trening w toku. Czasy to milisekundy z zegara (Date.now()), więc przerwa liczy się też w tle. */
export type Przebieg = {
  trening: Trening;
  faza: 'seria' | 'przerwa' | 'koniec';
  /** Numery od zera. W czasie przerwy wskazują już następną serię. */
  cwiczenie: number;
  seria: number;
  powtorzenia: number;
  /** Powtórzenia zrobionych serii, osobno dla każdego ćwiczenia. */
  wykonane: number[][];
  poczatek: number;
  koniec: number | null;
  fazaOd: number;
  koniecPrzerwy: number | null;
};

// Ten sam przycisk kończy serię i pomija przerwę, więc drugie stuknięcie tuż po zmianie to pomyłka.
const PODWOJNE_STUKNIECIE = 600;

export function rozpocznij(trening: Trening, teraz: number): Przebieg {
  return {
    trening,
    faza: 'seria',
    cwiczenie: 0,
    seria: 0,
    powtorzenia: element(trening.cwiczenia, 0).powtorzenia,
    wykonane: trening.cwiczenia.map(() => []),
    poczatek: teraz,
    koniec: null,
    fazaOd: teraz,
    koniecPrzerwy: null,
  };
}

export function zmienPowtorzenia(p: Przebieg, zmiana: number): Przebieg {
  return { ...p, powtorzenia: Math.min(99, Math.max(1, p.powtorzenia + zmiana)) };
}

function podwojneStukniecie(p: Przebieg, teraz: number): boolean {
  // Ujemna różnica znaczy, że telefon cofnął zegar: wtedy przycisk ma działać.
  const minelo = teraz - p.fazaOd;
  return minelo >= 0 && minelo < PODWOJNE_STUKNIECIE;
}

export function zakonczSerie(p: Przebieg, teraz: number): Przebieg {
  if (p.faza !== 'seria' || podwojneStukniecie(p, teraz)) return p;
  const wykonane = p.wykonane.map((serie, i) =>
    i === p.cwiczenie ? [...serie, p.powtorzenia] : serie,
  );
  const ostatniaWCwiczeniu = p.seria + 1 >= element(p.trening.cwiczenia, p.cwiczenie).serie;
  const cwiczenie = ostatniaWCwiczeniu ? p.cwiczenie + 1 : p.cwiczenie;
  if (cwiczenie >= p.trening.cwiczenia.length) return zakoncz({ ...p, wykonane }, teraz);
  return {
    ...p,
    wykonane,
    faza: 'przerwa',
    cwiczenie,
    seria: ostatniaWCwiczeniu ? 0 : p.seria + 1,
    powtorzenia: element(p.trening.cwiczenia, cwiczenie).powtorzenia,
    fazaOd: teraz,
    koniecPrzerwy: teraz + p.trening.przerwa * 1000,
  };
}

export function minelaPrzerwa(p: Przebieg, teraz: number): Przebieg {
  if (p.koniecPrzerwy === null || teraz < p.koniecPrzerwy) return p;
  return zacznijSerie(p, teraz);
}

export function pominPrzerwe(p: Przebieg, teraz: number): Przebieg {
  if (p.faza !== 'przerwa' || podwojneStukniecie(p, teraz)) return p;
  return zacznijSerie(p, teraz);
}

function zacznijSerie(p: Przebieg, teraz: number): Przebieg {
  return { ...p, faza: 'seria', fazaOd: teraz, koniecPrzerwy: null };
}

export function zakoncz(p: Przebieg, teraz: number): Przebieg {
  return {
    ...p,
    faza: 'koniec',
    fazaOd: teraz,
    koniec: Math.max(p.poczatek, teraz),
    koniecPrzerwy: null,
  };
}

export function zrobioneSerie(p: Przebieg): number {
  return p.wykonane.reduce((suma, serie) => suma + serie.length, 0);
}

export function sesjaZPrzebiegu(p: Przebieg, trudnosc: number | null, notatka: string): Sesja {
  if (p.koniec === null) throw new Error('Nie można zapisać treningu, który jeszcze trwa');
  return {
    treningId: p.trening.id,
    nazwa: p.trening.nazwa,
    poczatek: new Date(p.poczatek).toISOString(),
    koniec: new Date(p.koniec).toISOString(),
    trudnosc,
    notatka: notatka.trim(),
    cwiczenia: p.trening.cwiczenia.map((c, i) => ({
      cwiczenieId: c.id,
      nazwa: c.nazwa,
      rodzaj: c.rodzaj,
      plan: { serie: c.serie, powtorzenia: c.powtorzenia },
      serie: element(p.wykonane, i).map((powtorzenia) => ({ powtorzenia })),
    })),
  };
}
