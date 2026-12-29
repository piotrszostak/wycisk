import { ciezaryDla } from './przebieg';
import type { Cwiczenie, Rodzaj } from './treningi';
import type { Seria } from './zapis';

// Czas schodzi do 1 s, bo serię da się przerwać zaraz po starcie.
const ZAKRESY: Record<Rodzaj, { do: number; krok: number }> = {
  powtorzenia: { do: 99, krok: 1 },
  czas: { do: 300, krok: 5 },
};

export function zmienIle(ile: number, kierunek: 1 | -1, rodzaj: Rodzaj): number {
  const z = ZAKRESY[rodzaj];
  return Math.min(z.do, Math.max(1, ile + kierunek * z.krok));
}

/** Ciężary jednego hantla do wyboru, także dawne z tych serii, których nie da się już złożyć. */
export function ciezaryDoWyboru(hantle: Cwiczenie['hantle'], serie: readonly Seria[]): number[] {
  const zapisane = serie.flatMap((s) => s.kg ?? []);
  return [...new Set([...ciezaryDla(hantle), ...zapisane])].sort((a, b) => a - b);
}
