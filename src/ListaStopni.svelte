<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { goraZakresu, kolejnosc, miejsce, type Sciezka } from './sciezki';
  import { element } from './lista';
  import { dawka } from './teksty';
  import type { Cwiczenie } from './treningi';

  type Props = {
    sciezka: Sciezka;
    stopien: number;
    cwiczenie: Pick<Cwiczenie, 'rodzaj' | 'serie' | 'ile'>;
  };
  let { sciezka, stopien, cwiczenie: c }: Props = $props();
  const obecny = $derived(miejsce(sciezka, stopien));
</script>

<h3 class="nadtytul">Twoja ścieżka</h3>
<ol>
  {#each kolejnosc(sciezka) as n, i (n)}
    {const s = $derived(element(sciezka.stopnie, n - 1))}
    {const numer = $derived(i + 1)}
    <li
      class={{ przygaszony: n !== stopien, obecny: n === stopien }}
      aria-current={n === stopien ? 'step' : undefined}
    >
      <span class="znak" aria-hidden="true">
        {#if numer < obecny}
          <Ikona nazwa="zrobione" rozmiar={16} />
        {:else}
          <span class={['kropka', { pelna: n === stopien }]}></span>
        {/if}
      </span>
      <span>
        {s.skrot}{#if n === stopien}&nbsp;· cel {dawka(c)}{/if}
        {#if numer < obecny}<span class="tylko-czytnik">, zrobione</span>{/if}
      </span>
    </li>
  {/each}
</ol>
<p class="przygaszony">
  {#if obecny < sciezka.stopnie.length}
    Dalej: dwa razy z rzędu {c.serie}×{dawka({ ...c, ile: goraZakresu(sciezka, stopien) })}
  {:else}
    To ostatni stopień.
  {/if}
</p>

<style>
  .nadtytul {
    margin: var(--odstep-s) 0 0;
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
    font-size: 15px;
    line-height: 1.4;
  }

  .obecny {
    font-weight: 600;
  }

  .znak {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
  }

  .kropka {
    width: 10px;
    height: 10px;
    border: 2px solid var(--kolor-przygaszony);
    border-radius: var(--rog-kolo);
  }

  .pelna {
    border-color: var(--kolor-akcent);
    background: var(--kolor-akcent);
  }

  p {
    font-size: 14px;
    line-height: 1.4;
  }
</style>
