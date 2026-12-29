<script lang="ts">
  import { tick } from 'svelte';
  import { cwiczeniaZTreningow, FILTRY_CWICZEN, przefiltruj, type Wybrane } from './biblioteka';
  import Filtry from './Filtry.svelte';
  import FormularzCwiczenia from './FormularzCwiczenia.svelte';
  import Ikona from './Ikona.svelte';
  import { noweCwiczenie, noweId } from './kreator';
  import { CWICZENIA, liczbaSlowo, sprzetCwiczenia } from './teksty';
  import type { Cwiczenie, Trening, WlasneCwiczenie } from './treningi';
  import WierszCwiczenia from './WierszCwiczenia.svelte';

  type Props = {
    trening: Trening;
    wlasne: readonly WlasneCwiczenie[];
    blad: string | null;
    /** Zwraca false, gdy zapis się nie udał. */
    oncwiczenie: (c: WlasneCwiczenie) => boolean;
    ondodaj: (cwiczenia: Cwiczenie[]) => void;
    onwroc: () => void;
  };
  let { trening, wlasne, blad, oncwiczenie, ondodaj, onwroc }: Props = $props();

  let wybrane = $state.raw<Wybrane>({});
  /** Id w kolejności zaznaczania: w tej samej trafią do treningu. */
  let zaznaczone = $state.raw<string[]>([]);
  let nowe = $state.raw<WlasneCwiczenie | null>(null);
  let lista = $state.raw<HTMLUListElement>();

  const dostepne = $derived(
    cwiczeniaZTreningow([], wlasne).filter((c) => !trening.cwiczenia.some((t) => t.id === c.id)),
  );
  const pasujace = $derived(przefiltruj(dostepne, FILTRY_CWICZEN, wybrane));

  function przelacz(id: string) {
    zaznaczone = zaznaczone.includes(id) ? zaznaczone.filter((z) => z !== id) : [...zaznaczone, id];
  }

  async function zapisane(c: WlasneCwiczenie) {
    if (!oncwiczenie(c)) return;
    nowe = null;
    // Bez filtrów i z przewinięciem, żeby nowe ćwiczenie było od razu widać: trafia na koniec
    // listy, pod przyklejone przyciski.
    wybrane = {};
    zaznaczone = [...zaznaczone, c.id];
    await tick();
    lista?.lastElementChild?.scrollIntoView({ block: 'center' });
  }
</script>

<button class="przycisk-kolo" aria-label="Wróć do treningu" onclick={onwroc}>
  <Ikona nazwa="wroc" />
</button>

<h1 class="naglowek">Dodaj ćwiczenia</h1>

<Filtry
  filtry={FILTRY_CWICZEN}
  {wybrane}
  wynik={liczbaSlowo(pasujace.length, CWICZENIA)}
  onzmiana={(w) => (wybrane = w)}
/>

{#if pasujace.length > 0}
  <ul class="karta lista" bind:this={lista}>
    {#each pasujace as c (c.id)}
      {const zaznaczony = $derived(zaznaczone.includes(c.id))}
      <li>
        <button aria-pressed={zaznaczony} onclick={() => przelacz(c.id)}>
          <WierszCwiczenia id={c.id} nazwa={c.nazwa} podpis={sprzetCwiczenia(c)} />
          <span class={['znacznik', { zaznaczony }]}>
            {#if zaznaczony}<Ikona nazwa="zrobione" rozmiar={16} />{/if}
          </span>
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p class="pusto przygaszony">Brak ćwiczeń dla tych filtrów.</p>
{/if}

<div class="dol-przyklejony">
  <button class="przycisk" onclick={() => (nowe = noweCwiczenie(noweId('wlasne')))}>
    <Ikona nazwa="plus" />Własne ćwiczenie
  </button>
  <button
    class="przycisk przycisk-glowny przycisk-duzy"
    disabled={zaznaczone.length === 0}
    onclick={() => ondodaj(zaznaczone.flatMap((id) => dostepne.find((c) => c.id === id) ?? []))}
  >
    {zaznaczone.length === 0
      ? 'Zaznacz ćwiczenia'
      : `Dodaj ${liczbaSlowo(zaznaczone.length, CWICZENIA)}`}
  </button>
</div>

{#if nowe}
  <FormularzCwiczenia cwiczenie={nowe} {blad} onzapisz={zapisane} onwroc={() => (nowe = null)} />
{/if}

<style>
  .naglowek {
    padding: 0 var(--odstep-xs);
  }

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

  .znacznik {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border: 2px solid var(--kolor-ramka);
    border-radius: var(--rog-kolo);
  }

  .zaznaczony {
    border-color: var(--kolor-akcent);
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }

  .pusto {
    text-align: center;
    font-size: 14px;
  }
</style>
