<script lang="ts" module>
  import type { Wybrane } from './biblioteka';

  // Poza ekranem, żeby filtry przetrwały przejście do Szczegółów i z powrotem.
  let wybrane = $state.raw<Wybrane>({});
</script>

<script lang="ts">
  import {
    cwiczeniaZTreningow,
    FILTRY_CWICZEN,
    przefiltruj,
    type CwiczenieZTreningami,
  } from './biblioteka';
  import Filtry from './Filtry.svelte';
  import Ikona from './Ikona.svelte';
  import Ludzik from './Ludzik.svelte';
  import Pytanie from './Pytanie.svelte';
  import { CWICZENIA, liczbaSlowo, sprzetCwiczenia } from './teksty';
  import type { Trening } from './treningi';
  import WierszCwiczenia from './WierszCwiczenia.svelte';

  let { treningi }: { treningi: readonly Trening[] } = $props();

  const pasujace = $derived(przefiltruj(cwiczeniaZTreningow(treningi), FILTRY_CWICZEN, wybrane));
  let otwarte = $state.raw<CwiczenieZTreningami | null>(null);
</script>

<Filtry
  filtry={FILTRY_CWICZEN}
  {wybrane}
  wynik={liczbaSlowo(pasujace.length, CWICZENIA)}
  onzmiana={(w) => (wybrane = w)}
/>

{#if pasujace.length > 0}
  <ul class="karta lista">
    {#each pasujace as c (c.id)}
      <li>
        <button aria-haspopup="dialog" onclick={() => (otwarte = c)}>
          <WierszCwiczenia id={c.id} nazwa={c.nazwa} podpis={sprzetCwiczenia(c)} />
          <span class="dalej przygaszony"><Ikona nazwa="dalej" rozmiar={16} /></span>
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p class="pusto przygaszony">Brak ćwiczeń dla tych filtrów.</p>
{/if}

{#if otwarte}
  <Pytanie tytul={otwarte.nazwa} opis={otwarte.wskazowka} onwroc={() => (otwarte = null)}>
    <div class="kafelek scena">
      <Ludzik id={otwarte.id} ruch opis="Animacja: {otwarte.nazwa}" />
    </div>
    <h3 class="nadtytul">{otwarte.treningi.length === 1 ? 'W treningu' : 'W treningach'}</h3>
    {#each otwarte.treningi as t (t.id)}
      <a class="przycisk" href="#szczegoly/{t.id}">{t.nazwa}</a>
    {/each}
    <button class="przycisk przycisk-glowny" onclick={() => (otwarte = null)}>Zamknij</button>
  </Pytanie>
{/if}

<style>
  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }

  /* Cały wiersz reaguje na dotyk, więc odstęp ma przycisk, a nie wiersz. */
  .lista li {
    padding: 0;
  }

  li button {
    width: 100%;
    padding: var(--odstep-m) 0;
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
    background: none;
    text-align: left;
  }

  li button:active {
    opacity: 0.75;
  }

  .dalej {
    display: flex;
  }

  .scena {
    height: 200px;
  }

  .nadtytul {
    margin: var(--odstep-s) 0 0;
  }

  .pusto {
    text-align: center;
    font-size: 14px;
  }
</style>
