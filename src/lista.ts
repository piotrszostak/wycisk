/** Element listy, który musi istnieć; brak to błąd w kodzie, a nie pusty wynik. */
export function element<T>(lista: readonly T[], numer: number): T {
  const e = lista[numer];
  if (e === undefined)
    throw new Error(`Brak elementu ${numer} na liście ${lista.length} elementów`);
  return e;
}
