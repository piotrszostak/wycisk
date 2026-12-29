import { dniTygodnia, poniedzialek, zrobione, type Tydzien } from './plan';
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
