// W treści aplikacji z tego samego powodu co ksylofon w telefon.ts. Osobny plik, bo nagrania ważą
// tyle co reszta aplikacji: wczytuj go przez import(), dopiero gdy są potrzebne.
const PLIKI = import.meta.glob<string>('./zasoby/glos/*.mp3', {
  query: '?inline',
  import: 'default',
  eager: true,
});

/** Zapowiedzi głosem pod nazwą z `nazwaPliku`. */
export const NAGRANIA: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(PLIKI).map(([sciezka, adres]) => [
    sciezka.slice(sciezka.lastIndexOf('/') + 1, -'.mp3'.length),
    adres,
  ]),
);
