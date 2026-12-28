<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { CWICZENIA, dawka, liczbaSlowo, odmien, SERIE, sprzetCwiczenia } from './teksty';
  import { liczbaSerii, szacowaneMinuty, type Trening } from './treningi';
  import WierszCwiczenia from './WierszCwiczenia.svelte';

  type Props = { trening: Trening; powrot: string; onstart: () => void };
  let { trening, powrot, onstart }: Props = $props();

  const serie = $derived(liczbaSerii(trening));
  const kafelki = $derived([
    { liczba: szacowaneMinuty(trening), podpis: 'minut' },
    { liczba: trening.cwiczenia.length, podpis: odmien(trening.cwiczenia.length, CWICZENIA) },
    { liczba: serie, podpis: odmien(serie, SERIE) },
  ]);
</script>

<a class="przycisk-kolo" href={powrot} aria-label="Wróć"><Ikona nazwa="wroc" /></a>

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

<ul class="karta lista">
  {#each trening.cwiczenia as c (c.id)}
    <li>
      <WierszCwiczenia
        id={c.id}
        nazwa={c.nazwa}
        podpis="{liczbaSlowo(c.serie, SERIE)} · {sprzetCwiczenia(c)}"
      />
      <div class="dawka">{c.serie}×{dawka(c)}</div>
    </li>
  {/each}
  <li class="podpis przygaszony">przerwy {trening.przerwa} s włączają się same</li>
</ul>

<div class="dol">
  <button class="przycisk przycisk-glowny przycisk-duzy" onclick={onstart}>
    <Ikona nazwa="graj" />Start treningu
  </button>
</div>

<style>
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

  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
  }

  .dawka {
    white-space: nowrap;
    font-size: 15px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .dol {
    position: sticky;
    bottom: 0;
    margin: auto calc(-1 * var(--odstep-ekranu)) calc(-1 * var(--dol-ekranu));
    padding: var(--odstep-xxl) var(--odstep-ekranu) var(--dol-ekranu);
    background: linear-gradient(to bottom, var(--kolor-tlo-przezroczyste), var(--kolor-tlo) 45%);
  }

  .dol .przycisk {
    width: 100%;
  }
</style>
