export type Cwiczenie = {
  id: string;
  nazwa: string;
  wskazowka: string;
  rodzaj: 'powtorzenia';
  serie: number;
  powtorzenia: number;
};

export type Trening = {
  id: string;
  nazwa: string;
  partia: string;
  sprzet: string;
  poziom: string;
  /** Sekundy przerwy po każdej serii. */
  przerwa: number;
  cwiczenia: Cwiczenie[];
};

export const CALE_CIALO_15: Trening = {
  id: 'cale-cialo-15',
  nazwa: 'Całe ciało 15',
  partia: 'całe ciało',
  sprzet: 'bez sprzętu',
  poziom: 'łatwy',
  przerwa: 30,
  cwiczenia: [
    {
      id: 'przysiad',
      nazwa: 'Przysiad',
      wskazowka: 'plecy proste, kolana nad stopami',
      rodzaj: 'powtorzenia',
      serie: 3,
      powtorzenia: 10,
    },
    {
      id: 'pompki-na-kolanach',
      nazwa: 'Pompki na kolanach',
      wskazowka: 'ciało w linii od kolan do głowy',
      rodzaj: 'powtorzenia',
      serie: 3,
      powtorzenia: 8,
    },
    {
      id: 'wykroki-naprzemienne',
      nazwa: 'Wykroki naprzemienne',
      wskazowka: 'raz lewa, raz prawa noga; licz każdy krok',
      rodzaj: 'powtorzenia',
      serie: 3,
      powtorzenia: 8,
    },
    {
      id: 'most-biodrowy',
      nazwa: 'Most biodrowy',
      wskazowka: 'biodra w górę, na szczycie spnij pośladki',
      rodzaj: 'powtorzenia',
      serie: 3,
      powtorzenia: 12,
    },
    {
      id: 'martwy-robak',
      nazwa: 'Martwy robak',
      wskazowka: 'przeciwna ręka i noga, plecy przy podłodze',
      rodzaj: 'powtorzenia',
      serie: 3,
      powtorzenia: 8,
    },
  ],
};

const SEKUNDY_NA_POWTORZENIE = 3;

export function liczbaSerii(trening: Trening): number {
  return trening.cwiczenia.reduce((suma, c) => suma + c.serie, 0);
}

export function szacowaneMinuty(trening: Trening): number {
  const praca = trening.cwiczenia.reduce(
    (suma, c) => suma + c.serie * c.powtorzenia * SEKUNDY_NA_POWTORZENIE,
    0,
  );
  return Math.round((praca + trening.przerwa * (liczbaSerii(trening) - 1)) / 60);
}
