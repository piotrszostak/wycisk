import type { Sesja } from './zapis';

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

/** Milisekundy jako „13:56”. */
export function czas(ms: number): string {
  const sekundy = Math.floor(ms / 1000);
  return `${Math.floor(sekundy / 60)}:${String(sekundy % 60).padStart(2, '0')}`;
}

export function czasSesji(sesja: Pick<Sesja, 'poczatek' | 'koniec'>): number {
  return Date.parse(sesja.koniec) - Date.parse(sesja.poczatek);
}

export function minutySesji(sesja: Pick<Sesja, 'poczatek' | 'koniec'>): number {
  return Math.max(1, Math.round(czasSesji(sesja) / 60_000));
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
