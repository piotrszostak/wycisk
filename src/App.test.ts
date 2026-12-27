import { render } from 'svelte/server';
import { afterEach, expect, test, vi } from 'vitest';
import App from './App.svelte';
import Podsumowanie from './Podsumowanie.svelte';
import { doZapisu, rozpocznij, zakoncz, zakonczSerie } from './przebieg';
import { CALE_CIALO_15 } from './treningi';
import { dopiszSesje, KLUCZ, zmienZapis, type Sesja } from './zapis';

const SESJA: Sesja = {
  treningId: 'cale-cialo-15',
  nazwa: 'Całe ciało 15',
  poczatek: '2026-12-27T17:02:00.000Z',
  koniec: '2026-12-27T17:16:00.000Z',
  sekundy: 840,
  trudnosc: 6,
  notatka: 'lekkie kolano',
  cwiczenia: [
    {
      cwiczenieId: 'przysiad',
      nazwa: 'Przysiad',
      rodzaj: 'powtorzenia',
      hantle: 0,
      plan: { serie: 3, ile: 10 },
      serie: [
        { ile: 10, kg: null },
        { ile: 8, kg: null },
      ],
    },
  ],
};

function ekran(adres: string, zapis: Map<string, string> = new Map()): string {
  vi.stubGlobal('location', { hash: adres });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => zapis.get(k) ?? null,
    setItem: (k: string, w: string) => zapis.set(k, w),
  });
  return render(App).body;
}

afterEach(() => vi.unstubAllGlobals());

test('Start pokazuje oba treningi, a bez sesji nie ma listy', () => {
  const html = ekran('');
  expect(html).toContain('Całe ciało 15');
  expect(html).toContain('Nogi i pośladki');
  expect(html).not.toContain('Wróć do treningu');
  expect(html).not.toContain('Ostatnie sesje');
});

test('zapisana sesja jest w Historii po ponownym otwarciu strony', () => {
  const zapis = new Map<string, string>();
  dopiszSesje(
    { getItem: (k) => zapis.get(k) ?? null, setItem: (k, w) => void zapis.set(k, w) },
    SESJA,
  );
  const html = ekran('#historia', zapis);
  expect(html).toContain('14 min · 2 serie · trudność 6/10');
  expect(html).toContain('lekkie kolano');
});

test('Start pokazuje przerwany trening z liczbą zrobionych serii', () => {
  const zapis = new Map<string, string>();
  const pamiec = {
    getItem: (k: string) => zapis.get(k) ?? null,
    setItem: (k: string, w: string) => void zapis.set(k, w),
  };
  const start = Date.UTC(2026, 11, 27, 17, 0, 0);
  const p = zakonczSerie(rozpocznij(CALE_CIALO_15, [], start), start + 30_000);
  zmienZapis(pamiec, { wToku: doZapisu(p, start + 40_000) });
  const html = ekran('', zapis);
  expect(html).toContain('Wróć do treningu');
  expect(html).toContain('1 z 15 serii');
});

test('Szczegóły pokazują trening z adresu, z dawką na czas', () => {
  const html = ekran('#szczegoly/nogi-i-posladki');
  expect(html).toContain('Krzesełko przy ścianie');
  expect(html).toContain('3×30 s');
});

test('uszkodzony zapis daje komunikat, a nie pustą historię', () => {
  const html = ekran('#historia', new Map([[KLUCZ, 'zepsute']]));
  expect(html).toContain('Nie udało się wczytać historii');
  expect(html).not.toContain('Tu pojawi się Twój pierwszy trening');
});

test('Podsumowanie treningu przerwanego po jednej serii', () => {
  const start = Date.UTC(2026, 11, 27, 17, 0, 0);
  const p = zakoncz(
    zakonczSerie(rozpocznij(CALE_CIALO_15, [], start), start + 30_000),
    start + 65_000,
  );
  const html = render(Podsumowanie, {
    props: { przebieg: p, blad: null, onzapisz: () => {}, onodrzuc: () => {} },
  }).body;
  expect(html).toContain('1:05');
  expect(html).toContain('/15');
  expect(html.match(/pominięte/g)).toHaveLength(4);
});
