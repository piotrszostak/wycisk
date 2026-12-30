const LICZEBNIKI = [
  'pierwsza',
  'druga',
  'trzecia',
  'czwarta',
  'piąta',
  'szósta',
  'siódma',
  'ósma',
  'dziewiąta',
  'dziesiąta',
];

const OGONKI: Readonly<Record<string, string>> = {
  ą: 'a',
  ć: 'c',
  ę: 'e',
  ł: 'l',
  ń: 'n',
  ó: 'o',
  ś: 's',
  ź: 'z',
  ż: 'z',
};

/** Nazwa nagrania z tekstu, bez rozszerzenia; tak samo nazywa pliki narzedzia/glos/nagraj.py. */
export function nazwaPliku(tekst: string): string {
  return tekst
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (litera) => OGONKI[litera] ?? litera)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Teksty do powiedzenia po kolei: nazwa ćwiczenia i numer serii (od zera). */
export function zapowiedzSerii(nazwa: string, seria: number): string[] {
  const liczebnik = LICZEBNIKI[seria];
  return liczebnik ? [nazwa, `seria ${liczebnik}`] : [nazwa];
}
