<script lang="ts">
  import Ikona from './Ikona.svelte';
  import KartaStopnia from './KartaStopnia.svelte';
  import Objasnienia from './Objasnienia.svelte';
  import type { Zrodla } from './przejscie';
  import { wyglad, type PytanieOStopien } from './sciezki';
  import {
    CWICZENIA,
    dawka,
    liczbaSlowo,
    MINUTY,
    odmien,
    opisStopnia,
    SERIE,
    sprzetCwiczenia,
    sprzetStopnia,
  } from './teksty';
  import { liczbaSerii, szacowaneMinuty, type Cwiczenie, type Trening } from './treningi';
  import WierszCwiczenia, { zrodlaWiersza } from './WierszCwiczenia.svelte';

  type Props = {
    trening: Trening;
    powrot: string;
    /** Cele spadły po długiej przerwie. */
    poPrzerwie: boolean;
    /** Tego treningu jeszcze nie było. */
    pierwszyTrening: boolean;
    /** Któreś ćwiczenie jest pierwszy raz na swoim stopniu. */
    nowyStopien: boolean;
    /** Ćwiczenie, w którym czas na trudniejszy albo łatwiejszy stopień. */
    pytanie: PytanieOStopien | null;
    onodpowiedz: (pytanie: PytanieOStopien, tak: boolean) => void;
    onstart: () => void;
    onzmien: () => void;
  };
  let {
    trening,
    powrot,
    poPrzerwie,
    pierwszyTrening,
    nowyStopien,
    pytanie,
    onodpowiedz,
    onstart,
    onzmien,
  }: Props = $props();

  let otwarte = $state.raw<{ cwiczenie: Cwiczenie; zrodla: Zrodla } | null>(null);
  const serie = $derived(liczbaSerii(trening));
  const minuty = $derived(szacowaneMinuty(trening));
  const podpis = (c: Cwiczenie) =>
    c.stopien
      ? [opisStopnia(c), sprzetStopnia(c)].filter(Boolean).join(' · ')
      : `${liczbaSlowo(c.serie, SERIE)} · ${sprzetCwiczenia(c)}`;
  const kafelki = $derived([
    { liczba: minuty, podpis: odmien(minuty, MINUTY) },
    { liczba: trening.cwiczenia.length, podpis: odmien(trening.cwiczenia.length, CWICZENIA) },
    { liczba: serie, podpis: odmien(serie, SERIE) },
  ]);
</script>

<div class="gora">
  <a class="przycisk-kolo" href={powrot} aria-label="Wróć"><Ikona nazwa="wroc" /></a>
  <button class="przycisk zmien" onclick={onzmien}>Zmień</button>
</div>

<header>
  <div class="nadtytul">{trening.partia} · {trening.sprzet} · {trening.poziom}</div>
  <h1 class="naglowek">{trening.nazwa}</h1>
</header>

<div class="kafelki">
  {#each kafelki as k (k.podpis)}
    <div class="kafelek">
      <div class="liczba">{k.liczba}</div>
      <div class="podpis przygaszony">{k.podpis}</div>
    </div>
  {/each}
</div>

{#if pytanie}
  {#key pytanie.obecne.id}
    <KartaStopnia {pytanie} onodpowiedz={(tak) => onodpowiedz(pytanie, tak)} />
  {/key}
{/if}

{#if poPrzerwie}
  <p class="przerwa przygaszony">Po 3 tygodniach przerwy cele są niższe. Stopnie zostają.</p>
{/if}

{#if nowyStopien}
  <p class="przerwa przygaszony">
    {pierwszyTrening ? 'Pierwszy raz' : 'Nowy stopień'}: zrób, ile wyjdzie, z zapasem 2–3 powtórzeń
    albo 5 sekund. Cel dopasuje się sam.
  </p>
{/if}

<ul class="karta lista">
  {#each trening.cwiczenia as c (c.id)}
    <li>
      <button
        class="wiersz-cwiczenia"
        aria-haspopup="dialog"
        onclick={(e) => (otwarte = { cwiczenie: c, zrodla: zrodlaWiersza(e.currentTarget) })}
      >
        <WierszCwiczenia id={wyglad(c)} nazwa={c.nazwa} podpis={podpis(c)} />
        <span class="dawka">{c.serie}×{dawka(c)}</span>
        <span class="dalej przygaszony"><Ikona nazwa="dalej" rozmiar={16} /></span>
      </button>
    </li>
  {/each}
  <li class="podpis przygaszony">przerwy {trening.przerwa} s włączają się same</li>
</ul>

<div class="dol-przyklejony">
  <button class="przycisk przycisk-glowny przycisk-duzy" onclick={onstart}>
    <Ikona nazwa="graj" />Start treningu
  </button>
</div>

{#if otwarte}
  <Objasnienia {...otwarte} onwroc={() => (otwarte = null)} />
{/if}

<style>
  .gora {
    display: flex;
    justify-content: space-between;
  }

  .zmien {
    min-height: 44px;
    background: var(--kolor-karta);
    font-size: 14px;
  }

  header {
    padding: 0 var(--odstep-xs);
  }

  .nadtytul::first-letter {
    text-transform: uppercase;
  }

  .naglowek {
    margin-top: var(--odstep-xs);
  }

  .kafelki {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--odstep-s);
  }

  .kafelki .liczba {
    font-size: 36px;
  }

  .podpis {
    margin-top: var(--odstep-xs);
    font-size: 12px;
  }

  .przerwa {
    padding: 0 var(--odstep-xs);
    font-size: 14px;
    line-height: 1.4;
  }

  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }
</style>
