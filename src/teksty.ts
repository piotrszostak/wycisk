import { zrobioneSerie } from './przebieg';
import { liczbaSerii, type Cwiczenie } from './treningi';
import type { Sesja, WToku } from './zapis';

type Odmiana = readonly [jeden: string, kilka: string, wiele: string];

export const SERIE: Odmiana = ['seria', 'serie', 'serii'];
export const CWICZENIA: Odmiana = ['ćwiczenie', 'ćwiczenia', 'ćwiczeń'];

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

export function serieSesji(sesja: Sesja): number {
  return sesja.cwiczenia.reduce((suma, c) => suma + c.serie.length, 0);
}

const formatDnia = new Intl.DateTimeFormat('pl-PL', { weekday: 'long' });
const formatDaty = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long' });
const formatMiesiaca = new Intl.DateTimeFormat('pl-PL', { month: 'short' });
const formatGodziny = new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' });

export function dzienTygodnia(data: Date): string {
  return `${formatDnia.format(data)} · ${formatDaty.format(data)}`;
}

export function skrotMiesiaca(data: Date): string {
  return formatMiesiaca.format(data);
}

export function godzina(data: Date): string {
  return formatGodziny.format(data);
}
