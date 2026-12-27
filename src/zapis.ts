/** Format zapisu na telefonie. Zmiana tylko po decyzji użytkownika; stare wersje muszą się wczytywać. */
export type Sesja = {
  treningId: string;
  nazwa: string;
  /** Data i godzina w UTC, np. 2026-12-27T17:02:00.000Z. */
  poczatek: string;
  koniec: string;
  trudnosc: number | null;
  notatka: string;
  cwiczenia: {
    cwiczenieId: string;
    nazwa: string;
    rodzaj: 'powtorzenia';
    plan: { serie: number; powtorzenia: number };
    serie: { powtorzenia: number }[];
  }[];
};

type Zapis = { wersja: 1; sesje: Sesja[] };

type Pamiec = Pick<Storage, 'getItem' | 'setItem'>;

export const KLUCZ = 'wycisk';

/** Sesje od najnowszej. Rzuca błąd, gdy zapisu nie da się odczytać, żeby nikt go nie nadpisał. */
export function wczytajSesje(pamiec: Pamiec): Sesja[] {
  const tekst = pamiec.getItem(KLUCZ);
  if (tekst === null) return [];
  const zapis = JSON.parse(tekst) as Partial<Zapis> | null;
  if (zapis?.wersja !== 1 || !Array.isArray(zapis.sesje)) {
    throw new Error(`Nieznany format zapisu (wersja: ${zapis?.wersja ?? 'brak'})`);
  }
  return zapis.sesje;
}

export function dopiszSesje(pamiec: Pamiec, sesja: Sesja): Sesja[] {
  const zapis: Zapis = { wersja: 1, sesje: [sesja, ...wczytajSesje(pamiec)] };
  pamiec.setItem(KLUCZ, JSON.stringify(zapis));
  return zapis.sesje;
}
