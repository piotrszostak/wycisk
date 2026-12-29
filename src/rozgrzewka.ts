import { element } from './lista';
import { podwojneStukniecie, zostalo } from './przebieg';
import type { Trening } from './treningi';

export type Ruch = { id: string; nazwa: string; wskazowka: string; sekundy: number };

/** Zestaw NHS, co najmniej 6 minut: https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/
    Dla barków i ugięć NHS podaje tylko powtórzenia; ich czas jest dobrany tak, żeby spokojnie się zmieściły. */
export const RUCHY: readonly Ruch[] = [
  {
    id: 'rozgrzewka-marsz',
    nazwa: 'Marsz w miejscu',
    wskazowka: 'machaj rękami w rytm kroków',
    sekundy: 180,
  },
  {
    id: 'rozgrzewka-piety',
    nazwa: 'Pięty w przód',
    wskazowka: 'na zmianę, palce stopy w górę',
    sekundy: 60,
  },
  {
    id: 'rozgrzewka-kolana',
    nazwa: 'Unoszenie kolan',
    wskazowka: 'kolano do przeciwnej dłoni',
    sekundy: 30,
  },
  {
    id: 'rozgrzewka-barki',
    nazwa: 'Krążenia barków',
    wskazowka: '5 razy w przód, 5 w tył, w marszu',
    sekundy: 60,
  },
  {
    id: 'rozgrzewka-ugiecia',
    nazwa: 'Płytkie ugięcia',
    wskazowka: '10 razy, najwyżej 10 cm w dół',
    sekundy: 30,
  },
];

/** Rozgrzewka przed treningiem, który jeszcze się nie zaczął; nie trafia do zapisu. */
export type Rozgrzewka = {
  trening: Trening;
  /** Numer ruchu od zera. */
  ruch: number;
  /** Czy użytkownik już ją puścił; przedtem wychodzi się z niej bez pytania. */
  ruszyla: boolean;
  /** Te same pola co w Przebiegu. */
  fazaOd: number;
  doKiedy: number | null;
  pauza: number | null;
};

/** Pierwszy ruch czeka zatrzymany, aż użytkownik się ustawi. */
export function przedTreningiem(trening: Trening, teraz: number): Rozgrzewka {
  const pauza = element(RUCHY, 0).sekundy * 1000;
  return { trening, ruch: 0, ruszyla: false, fazaOd: teraz, doKiedy: null, pauza };
}

/** Zaczyna ruch od początku; zatrzymana rozgrzewka zostaje zatrzymana. */
export function przejdzDoRuchu(r: Rozgrzewka, ruch: number, teraz: number): Rozgrzewka {
  const ms = element(RUCHY, ruch).sekundy * 1000;
  return {
    ...r,
    ruch,
    fazaOd: teraz,
    ...(r.pauza === null ? { doKiedy: teraz + ms } : { pauza: ms }),
  };
}

/** Przycisk leży blisko miejsca „Startu treningu”, więc drugie szybkie stuknięcie to pomyłka. */
export function pominRozgrzewke(r: Rozgrzewka, teraz: number): Rozgrzewka | null {
  return podwojneStukniecie(r, teraz) ? r : null;
}

/** Null znaczy, że ruchy się skończyły i czas na trening. */
function kolejny(r: Rozgrzewka, teraz: number): Rozgrzewka | null {
  return r.ruch + 1 < RUCHY.length ? przejdzDoRuchu(r, r.ruch + 1, teraz) : null;
}

/** Następny ruch, gdy czas bieżącego minął; null po ostatnim. */
export function poCzasie(r: Rozgrzewka, teraz: number): Rozgrzewka | null {
  return r.doKiedy === null || teraz < r.doKiedy ? r : kolejny(r, teraz);
}

/** Pomija bieżący ruch; null po ostatnim. */
export function nastepnyRuch(r: Rozgrzewka, teraz: number): Rozgrzewka | null {
  return podwojneStukniecie(r, teraz) ? r : kolejny(r, teraz);
}

export function przelaczPauzeRuchu(r: Rozgrzewka, teraz: number): Rozgrzewka | null {
  if (podwojneStukniecie(r, teraz)) return r;
  if (r.pauza !== null) {
    return { ...r, ruszyla: true, doKiedy: teraz + r.pauza, pauza: null };
  }
  if (r.doKiedy === null) return r;
  if (teraz >= r.doKiedy) return kolejny(r, teraz);
  return { ...r, doKiedy: null, pauza: zostalo(r, teraz) };
}
