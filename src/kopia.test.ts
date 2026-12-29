import { expect, test } from 'vitest';
import { nazwaKopii, przypomniecOKopii, trescKopii, zKopii } from './kopia';
import { doZapisu, rozpocznij, zakonczSerie } from './przebieg';
import { CALE_CIALO_15 } from './treningi';
import { PUSTY_ZAPIS, type Sesja, type Zapis } from './zapis';

function sesja(koniec: string): Sesja {
  return {
    treningId: 'probny',
    nazwa: 'Próbny',
    poczatek: koniec,
    koniec,
    sekundy: 0,
    trudnosc: 5,
    notatka: '',
    cwiczenia: [],
  };
}

// Stały przykład pliku kopii. Nie zmieniaj go: pilnuje, że stare kopie dalej się wczytują.
const KOPIA =
  '{"wersja":2,"sesje":[{"treningId":"core-20","nazwa":"Core 20",' +
  '"poczatek":"2026-12-27T18:00:00.000Z","koniec":"2026-12-27T18:20:00.000Z","sekundy":1140,' +
  '"trudnosc":7,"notatka":"dobrze","cwiczenia":[{"cwiczenieId":"deska","nazwa":"Deska",' +
  '"rodzaj":"czas","hantle":0,"plan":{"serie":3,"ile":30},"serie":[{"ile":30,"kg":null}]}]}],' +
  '"wToku":null,"dzwiek":false,"kopia":"2026-12-27T19:00:00.000Z"}';

test('plik kopii wczytuje się w całości', () => {
  expect(zKopii(KOPIA)).toEqual(JSON.parse(KOPIA));
});

test('to, co zapisane w kopii, wraca bez zmian', () => {
  const zapis: Zapis = {
    ...PUSTY_ZAPIS,
    dzwiek: false,
    sesje: [sesja('2026-12-27T18:20:00.000Z')],
    kopia: '2026-12-27T19:00:00.000Z',
  };
  expect(zKopii(trescKopii(zapis))).toEqual(zapis);
});

// Stały przykład kopii z Kreatorem. Nie zmieniaj go.
const KOPIA_Z_KREATOREM =
  '{"wersja":2,"sesje":[],"wToku":null,"dzwiek":true,"treningi":[{"id":"wlasny-1",' +
  '"nazwa":"Poranny","partia":"nogi","sprzet":"guma","poziom":"łatwy","przerwa":0,' +
  '"cwiczenia":[{"id":"wlasne-1","nazwa":"Pajacyki","wskazowka":"","rodzaj":"czas","serie":4,' +
  '"ile":40,"hantle":0,"guma":true}]}],"cwiczenia":[{"id":"wlasne-1","nazwa":"Pajacyki",' +
  '"wskazowka":"","rodzaj":"czas","serie":3,"ile":30,"hantle":0,"guma":true,"partia":"Nogi"}]}';

test('własne treningi i ćwiczenia wracają z kopii', () => {
  expect(zKopii(KOPIA_Z_KREATOREM)).toEqual(JSON.parse(KOPIA_Z_KREATOREM));
});

// Stały przykład kopii z Planerem. Nie zmieniaj go.
const KOPIA_Z_PLANEM =
  '{"wersja":2,"sesje":[],"wToku":null,"dzwiek":true,"plan":[{"poniedzialek":"2026-12-28",' +
  '"dni":[{"treningId":"nogi-i-posladki","nazwa":"Nogi i pośladki"},null,{"treningId":"core-20",' +
  '"nazwa":"Core 20","godzina":"18:00"},null,null,null,null]}],"szablony":[{"id":"szablon-1",' +
  '"nazwa":"Lekki","dni":[null,{"treningId":"core-20","nazwa":"Core 20"},null,null,null,null,null]}]}';

test('plan i szablony wracają z kopii', () => {
  expect(zKopii(KOPIA_Z_PLANEM)).toEqual(JSON.parse(KOPIA_Z_PLANEM));
});

// Stały przykład kopii ze ścieżką ćwiczeń. Nie zmieniaj go.
const KOPIA_ZE_SCIEZKA =
  '{"wersja":2,"sesje":[{"treningId":"gora-push","nazwa":"Góra – push",' +
  '"poczatek":"2026-12-30T18:00:00.000Z","koniec":"2026-12-30T18:20:00.000Z","sekundy":1140,' +
  '"trudnosc":null,"notatka":"","cwiczenia":[{"cwiczenieId":"pompki",' +
  '"nazwa":"Pompki przy blacie","rodzaj":"powtorzenia","hantle":0,"stopien":1,' +
  '"plan":{"serie":3,"ile":8},"serie":[{"ile":12,"kg":null}]}]}],"wToku":null,"dzwiek":true,' +
  '"stopnie":[{"treningId":"gora-push","cwiczenieId":"pompki","stopien":1,' +
  '"odlozone":"2026-12-30T18:00:00.000Z"},{"treningId":"cale-cialo-15",' +
  '"cwiczenieId":"pompki-na-kolanach","stopien":2}]}';

test('stopnie ćwiczeń wracają z kopii', () => {
  expect(zKopii(KOPIA_ZE_SCIEZKA)).toEqual(JSON.parse(KOPIA_ZE_SCIEZKA));
});

function zPrzerwanym(zmiana: object): string {
  const start = Date.UTC(2026, 11, 27, 17);
  const p = zakonczSerie(rozpocznij(CALE_CIALO_15, [], start), start + 30_000);
  return JSON.stringify({ ...PUSTY_ZAPIS, wToku: { ...doZapisu(p, start + 40_000), ...zmiana } });
}

test('przerwany trening wraca z kopii', () => {
  expect(zKopii(zPrzerwanym({})).wToku?.wykonane[0]).toEqual([{ ile: 10, kg: null }]);
  expect(zKopii(zPrzerwanym({ zakonczony: true })).wToku?.zakonczony).toBe(true);
  const pominiete = CALE_CIALO_15.cwiczenia.map((_, i) => i === 0);
  expect(zKopii(zPrzerwanym({ pominiete })).wToku?.pominiete).toEqual(pominiete);
});

test.each([
  ['nie JSON', 'lista zakupów'],
  ['ucięty plik', KOPIA.slice(0, 200)],
  ['inny JSON', '{"name":"wycisk"}'],
  ['nowsza wersja', '{"wersja":3,"sesje":[]}'],
  ['sesje bez ćwiczeń', '{"wersja":2,"sesje":[{"nazwa":"x"}],"wToku":null,"dzwiek":true}'],
  ['sesja bez daty', '{"wersja":2,"sesje":[{"cwiczenia":[]}],"wToku":null,"dzwiek":true}'],
  ['brak pozostałych danych', '{"wersja":2,"sesje":[]}'],
  ['zła data kopii', KOPIA.replace('"kopia":"2026-12-27T19:00:00.000Z"', '"kopia":"abc"')],
  ['zła data odłożenia', KOPIA.replace('"kopia":"2026', '"kopiaOdlozona":"x')],
  ['przerwany bez treningu', zPrzerwanym({ trening: undefined })],
  ['przerwany bez serii ćwiczenia', zPrzerwanym({ wykonane: [] })],
  ['przerwany bez ciężarów', zPrzerwanym({ ciezary: [] })],
  ['trening bez ćwiczeń', KOPIA_Z_KREATOREM.replace(/"cwiczenia":\[\{.*?\}\]/, '"cwiczenia":[]')],
  ['trening bez liczby serii', KOPIA_Z_KREATOREM.replace('"serie":4,', '')],
  ['ćwiczenie z nieznaną partią', KOPIA_Z_KREATOREM.replace('"Nogi"', '"Uszy"')],
  ['tydzień planu nie od poniedziałku', KOPIA_Z_PLANEM.replace('2026-12-28', '2026-12-29')],
  ['tydzień planu z datą, której nie ma', KOPIA_Z_PLANEM.replace('2026-12-28', '2026-02-30')],
  ['tydzień planu bez niedzieli', KOPIA_Z_PLANEM.replace('null,null,null,null]', 'null]')],
  ['plan ze złą godziną', KOPIA_Z_PLANEM.replace('18:00', '25:00')],
  ['plan bez treningu', KOPIA_Z_PLANEM.replace('"treningId":"core-20",', '')],
  ['szablon bez nazwy', KOPIA_Z_PLANEM.replace('"nazwa":"Lekki",', '')],
  ['stopień zero', KOPIA_ZE_SCIEZKA.replace('"stopien":2', '"stopien":0')],
  ['stopień bez treningu', KOPIA_ZE_SCIEZKA.replace('"treningId":"cale-cialo-15",', '')],
  ['stopień ze złą datą', KOPIA_ZE_SCIEZKA.replace('"odlozone":"2026', '"odlozone":"x')],
  [
    'sesja ze złym stopniem',
    KOPIA_ZE_SCIEZKA.replace('"stopien":1,"plan"', '"stopien":"1","plan"'),
  ],
  ['zakończony ze złym oznaczeniem', zPrzerwanym({ zakonczony: 'tak' })],
  ['przerwany ze złą listą pominiętych', zPrzerwanym({ pominiete: [] })],
  ['przerwany ze złą datą', zPrzerwanym({ zapisano: 'x' })],
])('%s: błąd zamiast wczytania', (_, tekst) => {
  expect(() => zKopii(tekst)).toThrow();
});

test('nazwa pliku ma dzień z zegara telefonu', () => {
  expect(nazwaKopii(new Date(2026, 0, 5, 0, 30))).toBe('wycisk-kopia-2026-01-05.json');
});

const STYCZEN_31 = new Date('2027-01-31T12:00:00.000Z');

test.each<[string, Partial<Zapis>, boolean]>([
  ['brak treningów', {}, false],
  ['pierwszy trening 29 dni temu', { sesje: [sesja('2027-01-02T12:00:00.000Z')] }, false],
  ['pierwszy trening 30 dni temu', { sesje: [sesja('2027-01-01T12:00:00.000Z')] }, true],
  [
    'liczy się pierwszy trening, nie ostatni',
    { sesje: [sesja('2027-01-30T12:00:00.000Z'), sesja('2026-12-27T12:00:00.000Z')] },
    true,
  ],
  [
    'kopia sprzed 30 dni i nowy trening',
    { kopia: '2027-01-01T12:00:00.000Z', sesje: [sesja('2027-01-20T12:00:00.000Z')] },
    true,
  ],
  [
    'stara kopia, ale nic nie przybyło',
    { kopia: '2026-12-01T12:00:00.000Z', sesje: [sesja('2026-11-30T12:00:00.000Z')] },
    false,
  ],
  [
    'świeża kopia i nowy trening',
    { kopia: '2027-01-20T12:00:00.000Z', sesje: [sesja('2027-01-30T12:00:00.000Z')] },
    false,
  ],
  [
    'odłożone po ostatnim treningu',
    { kopiaOdlozona: '2027-01-31T11:00:00.000Z', sesje: [sesja('2026-12-27T12:00:00.000Z')] },
    false,
  ],
  [
    'odłożone, a potem następny trening',
    {
      kopiaOdlozona: '2027-01-29T12:00:00.000Z',
      sesje: [sesja('2027-01-30T12:00:00.000Z'), sesja('2026-12-27T12:00:00.000Z')],
    },
    true,
  ],
])('przypomnienie o kopii: %s', (_, zapis, wynik) => {
  expect(przypomniecOKopii({ ...PUSTY_ZAPIS, ...zapis }, STYCZEN_31)).toBe(wynik);
});
