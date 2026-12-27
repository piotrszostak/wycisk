import ksylofon from './zasoby/ksylofon.mp3';

/** Dźwięk i wibracja na koniec przerwy albo serii na czas. */
export function sygnal() {
  const dzwiek = new Audio(ksylofon);
  // Przeglądarka może odmówić dźwięku (np. bez wcześniejszego dotknięcia strony); trening idzie dalej.
  dzwiek.play().catch((e: unknown) => console.warn('Nie zagrał sygnał:', e));
  // iPhone nie ma wibracji w przeglądarce.
  (navigator as Partial<Navigator>).vibrate?.([200, 100, 200]);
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
