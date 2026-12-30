<script lang="ts" module>
  import type { Wybrane } from './biblioteka';

  // Poza ekranem, żeby filtry przetrwały przejście do Szczegółów i z powrotem.
  let wybrane = $state.raw<Wybrane>({});
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import { cwiczeniaZTreningow, FILTRY_CWICZEN, przefiltruj } from './biblioteka';
  import Filtry from './Filtry.svelte';
  import Ikona from './Ikona.svelte';
  import Objasnienia from './Objasnienia.svelte';
  import type { Zrodla } from './przejscie';
  import Pytanie from './Pytanie.svelte';
  import { CWICZENIA, liczbaSlowo, sprzetCwiczenia } from './teksty';
  import type { Trening, WlasneCwiczenie } from './treningi';
  import WierszCwiczenia, { zrodlaWiersza } from './WierszCwiczenia.svelte';

  type Props = {
    treningi: readonly Trening[];
    wlasne?: readonly WlasneCwiczenie[];
    blad?: string | null;
    onzmien?: (c: WlasneCwiczenie) => void;
    /** Zwraca false, gdy zapis się nie udał. */
    onusun?: (id: string) => boolean;
  };
  let { treningi, wlasne = [], blad = null, onzmien, onusun }: Props = $props();

  const wszystkie = $derived(cwiczeniaZTreningow(treningi, wlasne));
  const pasujace = $derived(przefiltruj(wszystkie, FILTRY_CWICZEN, wybrane));
  let wybor = $state.raw<{ id: string; zrodla: Zrodla } | null>(null);
  let usuwanie = $state(false);
  const otwarte = $derived(wszystkie.find((c) => c.id === wybor?.id));
  const wlasneOtwarte = $derived(wlasne.find((c) => c.id === wybor?.id));

  let lista = $state.raw<HTMLUListElement>();

  /** Nowe ćwiczenie trafia na koniec długiej listy; bez tego nie widać, że się dodało. */
  export async function pokazOstatnie() {
    wybrane = {};
    await tick();
    lista?.lastElementChild?.scrollIntoView({ block: 'center' });
  }

  function zamknij() {
    wybor = null;
    usuwanie = false;
  }

  /** Trening zastępuje w historii objaśnienia, więc „wstecz” wraca z niego prosto do Biblioteki. */
  function doTreningu(e: MouseEvent, adres: string) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    location.replace(adres);
  }
</script>

<Filtry
  filtry={FILTRY_CWICZEN}
  {wybrane}
  wynik={liczbaSlowo(pasujace.length, CWICZENIA)}
  onzmiana={(w) => (wybrane = w)}
/>

{#if pasujace.length > 0}
  <ul class="karta lista" bind:this={lista}>
    {#each pasujace as c (c.id)}
      <li>
        <button
          class="wiersz-cwiczenia"
          aria-haspopup="dialog"
          onclick={(e) => (wybor = { id: c.id, zrodla: zrodlaWiersza(e.currentTarget) })}
        >
          <WierszCwiczenia id={c.id} nazwa={c.nazwa} podpis={sprzetCwiczenia(c)} />
          <span class="dalej przygaszony"><Ikona nazwa="dalej" rozmiar={16} /></span>
        </button>
      </li>
    {/each}
  </ul>
{:else}
  <p class="pusto przygaszony">Brak ćwiczeń dla tych filtrów.</p>
{/if}

{#if otwarte && usuwanie}
  <Pytanie
    tytul="Usunąć „{otwarte.nazwa}”?"
    opis="Ćwiczenia nie da się odzyskać. Zrobione serie zostają w Historii."
    onwroc={zamknij}
  >
    {#if blad}<p class="blad" role="alert">{blad}</p>{/if}
    <button class="przycisk przycisk-glowny" onclick={zamknij}>Zostaw</button>
    <button
      class="przycisk"
      onclick={() => {
        if (onusun?.(otwarte.id)) zamknij();
      }}
    >
      Usuń ćwiczenie
    </button>
  </Pytanie>
{:else if otwarte && wybor}
  <Objasnienia cwiczenie={otwarte} zrodla={wybor.zrodla} onwroc={zamknij}>
    {#if otwarte.treningi.length > 0}
      <h3 class="nadtytul">{otwarte.treningi.length === 1 ? 'W treningu' : 'W treningach'}</h3>
    {/if}
    {#each otwarte.treningi as t (t.id)}
      {const adres = $derived(`#szczegoly/${t.id}`)}
      <a class="przycisk" href={adres} onclick={(e) => doTreningu(e, adres)}>{t.nazwa}</a>
    {/each}
    {#if wlasneOtwarte}
      <h3 class="nadtytul">Własne ćwiczenie</h3>
      <button
        class="przycisk"
        onclick={() => {
          onzmien?.(wlasneOtwarte);
          zamknij();
        }}
      >
        Zmień
      </button>
      {#if otwarte.treningi.length === 0}
        <button class="przycisk" onclick={() => (usuwanie = true)}>Usuń</button>
      {:else}
        <p class="podpowiedz przygaszony">Da się usunąć, gdy nie ma go w żadnym treningu.</p>
      {/if}
    {/if}
  </Objasnienia>
{/if}

<style>
  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }

  .nadtytul {
    margin: var(--odstep-s) 0 0;
  }

  .podpowiedz {
    font-size: 13px;
  }

  .pusto {
    text-align: center;
    font-size: 14px;
  }
</style>
