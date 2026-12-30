import { element } from './lista';
import { dataDnia, poniedzialek, type ZPlanu } from './plan';
import { zrobioneSerie } from './przebieg';
import { miejsce, obciazenie, SCIEZKI } from './sciezki';
import { liczbaSerii, OPORY, type Cwiczenie, type Opor } from './treningi';
import type { Sesja, WToku } from './zapis';

type Odmiana = readonly [jeden: string, kilka: string, wiele: string];

export const SERIE: Odmiana = ['seria', 'serie', 'serii'];
export const CWICZENIA: Odmiana = ['ćwiczenie', 'ćwiczenia', 'ćwiczeń'];
export const ZOSTALO: Odmiana = ['Zostało', 'Zostały', 'Zostało'];
export const MINUTY: Odmiana = ['minuta', 'minuty', 'minut'];
export const TYGODNIE: Odmiana = ['tydzień', 'tygodnie', 'tygodni'];
export const TRENINGI_ODMIANA: Odmiana = ['trening', 'treningi', 'treningów'];

/** Samo słowo w formie pasującej do liczby, np. 2 → „serie”. */
export function odmien(n: number, [jeden, kilka, wiele]: Odmiana): string {
  if (n === 1) return jeden;
  const nascie = n % 100 >= 12 && n % 100 <= 14;
  return n % 10 >= 2 && n % 10 <= 4 && !nascie ? kilka : wiele;
}

export function liczbaSlowo(n: number, odmiana: Odmiana): string {
  return `${n} ${odmien(n, odmiana)}`;
}

/** Ile serii przerwanego treningu jest za nami, np. „7 z 15 serii”. */
export function postep(w: Pick<WToku, 'trening' | 'wykonane'>): string {
  const wszystkie = liczbaSerii(w.trening);
  return `${zrobioneSerie(w)} z ${wszystkie} ${odmien(wszystkie, SERIE)}`;
}

/** Niedokończone ćwiczenie, np. „1 z 3 serii”, a bez żadnej serii „pominięte”. */
export function opisReszty(zrobione: number, serie: number): string {
  return zrobione === 0 ? 'pominięte' : `${zrobione} z ${serie} serii`;
}

/** Milisekundy jako „13:56”. */
export function czas(ms: number): string {
  const sekundy = Math.floor(ms / 1000);
  return `${Math.floor(sekundy / 60)}:${String(sekundy % 60).padStart(2, '0')}`;
}

export function minutySesji({ sekundy }: Pick<Sesja, 'sekundy'>): number {
  return Math.max(1, Math.round(sekundy / 60));
}

/** Jedna seria z planu, np. „12” albo „30 s”. */
export function dawka({ rodzaj, ile }: Pick<Cwiczenie, 'rodzaj' | 'ile'>): string {
  return rodzaj === 'czas' ? `${ile} s` : `${ile}`;
}

/** Zrobione serie, np. „12 · 10” albo „30 · 22 s”. */
export function wynikSerii({
  rodzaj,
  serie,
}: Pick<Sesja['cwiczenia'][number], 'rodzaj' | 'serie'>): string {
  return serie.map((s) => s.ile).join(' · ') + (rodzaj === 'czas' ? ' s' : '');
}

/** Ciężar hantli, np. „2 × 5 kg”, a po zmianie w trakcie „2 × 5–6 kg”. */
export function ciezar(hantle: 0 | 1 | 2, kilogramy: readonly number[]): string {
  const [od, do_] = [Math.min(...kilogramy), Math.max(...kilogramy)];
  return `${hantle === 2 ? '2 × ' : ''}${od === do_ ? od : `${od}–${do_}`} kg`;
}

export const NAZWY_GUM: Record<Opor, string> = {
  lekka: 'lekka',
  srednia: 'średnia',
  mocna: 'mocna',
};

/** Opór gumy, np. „guma: średnia”, a po zmianie w trakcie „guma: lekka–średnia”. */
export function guma(opory: readonly Opor[]): string {
  const uzyte = OPORY.filter((o) => opory.includes(o)).map((o) => NAZWY_GUM[o]);
  return `guma: ${[...new Set([uzyte[0], uzyte.at(-1)])].join('–')}`;
}

export function sprzetCwiczenia(c: Pick<Cwiczenie, 'hantle' | 'guma'>): string {
  if (c.guma) return 'guma';
  return c.hantle === 0 ? 'bez sprzętu' : c.hantle === 1 ? 'hantel' : 'hantle';
}

/** Np. „stopień 2 z 4”; null poza ścieżką. */
export function opisStopnia({ id, stopien }: Pick<Cwiczenie, 'id' | 'stopien'>): string | null {
  const sciezka = SCIEZKI[id];
  return stopien && sciezka
    ? `stopień ${miejsce(sciezka, stopien)} z ${sciezka.stopnie.length}`
    : null;
}

/** Ciężar albo guma ze stopnia ścieżki, np. „2 × 6 kg” albo „lekka guma”. */
export function sprzetStopnia(c: Pick<Cwiczenie, 'id' | 'hantle' | 'stopien'>): string | null {
  const { kg, opor } = obciazenie(c);
  if (kg !== undefined) return ciezar(c.hantle, [kg]);
  return opor === undefined ? null : `${NAZWY_GUM[opor]} guma`;
}

export function serieSesji(sesja: Sesja): number {
  return sesja.cwiczenia.reduce((suma, c) => suma + c.serie.length, 0);
}

/** Np. „14 min · 2 serie · trudność 6/10”. */
export function opisSesji(sesja: Sesja): string {
  const opis = `${minutySesji(sesja)} min · ${liczbaSlowo(serieSesji(sesja), SERIE)}`;
  return sesja.trudnosc === null ? opis : `${opis} · trudność ${sesja.trudnosc}/10`;
}

const formatDnia = new Intl.DateTimeFormat('pl-PL', { weekday: 'long' });
const formatDaty = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long' });
const formatDniaZRokiem = new Intl.DateTimeFormat('pl-PL', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const formatMiesiaca = new Intl.DateTimeFormat('pl-PL', { month: 'short' });
const formatSkrotuDnia = new Intl.DateTimeFormat('pl-PL', { weekday: 'short' });
const formatKrotkiejDaty = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' });
const formatGodziny = new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' });

export function dzienTygodnia(data: Date): string {
  return `${formatDnia.format(data)} · ${formatDaty.format(data)}`;
}

/** Dzień z rokiem, np. „27 grudnia 2026”. */
export function dzien(data: Date): string {
  return formatDniaZRokiem.format(data);
}

export function skrotDnia(data: Date): string {
  return formatSkrotuDnia.format(data).replace('.', '');
}

export function nazwaDnia(data: Date): string {
  return formatDnia.format(data);
}

/** Np. „28 gru – 3 sty”. */
export function zakresDni(od: Date, do_: Date): string {
  return `${formatKrotkiejDaty.format(od)} – ${formatKrotkiejDaty.format(do_)}`;
}

const Z_DNIA = [
  'z poniedziałku',
  'z wtorku',
  'ze środy',
  'z czwartku',
  'z piątku',
  'z soboty',
  'z niedzieli',
];

/** Skąd trening na Starcie, np. „Z planu · dziś, 18:00” albo „Z planu · zaległy ze środy”. */
export function opisZPlanu(
  { kiedy, dzien: numer, pozycja }: Pick<ZPlanu, 'kiedy' | 'dzien' | 'pozycja'>,
  dzis: Date,
): string {
  if (kiedy === 'zalegly') return `Z planu · zaległy ${element(Z_DNIA, numer)}`;
  const data = dataDnia(poniedzialek(dzis), numer);
  const dzienPlanu = kiedy === 'dzis' ? 'dziś' : nazwaDnia(data);
  return `Z planu · ${dzienPlanu}${pozycja.godzina ? `, ${pozycja.godzina}` : ''}`;
}

export function skrotMiesiaca(data: Date): string {
  return formatMiesiaca.format(data);
}

export function godzina(data: Date): string {
  return formatGodziny.format(data);
}
