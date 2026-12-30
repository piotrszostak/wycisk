<script lang="ts">
  import { zapowiedzSerii } from './glos';
  import Ikona from './Ikona.svelte';
  import { KOMENTARZE } from './komentarze';
  import { element } from './lista';
  import NaglowekTreningu from './NaglowekTreningu.svelte';
  import Nastepne from './Nastepne.svelte';
  import Odliczanie from './Odliczanie.svelte';
  import OknoCwiczenia from './OknoCwiczenia.svelte';
  import PasekPostepu from './PasekPostepu.svelte';
  import {
    ciezaryDla,
    coZostalo,
    ostatnioWSerii,
    polowaMiedzy,
    podwojneStukniecie,
    pomin,
    poSerii,
    PRZYGOTOWANIE,
    przejdzDo,
    przelaczPauze,
    stanCwiczen,
    trwanie,
    uplynelo,
    zakoncz,
    zakonczSerie,
    zmienCiezar,
    zmienGume,
    zmienPowtorzenia,
    zostalo,
    zrobioneSerie,
    zrobWszystkie,
    type Przebieg,
  } from './przebieg';
  import Pytanie from './Pytanie.svelte';
  import Scena from './Scena.svelte';
  import { wyglad } from './sciezki';
  import Sterowanie from './Sterowanie.svelte';
  import { nieGasEkranu, powiedz, sygnal, ucisz } from './telefon';
  import {
    ciezar,
    CWICZENIA,
    czas,
    dawka,
    guma,
    liczbaSlowo,
    NAZWY_GUM,
    odmien,
    opisReszty,
    ZOSTALO,
  } from './teksty';
  import { czasSerii, OPORY, type Cwiczenie } from './treningi';
  import type { Sesja } from './zapis';
  import Zostalo from './Zostalo.svelte';

  type Props = {
    przebieg: Przebieg;
    /** Wcześniejsze sesje od najnowszej. */
    sesje: readonly Sesja[];
    dzwiek: boolean;
    onzmiana: (p: Przebieg) => void;
    ondzwiek: () => void;
    onzakoncz: () => void;
  };
  let { przebieg: p, sesje, dzwiek, onzmiana, ondzwiek, onzakoncz }: Props = $props();

  let teraz = $state(Date.now());
  /** Także przy stuknięciu: pauza tuż po połowie serii nie może zgubić sygnału do zmiany strony. */
  function odswiezZegar() {
    const przedtem = teraz;
    teraz = Date.now();
    if (dzwiek && polowaMiedzy(p, przedtem, teraz)) sygnal();
  }
  $effect(() => {
    const zegar = setInterval(() => {
      odswiezZegar();
      const nowy = uplynelo(p, teraz);
      if (nowy === p) return;
      if (dzwiek) {
        sygnal();
        const nowaSeria =
          p.faza !== 'przygotowanie' && (nowy.faza === 'przygotowanie' || nowy.faza === 'seria');
        if (nowaSeria) {
          const { nazwa } = element(nowy.trening.cwiczenia, nowy.cwiczenie);
          void powiedz(zapowiedzSerii(nazwa, nowy.seria));
        }
      }
      onzmiana(nowy);
    }, 200);
    return () => clearInterval(zegar);
  });

  $effect(nieGasEkranu);

  const cwiczenia = $derived(p.trening.cwiczenia);
  const cwiczenie = $derived(element(cwiczenia, p.cwiczenie));
  const naEkranieZostalo = $derived(p.faza === 'zostalo');
  const zostale = $derived(coZostalo(p));
  const przerwa = $derived(p.faza === 'przerwa');
  const pauza = $derived(p.pauza !== null);
  const naPowtorzenia = $derived(p.faza === 'seria' && cwiczenie.rodzaj === 'powtorzenia');
  const pierwszy = $derived(element(p.pierwsze, p.cwiczenie));
  const reszta = $derived(zostalo(p, teraz));
  const kg = $derived(element(p.ciezary, p.cwiczenie));
  const opor = $derived(element(p.gumy, p.cwiczenie));
  const okno = $derived(
    {
      przerwa: { calosc: p.trening.przerwa, podpis: 'przerwa', nazwa: 'przerwę' },
      przygotowanie: { calosc: PRZYGOTOWANIE / 1000, podpis: 'przygotuj się', nazwa: 'odliczanie' },
      seria: naPowtorzenia
        ? {
            calosc: czasSerii(cwiczenie),
            podpis: pierwszy ? `${cwiczenie.ile} albo więcej` : `z ${cwiczenie.ile} powtórzeń`,
            nazwa: 'serię',
          }
        : { calosc: p.ile, podpis: `z ${czas(p.ile * 1000)}`, nazwa: 'serię' },
      zostalo: { calosc: 1, podpis: '', nazwa: '' },
      koniec: { calosc: 1, podpis: '', nazwa: '' },
    }[p.faza],
  );
  let zmianaCiezaru = $state(false);
  let zmianaGumy = $state(false);
  // Zapamiętane przy otwarciu: seria na czas może się pod oknem skończyć i przejść do następnego.
  let otwarte = $state.raw<Cwiczenie | null>(null);
  const napisSerii = $derived(
    `${przerwa ? 'Następna: seria' : 'Seria'} ${p.seria + 1} z ${cwiczenie.serie}`,
  );
  // Pierwszy raz na stopniu zamiast dawnego wyniku; w przerwie nie mieści się obok „Następna: seria”.
  const dopisek = $derived.by(() => {
    if (pierwszy) {
      if (przerwa) return null;
      return `zostaw ${cwiczenie.rodzaj === 'czas' ? '5 s' : '2–3'} w zapasie`;
    }
    const ile = ostatnioWSerii(sesje, p.trening.id, cwiczenie, p.seria);
    return ile === null ? null : `ostatnio ${dawka({ ...cwiczenie, ile })}`;
  });
  const potem = $derived.by(() => {
    const nastepna = poSerii(p);
    if (!nastepna || 'zostalo' in nastepna) return nastepna;
    const { seria } = nastepna;
    const c = element(cwiczenia, nastepna.cwiczenie);
    const opis = seria > 0 ? `seria ${seria + 1} z ${c.serie}` : `${c.serie} × ${dawka(c)}`;
    return { ...c, opis };
  });
  const czesci = $derived(
    stanCwiczen(p).map(({ stan, czesc }, i) => {
      const { nazwa, serie } = element(cwiczenia, i);
      const niedokonczone = stan === 'czesciowe' || stan === 'pominiete';
      return {
        nazwa,
        wypelnienie: czesc,
        pominieta: stan === 'pominiete',
        zamknieta: stan === 'zrobione',
        ...(niedokonczone && { opis: opisReszty(element(p.wykonane, i).length, serie) }),
      };
    }),
  );

  /** Zmiana po stuknięciu; nowa faza albo ćwiczenie urywa zapowiedź poprzedniego. */
  function stuknieto(nowy: Przebieg) {
    if (nowy.fazaOd !== p.fazaOd) ucisz();
    onzmiana(nowy);
  }

  function przejdz(numer: number) {
    teraz = Date.now();
    stuknieto(przejdzDo(p, numer, teraz));
  }

  function pominReszte() {
    teraz = Date.now();
    if (podwojneStukniecie(p, teraz)) return;
    // Bez żadnej zrobionej serii nie ma czego zapisać, więc zostaje pytanie jak po X.
    if (zrobioneSerie(p) === 0) onzakoncz();
    else stuknieto(zakoncz(p, teraz));
  }

  function stuknietoZegar() {
    odswiezZegar();
    stuknieto(przelaczPauze(p, teraz));
  }

  function dalej() {
    teraz = Date.now();
    stuknieto(p.faza === 'seria' ? zakonczSerie(p, teraz) : pomin(p, teraz));
  }
</script>

<NaglowekTreningu
  gdzie={naEkranieZostalo
    ? `${odmien(zostale.length, ZOSTALO)} ${liczbaSlowo(zostale.length, CWICZENIA)}`
    : `Ćwiczenie ${p.cwiczenie + 1} z ${cwiczenia.length}`}
  nazwa={p.trening.nazwa}
  {czesci}
  numer={naEkranieZostalo ? null : p.cwiczenie}
  onprzejdz={przejdz}
  wyjscie="Zakończ trening"
  {dzwiek}
  {ondzwiek}
  onwyjdz={onzakoncz}
>
  <div class="minuty przygaszony" title="Czas treningu">
    {Math.floor(trwanie(p, teraz) / 60_000)}′
  </div>
</NaglowekTreningu>

<p class="tylko-czytnik" role="status">
  {#if naEkranieZostalo}
    Zostało do zrobienia
  {:else}
    {pauza ? 'Zatrzymane. ' : ''}{przerwa
      ? 'Przerwa. '
      : p.faza === 'przygotowanie'
        ? 'Przygotuj się. '
        : ''}{napisSerii}{dopisek === null ? '' : `, ${dopisek}`}
  {/if}
</p>

{#if naEkranieZostalo}
  <Zostalo
    cwiczenia={zostale.map((numer) => ({
      numer,
      cwiczenie: element(cwiczenia, numer),
      zrobione: element(p.wykonane, numer).length,
    }))}
    onwybierz={przejdz}
    onwszystkie={() => {
      teraz = Date.now();
      stuknieto(zrobWszystkie(p, teraz));
    }}
    onzakoncz={pominReszte}
  />
{:else}
  <Scena id={wyglad(cwiczenie)} nazwa={cwiczenie.nazwa}>
    {#if kg !== null}
      <button
        class="ciezar"
        aria-label="Ciężar: {ciezar(cwiczenie.hantle, [kg])}, zmień"
        onclick={() => (zmianaCiezaru = true)}
      >
        <span>{ciezar(cwiczenie.hantle, [kg])}</span>
      </button>
    {/if}
    {#if opor !== null}
      <button class="ciezar" aria-label="{guma([opor])}, zmień" onclick={() => (zmianaGumy = true)}>
        <span>{guma([opor])}</span>
      </button>
    {/if}
    {#if KOMENTARZE[wyglad(cwiczenie)]}
      <button
        class="wskazowka przygaszony"
        aria-label="Jak zrobić: {cwiczenie.nazwa}"
        aria-haspopup="dialog"
        aria-describedby="wskazowka"
        onclick={() => (otwarte = cwiczenie)}
      >
        <span id="wskazowka">{cwiczenie.wskazowka}</span>
        <Ikona nazwa="dalej" rozmiar={16} />
      </button>
    {:else}
      <p class="wskazowka przygaszony">{cwiczenie.wskazowka}</p>
    {/if}
  </Scena>

  <div class="seria" aria-hidden="true">
    <div class="numer">
      {napisSerii}
      {#if dopisek !== null}<span class="ostatnio przygaszony">· {dopisek}</span>{/if}
    </div>
    <div class="serie">
      <PasekPostepu
        zrobione={Array.from({ length: cwiczenie.serie }, (_, i) => i < p.seria)}
        numer={p.seria}
      />
    </div>
  </div>

  <div class="licznik">
    {#if naPowtorzenia}
      <button
        class="przycisk-kolo zmiana"
        aria-label="Odejmij powtórzenie"
        onclick={() => onzmiana(zmienPowtorzenia(p, -1))}
      >
        <Ikona nazwa="minus" rozmiar={24} />
      </button>
    {/if}
    <Odliczanie
      {reszta}
      calosc={okno.calosc * 1000}
      podpis={okno.podpis}
      {pauza}
      nazwa={okno.nazwa}
      powtorzenia={naPowtorzenia ? p.ile : undefined}
      onclick={stuknietoZegar}
    />
    {#if naPowtorzenia}
      <button
        class="przycisk-kolo zmiana"
        aria-label="Dodaj powtórzenie"
        onclick={() => onzmiana(zmienPowtorzenia(p, 1))}
      >
        <Ikona nazwa="plus" rozmiar={24} />
      </button>
    {/if}
  </div>

  <Sterowanie
    ikona={naPowtorzenia ? 'zrobione' : 'nastepny'}
    napis={naPowtorzenia ? 'Zrobione' : `${p.faza === 'seria' ? 'Zakończ' : 'Pomiń'} ${okno.nazwa}`}
    onclick={dalej}
  />

  {#if potem && 'zostalo' in potem}
    <Nastepne
      podpis="Po tej serii"
      nazwa="Zostało do zrobienia: {liczbaSlowo(potem.zostalo, CWICZENIA)}"
    />
  {:else if potem}
    <Nastepne
      id={wyglad(potem)}
      podpis={przerwa
        ? 'Po tej serii'
        : p.trening.przerwa === 0
          ? 'Następne, bez przerwy'
          : `Następne: przerwa ${czas(p.trening.przerwa * 1000)}, potem`}
      nazwa={potem.nazwa}
      opis={potem.opis}
    />
  {:else}
    <Nastepne podpis="Ostatnia seria" nazwa="Potem podsumowanie" />
  {/if}
{/if}

{#if otwarte}
  <OknoCwiczenia cwiczenie={otwarte} onwroc={() => (otwarte = null)} />
{/if}

{#if zmianaCiezaru && kg !== null}
  <Pytanie
    tytul={cwiczenie.hantle === 2 ? 'Ciężar jednego hantla' : 'Ciężar hantla'}
    opis={cwiczenie.nazwa}
    onwroc={() => (zmianaCiezaru = false)}
  >
    {#each ciezaryDla(cwiczenie.hantle) as k (k)}
      <button
        class={['przycisk', { 'przycisk-glowny': k === kg }]}
        aria-pressed={k === kg}
        onclick={() => {
          onzmiana(zmienCiezar(p, k));
          zmianaCiezaru = false;
        }}
      >
        {k} kg
      </button>
    {/each}
  </Pytanie>
{/if}

{#if zmianaGumy && opor !== null}
  <Pytanie tytul="Opór gumy" opis={cwiczenie.nazwa} onwroc={() => (zmianaGumy = false)}>
    {#each OPORY as o (o)}
      <button
        class={['przycisk', { 'przycisk-glowny': o === opor }]}
        aria-pressed={o === opor}
        onclick={() => {
          onzmiana(zmienGume(p, o));
          zmianaGumy = false;
        }}
      >
        {NAZWY_GUM[o]}
      </button>
    {/each}
  </Pytanie>
{/if}

<style>
  .minuty {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: var(--rog-kolo);
    background: var(--kolor-karta);
    font-size: 13px;
    font-weight: 600;
  }

  button.wskazowka {
    min-height: 44px;
    margin-block: calc(-1 * var(--odstep-m));
    padding: 0;
    display: flex;
    align-items: center;
    gap: var(--odstep-xs);
    background: none;
    text-align: left;
  }

  button.wskazowka:active {
    opacity: 0.75;
  }

  /* Pole dotyku ma 44 px, ale nie rozpycha ekranu: wystaje poza widoczny znaczek. */
  .ciezar {
    min-height: 44px;
    margin-block: calc(-1 * var(--odstep-m));
    padding: 0;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    background: none;
    font-size: 14px;
    font-weight: 600;
  }

  .ciezar span {
    padding: var(--odstep-xs) var(--odstep-m);
    border-radius: var(--rog-kolo);
    background: var(--kolor-pole);
  }

  .ciezar:active {
    opacity: 0.75;
  }

  .seria {
    text-align: center;
  }

  .serie {
    width: 200px;
    margin-inline: auto;
  }

  .numer {
    margin-bottom: var(--odstep-s);
    font-size: 18px;
    font-weight: 600;
    white-space: nowrap;
  }

  .ostatnio {
    font-size: 14px;
    font-weight: 400;
  }

  .licznik {
    flex: 1;
    min-height: 120px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--odstep-xl);
  }

  .zmiana {
    width: 56px;
    height: 56px;
  }
</style>
