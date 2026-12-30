// W treści aplikacji, bo dźwięk z osobnego pliku nie zawsze gra bez internetu (Safari pobiera go w częściach).
import { nazwaPliku } from './glos';
import ksylofon from './zasoby/ksylofon.mp3?inline';

let gra: HTMLAudioElement | null = null;
/** Adresy dźwięków, które zagrają po tym, co gra teraz. */
let kolejka: string[] = [];
let uciszenia = 0;

function zagrajNastepny() {
  const adres = kolejka.shift();
  gra = null;
  if (adres === undefined) return;
  const dzwiek = new Audio(adres);
  gra = dzwiek;
  dzwiek.onended = () => {
    if (gra === dzwiek) zagrajNastepny();
  };
  // Przeglądarka może odmówić dźwięku (np. bez wcześniejszego dotknięcia strony); trening idzie dalej.
  dzwiek.play().catch((e: unknown) => {
    // Dźwięk urwany, zanim zdążył ruszyć, też tu trafia.
    if (gra !== dzwiek) return;
    console.warn('Nie zagrał dźwięk:', e);
    zagrajNastepny();
  });
}

/** Urywa to, co gra, razem z zapowiedzią, która dopiero się wczytuje. */
export function ucisz() {
  uciszenia++;
  kolejka = [];
  gra?.pause();
  gra = null;
}

/** Mówi teksty po kolei, po tym, co już gra. Tekst bez nagrania pomija. */
export async function powiedz(teksty: readonly string[]) {
  const przedtem = uciszenia;
  try {
    const { NAGRANIA } = await import('./nagrania');
    if (przedtem !== uciszenia) return;
    kolejka.push(...teksty.flatMap((tekst) => NAGRANIA[nazwaPliku(tekst)] ?? []));
    if (!gra) zagrajNastepny();
  } catch (e) {
    console.warn('Nie wczytały się nagrania:', e);
  }
}

/** Dźwięk i wibracja na koniec każdego odliczania: przerwy, przygotowania i serii na czas. */
export function sygnal() {
  ucisz();
  kolejka = [ksylofon];
  zagrajNastepny();
  // iPhone nie ma wibracji w przeglądarce.
  (navigator as Partial<Navigator>).vibrate?.([200, 100, 200]);
}

/** Zapisuje plik w pobranych; o wyniku przeglądarka mówi tylko użytkownikowi. */
export function pobierzPlik(nazwa: string, tresc: string, typ = 'application/json') {
  const adres = URL.createObjectURL(new Blob([tresc], { type: typ }));
  const odnosnik = document.createElement('a');
  odnosnik.href = adres;
  odnosnik.download = nazwa;
  odnosnik.click();
  // Od razu po kliknięciu pobieranie mogło się jeszcze nie zacząć.
  setTimeout(() => URL.revokeObjectURL(adres), 60_000);
}

// Brave na Androidzie odrzuca .json, choć `canShare` mówi, że go przyjmie; .txt przechodzi.
const plikTekstowy = (nazwa: string, tresc: string) =>
  new File([tresc], nazwa, { type: 'text/plain' });

/** Czy menu udostępniania przyjmie plik .txt. */
export function wysylaPliki(): boolean {
  const { share, canShare } = navigator as Partial<Navigator>;
  if (!share || !canShare) return false;
  return navigator.canShare({ files: [plikTekstowy('proba.txt', 'proba')] });
}

/** Otwiera menu udostępniania z plikiem .txt; zwraca false, gdy użytkownik zrezygnował. */
export async function wyslijPlik(nazwa: string, tresc: string): Promise<boolean> {
  try {
    await navigator.share({ files: [plikTekstowy(nazwa, tresc)] });
    return true;
  } catch (e) {
    // InvalidStateError: drugie stuknięcie, gdy menu już się otwiera.
    if (e instanceof DOMException && ['AbortError', 'InvalidStateError'].includes(e.name)) {
      return false;
    }
    throw e;
  }
}

/** Prosi, żeby przeglądarka nie kasowała danych, gdy na telefonie brakuje miejsca. */
export function chronDane() {
  // Brak w starszych przeglądarkach i na stronie bez https.
  const { storage } = navigator as Partial<Navigator>;
  storage?.persist?.().catch((e: unknown) => console.warn('Dane bez ochrony:', e));
}

/** Trzyma ekran włączony; zwraca funkcję, która to kończy. */
export function nieGasEkranu(): () => void {
  // Brak w starszych przeglądarkach i na stronie bez https.
  const { wakeLock } = navigator as Partial<Navigator>;
  if (!wakeLock) return () => {};
  let koniec = false;
  let blokada: WakeLockSentinel | null = null;

  const zwolnij = (b: WakeLockSentinel | null) =>
    b?.release().catch((e: unknown) => console.warn('Nie zwolniono blokady ekranu:', e));

  const wlacz = () => {
    if (document.visibilityState !== 'visible') return;
    wakeLock.request('screen').then(
      (b) => {
        if (koniec) void zwolnij(b);
        else blokada = b;
      },
      (e: unknown) => console.warn('Ekran może zgasnąć:', e),
    );
  };

  wlacz();
  document.addEventListener('visibilitychange', wlacz);
  return () => {
    koniec = true;
    document.removeEventListener('visibilitychange', wlacz);
    void zwolnij(blokada);
  };
}
