<script lang="ts">
  import { onMount } from 'svelte';
  import Biblioteka from './Biblioteka.svelte';
  import { zapowiedzSerii } from './glos';
  import Historia from './Historia.svelte';
  import Kreator from './Kreator.svelte';
  import { nazwaKopii, trescKopii, zKopii } from './kopia';
  import {
    bezCwiczenia,
    bezTreningu,
    dodaj,
    noweId,
    nowyTrening,
    rozne,
    wszystkieTreningi,
    zCwiczeniem,
    zmieniony,
    zTreningiem,
  } from './kreator';
  import { element } from './lista';
  import { zdejmijStaryWpis } from './Objasnienia.svelte';
  import Pasek from './Pasek.svelte';
  import Plan from './Plan.svelte';
  import { bezTreninguWPlanie, jestWPlanie } from './plan';
  import Podsumowanie from './Podsumowanie.svelte';
  import {
    czekaNaZapis,
    doZapisu,
    moznaPominac,
    pominCwiczenie,
    rozpocznij,
    sesjaZPrzerwanego,
    wznow,
    zakoncz,
    zrobioneSerie,
    type Przebieg,
  } from './przebieg';
  import Pytanie from './Pytanie.svelte';
  import { przedTreningiem, RUCHY, type Rozgrzewka } from './rozgrzewka';
  import RuchRozgrzewki from './RuchRozgrzewki.svelte';
  import {
    naStopniach,
    odpowiedz,
    pierwszyRaz,
    bylRobiony,
    poDlugiejPrzerwie,
    pytanieOStopien,
    type PytanieOStopien,
  } from './sciezki';
  import Start from './Start.svelte';
  import Szczegoly from './Szczegoly.svelte';
  import {
    chronDane,
    czuwaj,
    pobierzPlik,
    powiedz,
    ucisz,
    wysylaPliki,
    wyslijPlik,
  } from './telefon';
  import { liczbaSlowo, postep, SERIE, TRENINGI_ODMIANA } from './teksty';
  import { szacowaneMinuty, type Trening, type WlasneCwiczenie } from './treningi';
  import TrybTreningu from './TrybTreningu.svelte';
  import WyborCwiczen from './WyborCwiczen.svelte';
  import {
    dopiszSesje,
    poprawWynik,
    PUSTY_ZAPIS,
    usunSesje,
    wczytaj,
    zastapZapis,
    zmienZapis,
    type Sesja,
    type Zapis,
  } from './zapis';

  const SZCZEGOLY = '#szczegoly/';
  const KREATOR = '#kreator';
  const WYBOR = '#kreator/dodaj';
  const komunikat = (e: unknown) => (e instanceof Error ? e.message : String(e));

  let adres = $state(location.hash);
  /** Skąd otwarto Szczegóły: tam prowadzi „Wróć”. */
  let powrot = $state<'#start' | '#biblioteka'>('#start');
  let przebieg = $state.raw<Przebieg | null>(null);
  /** Rozgrzewka przed nowym treningiem; sam trening zaczyna się dopiero po niej. */
  let rozgrzewka = $state.raw<Rozgrzewka | null>(null);
  let pytanie = $state(false);
  /** Numer ćwiczenia z chwili otwarcia pytania: seria na czas może się pod nim skończyć. */
  let doPominiecia = $state(0);
  /** Trening, który czeka na decyzję, co zrobić z przerwanym. */
  let nowy = $state.raw<Trening | null>(null);
  /** Trening układany w Kreatorze; na telefon trafia dopiero po „Zapisz”. */
  let szkic = $state.raw<{ trening: Trening; poczatkowy: Trening } | null>(null);
  let pytanieKreatora = $state<'wyjscie' | 'cofniecie' | null>(null);
  let zapis = $state.raw<Zapis>(PUSTY_ZAPIS);
  let bladOdczytu = $state<string | null>(null);
  let bladZapisu = $state<string | null>(null);
  /** Wczytana z pliku kopia, która czeka na zgodę na zastąpienie danych. */
  let doWczytania = $state.raw<Zapis | null>(null);
  let bladKopii = $state<string | null>(null);
  const moznaWyslac = wysylaPliki();

  try {
    zapis = wczytaj(localStorage);
  } catch (e) {
    bladOdczytu = komunikat(e);
  }

  /** Chwila, od której liczy się przerwa w treningach; aplikacja bywa otwarta w tle całymi dniami. */
  let teraz = $state(Date.now());

  const treningi = $derived(wszystkieTreningi(zapis));
  /** Te same treningi z ćwiczeniami na swoich stopniach; Kreator zmienia treść bez stopni. */
  const naDzis = $derived(treningi.map((t) => naStopniach(t, zapis, teraz)));
  const zmienione = $derived(treningi.filter(zmieniony).map((t) => t.id));
  const wlasne = $derived(zapis.cwiczenia ?? []);
  /** Zapisana na telefonie wersja układanego treningu; brak przy nowym. */
  const zapisany = $derived(treningi.find((t) => t.id === szkic?.trening.id));
  const wybrany = $derived(treningi.find((t) => adres === SZCZEGOLY + t.id));
  const cofniecie = $derived.by(() => {
    if (!zapisany) return null;
    if (zmieniony(zapisany)) return 'Przywróć oryginał';
    return zapis.treningi?.includes(zapisany) ? 'Usuń trening' : null;
  });
  // Trwający trening wygrywa z adresem, żeby przycisk „wstecz” w telefonie go nie zgubił.
  const ekran = $derived.by(() => {
    if (rozgrzewka) return 'rozgrzewka';
    if (przebieg) return przebieg.faza === 'koniec' ? 'podsumowanie' : 'trening';
    if (szkic && adres === WYBOR) return 'wybor';
    if (szkic && adres === KREATOR) return 'kreator';
    if (wybrany) return 'szczegoly';
    if (adres === '#biblioteka') return 'biblioteka';
    if (adres === '#plan') return 'plan';
    if (adres === '#historia') return 'historia';
    return 'start';
  });

  const zakladka = $derived(
    ekran === 'start' || ekran === 'biblioteka' || ekran === 'plan' || ekran === 'historia'
      ? ekran
      : null,
  );

  $effect(() => {
    if (ekran) window.scrollTo(0, 0);
  });

  onMount(zdejmijStaryWpis);

  // Wspólne dla rozgrzewki i treningu: każdy nowy start zatrzymuje muzykę z innej karty.
  const czuwa = $derived(zapis.dzwiek && (rozgrzewka !== null || ekran === 'trening'));
  $effect(() => {
    if (czuwa) return czuwaj();
  });

  function zmianaAdresu() {
    nowy = null;
    doWczytania = null;
    bladKopii = null;
    if (location.hash !== '#trening' && (przebieg || rozgrzewka)) {
      location.hash = 'trening';
      zapytaj();
    }
    if (szkic && !location.hash.startsWith(KREATOR)) {
      if (rozne(szkic.trening, szkic.poczatkowy)) {
        location.hash = KREATOR;
        pytanieKreatora = 'wyjscie';
      } else szkic = null;
    }
    if (
      location.hash.startsWith(SZCZEGOLY) &&
      !adres.startsWith(SZCZEGOLY) &&
      !adres.startsWith(KREATOR) &&
      adres !== '#trening'
    ) {
      powrot = adres === '#biblioteka' ? '#biblioteka' : '#start';
    }
    adres = location.hash;
  }

  function zapytaj() {
    doPominiecia = przebieg?.cwiczenie ?? 0;
    pytanie = true;
  }

  function pokaz(p: Przebieg) {
    przebieg = p;
    location.hash = 'trening';
  }

  function otworzKreator(trening: Trening) {
    bladZapisu = null;
    szkic = { trening, poczatkowy: trening };
    location.hash = KREATOR;
  }

  function zacznijUkladac() {
    powrot = '#biblioteka';
    otworzKreator(nowyTrening(noweId('wlasny')));
  }

  function zmienSzkic(trening: Trening) {
    if (szkic) szkic = { ...szkic, trening };
  }

  function zamknijKreator(dokad: string) {
    szkic = null;
    pytanieKreatora = null;
    bladZapisu = null;
    location.replace(dokad);
  }

  /** Zmienia własne treningi i ćwiczenia; gdy się nie uda, zwraca false. */
  function zmienWlasne(co: string, zmiana: (z: Zapis) => Partial<Omit<Zapis, 'wersja'>>): boolean {
    const udane = utrwal(co, () => zmienZapis(localStorage, zmiana(wczytaj(localStorage))));
    if (udane) chronDane();
    return udane;
  }

  function zapiszSzkic() {
    const trening = szkic?.trening;
    if (trening && zmienWlasne('treningu', (z) => zTreningiem(z, trening))) {
      zamknijKreator(SZCZEGOLY + trening.id);
    }
  }

  function cofnijTrening() {
    const id = szkic?.trening.id;
    const wracaOryginal = zapisany !== undefined && zmieniony(zapisany);
    if (
      id &&
      zmienWlasne('zmiany', (z) => ({
        ...bezTreningu(z, id),
        ...(!wracaOryginal && bezTreninguWPlanie(z, id, new Date())),
      }))
    ) {
      zamknijKreator(wracaOryginal ? SZCZEGOLY + id : '#biblioteka');
    } else pytanieKreatora = null;
  }

  const zapiszCwiczenie = (c: WlasneCwiczenie) =>
    zmienWlasne('ćwiczenia', (z) => zCwiczeniem(z, c));
  const usunCwiczenie = (id: string) => zmienWlasne('zmiany', (z) => bezCwiczenia(z, id));

  function start(trening: Trening) {
    if (zapis.wToku) nowy = trening;
    else {
      rozgrzewka = przedTreningiem(naStopniach(trening, zapis, teraz), Date.now());
      location.hash = 'trening';
      if (zapis.dzwiek) void powiedz([element(RUCHY, rozgrzewka.ruch).nazwa]);
    }
  }

  function zmianaRozgrzewki(r: Rozgrzewka | null) {
    const trening = rozgrzewka?.trening;
    rozgrzewka = r;
    if (r || !trening) return;
    // Ostatni ruch kończy się też pod otwartym oknem, a wtedy nie ma już czego przerywać.
    pytanie = false;
    const p = rozpocznij(trening, zapis.sesje, Date.now());
    pokaz(p);
    const pierwsze = trening.cwiczenia[p.cwiczenie];
    if (zapis.dzwiek && pierwsze) void powiedz(zapowiedzSerii(pierwsze.nazwa, p.seria));
  }

  function wyjdzZRozgrzewki() {
    const id = rozgrzewka?.trening.id;
    ucisz();
    rozgrzewka = null;
    pytanie = false;
    if (!id) return;
    // Bez czekania na zmianę adresu, bo na chwilę pokazałby się Start.
    adres = SZCZEGOLY + id;
    location.replace(adres);
  }

  function odpowiedzOStopniu(treningId: string, naCo: PytanieOStopien, tak: boolean) {
    utrwal('odpowiedzi', () =>
      zmienZapis(localStorage, odpowiedz(wczytaj(localStorage), treningId, naCo, tak)),
    );
  }

  function wroc() {
    nowy = null;
    if (zapis.wToku) pokaz(wznow(zapis.wToku, Date.now(), zapis.sesje));
  }

  /** Zmienia zapis na telefonie; gdy się nie uda, pokazuje błąd i zwraca false. */
  function utrwal(co: string, zmiana: () => Zapis): boolean {
    try {
      zapis = zmiana();
      bladZapisu = null;
      return true;
    } catch (e) {
      bladZapisu = `Nie udało się zapisać ${co}: ${komunikat(e)}`;
      return false;
    }
  }

  function przelaczDzwiek() {
    utrwal('wyłącznika dźwięku', () => zmienZapis(localStorage, { dzwiek: !zapis.dzwiek }));
    if (!zapis.dzwiek) ucisz();
  }

  function zapiszWToku() {
    const p = przebieg;
    // Bez żadnej zrobionej serii nie ma do czego wracać.
    if (!p || zrobioneSerie(p) === 0) return;
    utrwal('treningu', () => zmienZapis(localStorage, { wToku: doZapisu(p, Date.now()) }));
  }

  function zmianaPrzebiegu(p: Przebieg) {
    const doUtrwalenia =
      p.wykonane !== przebieg?.wykonane ||
      p.pominiete !== przebieg.pominiete ||
      p.ciezary !== przebieg.ciezary ||
      p.gumy !== przebieg.gumy ||
      (p.faza === 'koniec' && przebieg.faza !== 'koniec');
    przebieg = p;
    // Ostatnia seria na czas kończy się też pod otwartym oknem; „Odrzuć” weszłoby pod palec zamiast „Zakończ i zapisz”.
    if (p.faza === 'koniec' || p.faza === 'zostalo') pytanie = false;
    if (doUtrwalenia) zapiszWToku();
  }

  function opusc(dokad: '#start' | '#historia') {
    ucisz();
    przebieg = null;
    pytanie = false;
    bladZapisu = null;
    location.replace(dokad);
  }

  function zapisz(sesja: Sesja) {
    if (!utrwal('sesji', () => dopiszSesje(localStorage, sesja))) return;
    chronDane();
    opusc('#historia');
  }

  function odrzuc() {
    const udane =
      zapis.wToku === null || utrwal('odrzucenia', () => zmienZapis(localStorage, { wToku: null }));
    if (udane) opusc('#start');
    else pytanie = false;
  }

  function zapiszKopie() {
    const teraz = new Date();
    bladKopii = null;
    // Najpierw data, żeby była też w pliku i wróciła razem z nim.
    if (!utrwal('daty kopii', () => zmienZapis(localStorage, { kopia: teraz.toISOString() }))) {
      return;
    }
    pobierzPlik(nazwaKopii(teraz), trescKopii(zapis));
  }

  async function wyslijKopie() {
    const teraz = new Date();
    const kopia = teraz.toISOString();
    bladKopii = null;
    try {
      const wyslano = await wyslijPlik(nazwaKopii(teraz, 'txt'), trescKopii({ ...zapis, kopia }));
      if (wyslano) utrwal('daty kopii', () => zmienZapis(localStorage, { kopia }));
    } catch (e) {
      bladKopii = `Nie udało się wysłać kopii: ${komunikat(e)}. Użyj „Zapisz kopię”.`;
    }
  }

  function odlozKopie() {
    utrwal('odłożenia kopii', () =>
      zmienZapis(localStorage, { kopiaOdlozona: new Date().toISOString() }),
    );
  }

  async function wybranoKopie(plik: File) {
    bladKopii = null;
    try {
      doWczytania = zKopii(await plik.text());
    } catch (e) {
      bladKopii = `Nie udało się wczytać pliku „${plik.name}”: ${komunikat(e)}. Dane na telefonie zostają bez zmian.`;
    }
  }

  function wczytajKopie() {
    const kopia = doWczytania;
    doWczytania = null;
    if (kopia && utrwal('wczytanej kopii', () => zastapZapis(localStorage, kopia))) {
      bladOdczytu = null;
    }
  }

  function zacznijNowy(coZPrzerwanym: 'zapisz' | 'odrzuc') {
    const { wToku } = zapis;
    const trening = nowy;
    nowy = null;
    if (!wToku || !trening) return;
    const udane = utrwal('przerwanego treningu', () =>
      coZPrzerwanym === 'zapisz'
        ? dopiszSesje(localStorage, sesjaZPrzerwanego(wToku))
        : zmienZapis(localStorage, { wToku: null }),
    );
    if (udane) start(trening);
  }
</script>

<svelte:window onhashchange={zmianaAdresu} />
<!-- Telefon może zamknąć stronę w tle bez ostrzeżenia, więc czas treningu zapisuje się przy jej zejściu z ekranu. -->
<svelte:document
  onvisibilitychange={() => {
    if (document.visibilityState === 'hidden') zapiszWToku();
    else teraz = Date.now();
  }}
/>

<main class={['ekran', { 'ekran-z-paskiem': zakladka }]}>
  {#if bladOdczytu && zakladka}
    <p class="karta" role="alert">
      Nie udało się wczytać historii: {bladOdczytu}. Zapis na telefonie zostaje nietknięty.
    </p>
  {/if}
  {#if bladZapisu && ekran !== 'podsumowanie' && ekran !== 'kreator'}
    <p class="karta" role="alert">{bladZapisu}</p>
  {/if}
  {#if ekran === 'start'}
    <Start
      treningi={naDzis}
      {zapis}
      {bladKopii}
      onwroc={wroc}
      onzapisz={zapiszKopie}
      onwyslij={moznaWyslac ? wyslijKopie : undefined}
      onpozniej={odlozKopie}
    />
  {:else if ekran === 'biblioteka'}
    <Biblioteka
      treningi={naDzis}
      {zmienione}
      {wlasne}
      blad={bladZapisu}
      onnowy={zacznijUkladac}
      oncwiczenie={zapiszCwiczenie}
      onusuncwiczenie={usunCwiczenie}
    />
  {:else if ekran === 'plan'}
    <Plan
      treningi={naDzis}
      {zapis}
      blad={bladZapisu}
      onzmiana={(zmiana) => zmienWlasne('planu', zmiana)}
    />
  {:else if ekran === 'historia'}
    <Historia
      sesje={zapis.sesje}
      kopia={zapis.kopia}
      blad={bladOdczytu !== null}
      {bladKopii}
      onzapisz={zapiszKopie}
      onwyslij={moznaWyslac ? wyslijKopie : undefined}
      onwczytaj={wybranoKopie}
      {bladZapisu}
      onusun={(s) => utrwal('zmiany', () => usunSesje(localStorage, s.poczatek))}
      onpopraw={(s, id, serie) =>
        utrwal('poprawki', () => poprawWynik(localStorage, s.poczatek, id, serie))}
    />
  {:else if wybrany && ekran === 'szczegoly'}
    {const trening = $derived(naStopniach(wybrany, zapis, teraz))}
    <Szczegoly
      {trening}
      pierwszyTrening={!bylRobiony(trening.id, zapis.sesje)}
      nowyStopien={trening.cwiczenia.some((c) => pierwszyRaz(trening.id, c, zapis.sesje, teraz))}
      {powrot}
      poPrzerwie={poDlugiejPrzerwie(wybrany, zapis.sesje, teraz)}
      pytanie={pytanieOStopien(wybrany, zapis, teraz)}
      onodpowiedz={(naCo, tak) => odpowiedzOStopniu(wybrany.id, naCo, tak)}
      onstart={() => start(wybrany)}
      onzmien={() => otworzKreator(wybrany)}
    />
  {:else if szkic && ekran === 'kreator'}
    <Kreator
      trening={szkic.trening}
      minuty={szacowaneMinuty(naStopniach(szkic.trening, zapis, teraz))}
      {wlasne}
      tytul={zapisany ? 'Zmień trening' : 'Nowy trening'}
      powrot={zapisany ? SZCZEGOLY + zapisany.id : '#biblioteka'}
      {cofniecie}
      blad={bladZapisu}
      onzmiana={zmienSzkic}
      ondodaj={() => (location.hash = WYBOR)}
      onzapisz={zapiszSzkic}
      oncofnij={() => (pytanieKreatora = 'cofniecie')}
    />
  {:else if szkic && ekran === 'wybor'}
    {const trening = $derived(szkic.trening)}
    <WyborCwiczen
      {trening}
      {wlasne}
      blad={bladZapisu}
      oncwiczenie={zapiszCwiczenie}
      ondodaj={(nowe) => {
        zmienSzkic(dodaj(trening, nowe));
        history.back();
      }}
      onwroc={() => history.back()}
    />
  {:else if rozgrzewka}
    <RuchRozgrzewki
      {rozgrzewka}
      dzwiek={zapis.dzwiek}
      onzmiana={zmianaRozgrzewki}
      ondzwiek={przelaczDzwiek}
      onwyjdz={() => (pytanie = true)}
    />
  {:else if przebieg && ekran === 'trening'}
    <TrybTreningu
      {przebieg}
      sesje={zapis.sesje}
      dzwiek={zapis.dzwiek}
      onzmiana={zmianaPrzebiegu}
      ondzwiek={przelaczDzwiek}
      onzakoncz={zapytaj}
    />
  {:else if przebieg}
    <Podsumowanie
      {przebieg}
      blad={bladZapisu}
      onzapisz={zapisz}
      onodrzuc={() => (pytanie = true)}
      onzmiana={zmianaPrzebiegu}
    />
  {/if}
</main>

{#if zakladka}<Pasek ekran={zakladka} />{/if}

{#if pytanie && rozgrzewka}
  <Pytanie
    tytul="Przerwać rozgrzewkę?"
    opis="Trening jeszcze się nie zaczął, więc nic nie przepadnie."
    onwroc={() => (pytanie = false)}
  >
    <button class="przycisk przycisk-glowny" onclick={() => (pytanie = false)}>
      Wróć do rozgrzewki
    </button>
    <button class="przycisk" onclick={wyjdzZRozgrzewki}>Wyjdź</button>
  </Pytanie>
{/if}

{#if pytanie && przebieg}
  {const zrobione = $derived(przebieg ? zrobioneSerie(przebieg) : 0)}
  {const trwa = $derived(przebieg?.faza !== 'koniec')}
  {const biezace = $derived(
    przebieg && moznaPominac(przebieg) ? przebieg.trening.cwiczenia[doPominiecia]?.nazwa : null,
  )}
  <Pytanie
    tytul={trwa ? 'Zakończyć trening?' : 'Odrzucić sesję?'}
    opis={(biezace ? `Teraz: ${biezace}. ` : '') +
      (zrobione === 0
        ? 'Nie ma jeszcze żadnej zrobionej serii.'
        : `Zrobione: ${liczbaSlowo(zrobione, SERIE)}. Odrzuconej sesji nie da się odzyskać.`)}
    onwroc={() => (pytanie = false)}
  >
    <button class="przycisk przycisk-glowny" onclick={() => (pytanie = false)}>
      {trwa ? 'Wróć do treningu' : 'Wróć do podsumowania'}
    </button>
    {#if biezace}
      <button
        class="przycisk"
        onclick={() => {
          if (przebieg) {
            const po = pominCwiczenie(przebieg, doPominiecia, Date.now());
            if (po !== przebieg) ucisz();
            zmianaPrzebiegu(po);
          }
          pytanie = false;
        }}
      >
        Pomiń tylko to ćwiczenie
      </button>
    {/if}
    {#if trwa && zrobione > 0}
      <button
        class="przycisk"
        onclick={() => {
          ucisz();
          if (przebieg) przebieg = zakoncz(przebieg, Date.now());
          zapiszWToku();
          pytanie = false;
        }}
      >
        Zakończ i zapisz
      </button>
    {/if}
    <button class="przycisk" onclick={odrzuc}>Odrzuć</button>
  </Pytanie>
{/if}

{#if nowy && zapis.wToku}
  <Pytanie
    tytul="Masz {czekaNaZapis(zapis.wToku) ? 'niezapisany' : 'przerwany'} trening"
    opis="{zapis.wToku.trening.nazwa}: {postep(zapis.wToku)}."
    onwroc={() => (nowy = null)}
  >
    <button class="przycisk przycisk-glowny" onclick={wroc}>Wróć do niego</button>
    <button class="przycisk" onclick={() => zacznijNowy('zapisz')}>Zapisz go i zacznij nowy</button>
    <button class="przycisk" onclick={() => zacznijNowy('odrzuc')}>
      Odrzuć go i zacznij nowy
    </button>
  </Pytanie>
{/if}

{#if szkic && pytanieKreatora === 'wyjscie'}
  <Pytanie
    tytul="Wyjść bez zapisu?"
    opis="Zmiany w treningu znikną."
    onwroc={() => (pytanieKreatora = null)}
  >
    <button class="przycisk przycisk-glowny" onclick={() => (pytanieKreatora = null)}>
      Wróć do układania
    </button>
    <button
      class="przycisk"
      onclick={() => zamknijKreator(zapisany ? SZCZEGOLY + zapisany.id : '#biblioteka')}
    >
      Wyjdź bez zapisu
    </button>
  </Pytanie>
{/if}

{#if pytanieKreatora === 'cofniecie' && zapisany}
  <Pytanie
    tytul="{cofniecie}?"
    opis="{zmieniony(zapisany)
      ? 'Twoje zmiany w tym treningu znikną.'
      : `Treningu nie da się odzyskać.${
          jestWPlanie(zapis, zapisany.id, new Date()) ? ' Zniknie też z planu i szablonów.' : ''
        }`} Zrobione sesje zostają w Historii."
    onwroc={() => (pytanieKreatora = null)}
  >
    <button class="przycisk przycisk-glowny" onclick={() => (pytanieKreatora = null)}>
      Zostaw, jak jest
    </button>
    <button class="przycisk" onclick={cofnijTrening}>{cofniecie}</button>
  </Pytanie>
{/if}

{#if doWczytania}
  {const wKopii = $derived(liczbaSlowo(doWczytania?.sesje.length ?? 0, TRENINGI_ODMIANA))}
  {const naTelefonie = $derived(liczbaSlowo(zapis.sesje.length, TRENINGI_ODMIANA))}
  <Pytanie
    tytul="Wczytać kopię?"
    opis={bladOdczytu
      ? `W kopii: ${wKopii}. Zastąpi zapis na telefonie, którego nie da się odczytać.`
      : `Na telefonie: ${naTelefonie}${zapis.wToku ? ` i jeden ${czekaNaZapis(zapis.wToku) ? 'niezapisany' : 'przerwany'}` : ''}, w kopii: ${wKopii}. ` +
        'Kopia zastąpi wszystko, co jest teraz w aplikacji, także plan oraz treningi i ćwiczenia z Kreatora.'}
    onwroc={() => (doWczytania = null)}
  >
    <button class="przycisk przycisk-glowny" onclick={wczytajKopie}>Wczytaj kopię</button>
    <button class="przycisk" onclick={() => (doWczytania = null)}>Zostaw, jak jest</button>
  </Pytanie>
{/if}
