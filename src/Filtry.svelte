<script lang="ts">
  import type { Wybrane } from './biblioteka';
  import Opcje from './Opcje.svelte';

  type Props = {
    filtry: readonly { nazwa: string; opcje: readonly { nazwa: string }[] }[];
    wybrane: Wybrane;
    /** Ile elementów zostało po filtrach, np. „2 treningi”. */
    wynik: string;
    onzmiana: (wybrane: Wybrane) => void;
  };
  let { filtry, wybrane, wynik, onzmiana }: Props = $props();

  function przelacz(rzad: string, opcja: string) {
    const { [rzad]: poprzednia, ...reszta } = wybrane;
    onzmiana(poprzednia === opcja ? reszta : { ...reszta, [rzad]: opcja });
  }
</script>

<div class="filtry">
  {#each filtry as f (f.nazwa)}
    <Opcje
      nazwa={f.nazwa}
      opcje={f.opcje.map((o) => o.nazwa)}
      wybrana={wybrane[f.nazwa]}
      onwybor={(opcja) => przelacz(f.nazwa, opcja)}
    />
  {/each}
  <div class="podsumowanie przygaszony">
    <span role="status">{wynik}</span>
    {#if Object.keys(wybrane).length > 0}
      <button class="wyczysc" onclick={() => onzmiana({})}>Wyczyść filtry</button>
    {/if}
  </div>
</div>

<style>
  .filtry {
    padding-left: var(--odstep-xs);
  }

  .podsumowanie {
    min-height: 44px;
    padding-right: var(--odstep-xs);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
  }

  .wyczysc {
    min-height: 44px;
    padding: 0;
    background: none;
    font-size: 13px;
    color: var(--kolor-akcent);
    font-weight: 600;
  }

  .wyczysc:active {
    opacity: 0.75;
  }
</style>
