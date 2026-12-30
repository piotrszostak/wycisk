// W treści aplikacji, bo dźwięk z osobnego pliku nie zawsze gra bez internetu (Safari pobiera go w częściach).
import { nazwaPliku } from './glos';
import { podwojneStukniecie } from './przebieg';
import ksylofon from './zasoby/ksylofon.mp3?inline';

/** Po stuknięciu, które odsłania inny ekran: drugie, zaraz po nim, trafiłoby w przycisk spod spodu. */
export function pominDrugieStukniecie() {
  const fazaOd = Date.now();
  const nasluch = (e: Event) => {
    if (podwojneStukniecie({ fazaOd }, Date.now())) {
      e.preventDefault();
      e.stopImmediatePropagation();
    } else document.removeEventListener('click', nasluch, true);
  };
  document.addEventListener('click', nasluch, true);
}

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

/** Plik WAV z tonem 30 Hz o głośności 0,3%: nie słychać go, ale przeglądarka nie bierze go za ciszę. */
function cichyTon(): Blob {
  const probekNaSekunde = 8000;
  // Dźwięk do 5 s Brave ma za powiadomienie: ścisza muzykę i nie pokazuje odtwarzacza.
  const ile = probekNaSekunde * 10;
  const probki = Int16Array.from({ length: ile }, (_, i) =>
    Math.round(0.003 * 32767 * Math.sin((2 * Math.PI * 30 * i) / probekNaSekunde)),
  );
  const naglowek = new DataView(new ArrayBuffer(44));
  const napis = (gdzie: number, tekst: string) => {
    for (let i = 0; i < tekst.length; i++) naglowek.setUint8(gdzie + i, tekst.charCodeAt(i));
  };
  napis(0, 'RIFF');
  naglowek.setUint32(4, 36 + probki.byteLength, true);
  napis(8, 'WAVEfmt ');
  naglowek.setUint32(16, 16, true);
  naglowek.setUint16(20, 1, true);
  naglowek.setUint16(22, 1, true);
  naglowek.setUint32(24, probekNaSekunde, true);
  naglowek.setUint32(28, probekNaSekunde * 2, true);
  naglowek.setUint16(32, 2, true);
  naglowek.setUint16(34, 16, true);
  napis(36, 'data');
  naglowek.setUint32(40, probki.byteLength, true);
  return new Blob([naglowek, probki], { type: 'audio/wav' });
}

/** Ton z Web Audio: trzyma kartę przy życiu i nie zabiera głosu muzyce. Zwraca funkcję, która go kończy. */
function tonWTle(): () => void {
  // Brak w starszych przeglądarkach.
  const { AudioContext: Kontekst } = globalThis as Partial<typeof globalThis>;
  if (!Kontekst) return () => {};
  const kontekst = new Kontekst();
  const glosnosc = kontekst.createGain();
  glosnosc.gain.value = 0.001;
  const ton = kontekst.createOscillator();
  ton.frequency.value = 30;
  ton.connect(glosnosc);
  glosnosc.connect(kontekst.destination);
  ton.start();
  return () => {
    kontekst.close().catch((e: unknown) => console.warn('Nie zamknięto cichego tonu:', e));
  };
}

/**
 * Pozwala zagrać sygnałowi przy zgaszonym ekranie; zwraca funkcję, która to kończy.
 *
 * Brave zamraża ukrytą kartę po minucie, a Android 17 wycisza przeglądarkę bez odtwarzacza
 * w powiadomieniach. Na oba sposoby działa cichy odtwarzacz, ale jego start zatrzymuje muzykę
 * z innej karty. Włączona z powrotem muzyka zatrzymuje jego i sama daje powiadomienie, a kartę
 * trzyma wtedy ton. Dlatego odtwarzacz rusza raz na trening i nie wznawia się sam.
 */
export function czuwaj(): () => void {
  const adres = URL.createObjectURL(cichyTon());
  const odtwarzacz = new Audio(adres);
  odtwarzacz.loop = true;
  // Zatrzymany, ale obecny, zabiera muzyce powiadomienie, a wtedy Android wycisza i ją.
  const usunOdtwarzacz = () => {
    odtwarzacz.removeAttribute('src');
    odtwarzacz.load();
  };
  odtwarzacz.onpause = usunOdtwarzacz;
  odtwarzacz
    .play()
    .catch((e: unknown) => console.warn('Przy zgaszonym ekranie może być cicho:', e));
  const zakonczTon = tonWTle();
  return () => {
    // Ksylofon po ostatniej serii na czas musi jeszcze wybrzmieć.
    setTimeout(() => {
      odtwarzacz.pause();
      usunOdtwarzacz();
      URL.revokeObjectURL(adres);
      zakonczTon();
    }, 3000);
  };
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
