import { render } from 'svelte/server';
import { afterEach, expect, test, vi } from 'vitest';
import App from './App.svelte';
import Cwiczenia from './Cwiczenia.svelte';
import KartaRozgrzewki from './KartaRozgrzewki.svelte';
import OknoCwiczenia from './OknoCwiczenia.svelte';
import OknoSesji from './OknoSesji.svelte';
import Podsumowanie from './Podsumowanie.svelte';
import { doZapisu, rozpocznij, zakoncz, zakonczSerie } from './przebieg';
import { przedTreningiem, zacznijRozgrzewke } from './rozgrzewka';
import RuchRozgrzewki from './RuchRozgrzewki.svelte';
import TrybTreningu from './TrybTreningu.svelte';
import { CALE_CIALO_15, NOGI_I_POSLADKI, TRENINGI } from './treningi';
import { dopiszSesje, KLUCZ, PUSTY_ZAPIS, zmienZapis, type Sesja } from './zapis';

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

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('Start proponuje jeden trening i prowadzi do wszystkich, a bez sesji nie ma listy', () => {
  const html = ekran('');
  expect(html).toContain('Całe ciało 15');
  expect(html).not.toContain('Nogi i pośladki');
  expect(html).toContain('Wszystkie treningi');
  expect(html).not.toContain('Wróć do treningu');
  expect(html).not.toContain('Ostatnie sesje');
});

test('po zrobionym treningu Start proponuje następny nierobiony', () => {
  const html = ekran('', new Map([[KLUCZ, JSON.stringify({ ...PUSTY_ZAPIS, sesje: [SESJA] })]]));
  expect(html).toContain('href="#szczegoly/cale-cialo-z-hantlami"');
  expect(html).not.toContain('href="#szczegoly/cale-cialo-15"');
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

test('zakończony, ale niezapisany trening nie jest na Starcie przerwanym', () => {
  const start = Date.UTC(2026, 11, 27, 17, 0, 0);
  const p = zakonczSerie(rozpocznij(CALE_CIALO_15, [], start), start + 30_000);
  const wToku = doZapisu(zakoncz(p, start + 40_000), start + 50_000);
  const html = ekran('', new Map([[KLUCZ, JSON.stringify({ ...PUSTY_ZAPIS, wToku })]]));
  expect(html).toContain('Niezapisany trening');
  expect(html).toContain('Wróć do podsumowania');
  expect(html).not.toContain('Przerwany');
});

const Z_PLANEM = {
  ...PUSTY_ZAPIS,
  plan: [
    {
      poniedzialek: '2026-12-28',
      dni: [
        { treningId: 'cale-cialo-15', nazwa: 'Całe ciało 15' },
        null,
        { treningId: 'core-20', nazwa: 'Core 20', godzina: '18:00' },
        null,
        { treningId: 'gora-push', nazwa: 'Góra – push' },
        null,
        null,
      ],
    },
  ],
};

test('Start pokazuje trening z planu: dzisiejszy, zaległy, a bez planu zwykłą propozycję', () => {
  const zapis = new Map([[KLUCZ, JSON.stringify(Z_PLANEM)]]);
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 12) });
  const sroda = ekran('', zapis);
  expect(sroda).toContain('Z planu · dziś, 18:00');
  expect(sroda).toContain('href="#szczegoly/core-20"');
  vi.setSystemTime(new Date(2026, 11, 31, 12));
  expect(ekran('', zapis)).toContain('Z planu · zaległy z poniedziałku');
  vi.setSystemTime(new Date(2027, 0, 4, 12));
  expect(ekran('', zapis)).not.toContain('Z planu');
});

test('przerwany trening zastępuje na Starcie propozycję', () => {
  const start = Date.UTC(2026, 11, 27, 17, 0, 0);
  const p = zakonczSerie(rozpocznij(CALE_CIALO_15, [], start), start + 30_000);
  const zapis = { ...Z_PLANEM, wToku: doZapisu(p, start + 40_000) };
  const html = ekran('', new Map([[KLUCZ, JSON.stringify(zapis)]]));
  expect(html).toContain('Wróć do treningu');
  expect(html).not.toContain('#szczegoly/');
  expect(html).toContain('Wszystkie treningi');
});

test('Plan pokazuje tydzień na przełomie roku i zrobiony trening', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 12) });
  const sesja = { ...SESJA, poczatek: new Date(2026, 11, 29, 9).toISOString() };
  const html = ekran('#plan', new Map([[KLUCZ, JSON.stringify({ ...Z_PLANEM, sesje: [sesja] })]]));
  expect(html).toContain('28 gru – 3 sty');
  expect(html).toContain('poniedziałek: Całe ciało 15, zrobiony, zmień');
  expect(html).toContain('środa: Core 20, zmień');
  expect(html).toContain('niedziela: dodaj trening');
});

test('Szczegóły pokazują trening z adresu, z dawką na czas', () => {
  const html = ekran('#szczegoly/nogi-i-posladki');
  expect(html).toContain('Wysokie krzesełko');
  expect(html).toContain('3×20 s');
});

test('Biblioteka pokazuje kafelki wszystkich treningów i ich liczbę', () => {
  const html = ekran('#biblioteka');
  expect(html.match(/href="#szczegoly\//g)).toHaveLength(8);
  expect(html).toContain('8 treningów');
  expect(html).not.toContain('Wyczyść filtry');
});

const PRZYSIAD = CALE_CIALO_15.cwiczenia[0]!;

test('okno ćwiczenia ma komentarz, a przy własnym samą wskazówkę', () => {
  const okno = (id: string) =>
    render(OknoCwiczenia, {
      props: {
        cwiczenie: { ...PRZYSIAD, id, wskazowka: 'plecy proste' },
        onwroc: () => {},
      },
    }).body;
  const gotowe = okno('przysiad');
  for (const napis of ['Jak zrobić', 'Najczęstszy błąd', 'Łatwiej', 'Trudniej'])
    expect(gotowe).toContain(napis);
  expect(okno('wlasne-1')).toContain('plecy proste');
  expect(okno('wlasne-1')).not.toContain('Jak zrobić');
});

test('okno pompek pokazuje ścieżkę: cel przy obecnym stopniu i co dalej', () => {
  const okno = (stopien: number, ile: number) =>
    render(OknoCwiczenia, {
      props: { cwiczenie: { ...PRZYSIAD, id: 'pompki', stopien, ile }, onwroc: () => {} },
    }).body.replace(/<!--.*?-->/g, '');
  const drugi = okno(2, 9);
  expect(drugi).toContain('Twoja ścieżka');
  expect(drugi).toMatch(/na kolanach&nbsp;· cel 9|na kolanach\s· cel 9/);
  expect(drugi).toContain('Dalej: dwa razy z rzędu 3×12');
  expect(okno(4, 12)).toContain('To ostatni stopień.');
  expect(okno(4, 12)).not.toContain('Dalej:');
});

test('lista ćwiczeń w Bibliotece pokazuje każde raz, ze sprzętem', () => {
  const html = render(Cwiczenia, { props: { treningi: TRENINGI } }).body;
  expect(html).toContain('31 ćwiczeń');
  expect(html.match(/>Przysiad</g)).toHaveLength(1);
  expect(html).toContain('hantel');
});

const Z_KREATORA = {
  ...PUSTY_ZAPIS,
  treningi: [
    { ...CALE_CIALO_15, nazwa: 'Całe ciało po mojemu' },
    {
      ...CALE_CIALO_15,
      id: 'wlasny-1',
      nazwa: 'Poranny',
      cwiczenia: [{ ...CALE_CIALO_15.cwiczenia[0]!, id: 'wlasne-1', nazwa: 'żuraw' }],
    },
  ],
};

test('Biblioteka pokazuje zmieniony gotowy trening na jego miejscu i własny z literą', () => {
  const html = ekran('#biblioteka', new Map([[KLUCZ, JSON.stringify(Z_KREATORA)]]));
  expect(html).toContain('9 treningów');
  expect(html).toContain('Całe ciało po mojemu');
  expect(html).not.toContain('Całe ciało 15');
  expect(html.match(/zmieniony/g)).toHaveLength(1);
  expect(html).toMatch(/>\s*Ż\s*</);
});

test('Szczegóły własnego treningu działają po ponownym otwarciu strony', () => {
  const html = ekran('#szczegoly/wlasny-1', new Map([[KLUCZ, JSON.stringify(Z_KREATORA)]]));
  expect(html).toContain('Poranny');
  expect(html).toContain('żuraw');
});

test('uszkodzony zapis daje komunikat, a nie pustą historię', () => {
  const html = ekran('#historia', new Map([[KLUCZ, 'zepsute']]));
  expect(html).toContain('Nie udało się wczytać historii');
  expect(html).not.toContain('Tu pojawi się Twój pierwszy trening');
});

test('bez kopii od ponad miesiąca Start o niej przypomina, a Historia pokazuje jej brak', () => {
  const zapis = new Map([[KLUCZ, JSON.stringify({ ...PUSTY_ZAPIS, sesje: [SESJA] })]]);
  vi.useFakeTimers({ now: new Date('2027-01-20T12:00:00.000Z') });
  expect(ekran('', zapis)).not.toContain('Zapisz kopię');
  vi.setSystemTime(new Date('2027-01-27T12:00:00.000Z'));
  expect(ekran('', zapis)).toContain('Zapisz kopię');
  expect(ekran('', zapis)).toContain('Zapisany plik prześlij poza telefon');
  expect(ekran('#historia', zapis)).toContain('Jeszcze nie zapisano żadnej kopii');
});

test('po zapisaniu kopii Historia radzi przesłać plik poza telefon', () => {
  const zKopia = { ...PUSTY_ZAPIS, sesje: [SESJA], kopia: '2026-12-28T12:00:00.000Z' };
  expect(ekran('#historia', new Map([[KLUCZ, JSON.stringify(zKopia)]]))).toContain(
    'Prześlij plik poza telefon',
  );
  expect(ekran('#historia')).not.toContain('Prześlij plik poza telefon');
});

test('nieczytelnego zapisu nie da się skopiować, ale można wczytać kopię', () => {
  const html = ekran('#historia', new Map([[KLUCZ, 'zepsute']]));
  expect(html).not.toContain('Zapisz kopię');
  expect(html).toContain('Wczytaj kopię');
});

test('okno sesji pokazuje serie, ciężar, pominięte ćwiczenie i notatkę', () => {
  const przysiad = SESJA.cwiczenia[0]!;
  const sesja: Sesja = {
    ...SESJA,
    cwiczenia: [
      {
        ...przysiad,
        nazwa: 'Przysiad z hantlami',
        hantle: 2,
        serie: [
          { ile: 12, kg: 5 },
          { ile: 10, kg: 6 },
        ],
      },
      { ...przysiad, cwiczenieId: 'deska', nazwa: 'Deska', rodzaj: 'czas', serie: [] },
    ],
  };
  const html = render(OknoSesji, {
    props: { sesja, blad: null, onusun: () => true, onpopraw: () => true, onwroc: () => {} },
  }).body;
  expect(html).toContain('niedziela · 27 grudnia');
  expect(html).toContain('14 min · 2 serie · trudność 6/10');
  expect(html).toContain('2 × 5–6 kg');
  expect(html).toContain('12 · 10');
  expect(html.match(/pominięte/g)).toHaveLength(1);
  expect(html).toContain('lekkie kolano');
});

test('Podsumowanie treningu przerwanego po jednej serii', () => {
  const start = Date.UTC(2026, 11, 27, 17, 0, 0);
  const p = zakoncz(
    zakonczSerie(rozpocznij(CALE_CIALO_15, [], start), start + 30_000),
    start + 65_000,
  );
  const html = render(Podsumowanie, {
    props: { przebieg: p, blad: null, onzapisz: () => {}, onodrzuc: () => {}, onzmiana: () => {} },
  }).body;
  expect(html).toContain('1:05');
  expect(html).toContain('/15');
  expect(html.match(/pominięte/g)).toHaveLength(4);
  expect(html).not.toContain('Objętość');
});

test('Podsumowanie treningu z hantlami pokazuje objętość', () => {
  const start = Date.UTC(2026, 11, 27, 17, 0, 0);
  const p = zakoncz(
    zakonczSerie(rozpocznij(NOGI_I_POSLADKI, [], start), start + 30_000),
    start + 65_000,
  );
  const html = render(Podsumowanie, {
    props: { przebieg: p, blad: null, onzapisz: () => {}, onodrzuc: () => {}, onzmiana: () => {} },
  }).body;
  // Jedna seria przysiadu: 12 powtórzeń z dwoma hantlami po 2 kg.
  expect(html).toContain('Objętość');
  expect(html).toMatch(/\b48<span[^>]*>\skg/);
});

test('Tryb treningu pokazuje ostatni wynik tej samej serii, a bez wcześniejszej sesji nic', () => {
  const start = Date.UTC(2026, 11, 28, 17, 0, 0);
  const pierwsza = rozpocznij(CALE_CIALO_15, [], start);
  const poSerii = zakonczSerie(pierwsza, start + 30_000);
  const tryb = (przebieg: typeof pierwsza, sesje: Sesja[]) =>
    render(TrybTreningu, {
      props: {
        przebieg,
        sesje,
        dzwiek: true,
        onzmiana: () => {},
        ondzwiek: () => {},
        onzakoncz: () => {},
      },
    }).body;
  expect(tryb(pierwsza, [SESJA])).toContain('Seria 1 z 3, ostatnio 10');
  expect(tryb(poSerii, [SESJA])).toContain('Następna: seria 2 z 3, ostatnio 8');
  expect(tryb(pierwsza, [])).not.toContain('ostatnio');
});

test('Tryb treningu pokazuje ostatni wynik ćwiczenia na czas w sekundach', () => {
  const start = Date.UTC(2026, 11, 28, 17, 0, 0);
  const deska = {
    id: 'deska',
    nazwa: 'Deska',
    wskazowka: '',
    rodzaj: 'czas',
    serie: 3,
    ile: 30,
    hantle: 0,
  } as const;
  const sesja: Sesja = {
    ...SESJA,
    cwiczenia: [
      {
        cwiczenieId: 'deska',
        nazwa: 'Deska',
        rodzaj: 'czas',
        hantle: 0,
        plan: { serie: 3, ile: 30 },
        serie: [{ ile: 22, kg: null }],
      },
    ],
  };
  const html = render(TrybTreningu, {
    props: {
      przebieg: rozpocznij({ ...CALE_CIALO_15, cwiczenia: [deska] }, [], start),
      sesje: [sesja],
      dzwiek: true,
      onzmiana: () => {},
      ondzwiek: () => {},
      onzakoncz: () => {},
    },
  }).body;
  expect(html).toContain('Seria 1 z 3, ostatnio 22 s');
});

test('karta rozgrzewki pokazuje pięć ruchów z czasem i da się pominąć', () => {
  const html = render(KartaRozgrzewki, {
    props: { onzacznij: () => {}, onpomin: () => {}, onwyjdz: () => {} },
  }).body;
  expect(html).toContain('Przed treningiem · 6 min');
  expect(html.match(/<li/g)).toHaveLength(5);
  expect(html).toContain('3:00');
  expect(html).toContain('Zacznij rozgrzewkę');
  expect(html).toContain('Pomiń');
});

test('ruch rozgrzewki zapowiada następny, a ostatni pierwsze ćwiczenie treningu', () => {
  const start = Date.UTC(2026, 11, 29, 17, 0, 0);
  vi.useFakeTimers({ now: start });
  const ruch = (numer: number) =>
    render(RuchRozgrzewki, {
      props: {
        rozgrzewka: {
          ...zacznijRozgrzewke(przedTreningiem(CALE_CIALO_15, start), start),
          ruch: numer,
        },
        numer,
        dzwiek: true,
        onzmiana: () => {},
        ondzwiek: () => {},
        onwyjdz: () => {},
      },
    }).body;
  const pierwszy = ruch(0);
  expect(pierwszy).toContain('Ruch 1 z 5');
  expect(pierwszy).toContain('3:00');
  expect(pierwszy).toContain('Pięty w przód');
  expect(pierwszy).not.toContain('Potem trening');
  const ostatni = ruch(4);
  expect(ostatni).toContain('Potem trening');
  expect(ostatni).toContain('3 × 10');
});
