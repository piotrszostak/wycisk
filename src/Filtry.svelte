<script lang="ts">
  import type { Wybrane } from './biblioteka';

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

<div>
  {#each filtry as f (f.nazwa)}
    <div class="rzad" role="group" aria-label={f.nazwa}>
      <div class="nazwa przygaszony" aria-hidden="true">{f.nazwa}</div>
      <div class="opcje">
        {#each f.opcje as o (o.nazwa)}
          {const wybrana = $derived(wybrane[f.nazwa] === o.nazwa)}
          <button
            class={{ wybrana }}
            aria-pressed={wybrana}
            onclick={() => przelacz(f.nazwa, o.nazwa)}
          >
            <span>{o.nazwa}</span>
          </button>
        {/each}
      </div>
    </div>
  {/each}
  <div class="podsumowanie przygaszony">
    <span role="status">{wynik}</span>
    {#if Object.keys(wybrane).length > 0}
      <button class="wyczysc" onclick={() => onzmiana({})}>Wyczyść filtry</button>
    {/if}
  </div>
</div>

<style>
  .rzad {
    padding-left: var(--odstep-xs);
    display: flex;
    gap: var(--odstep-xs);
  }

  .nazwa {
    width: 50px;
    height: 44px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    font-size: 12px;
  }

  .opcje {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--odstep-xs);
  }

  /* Pole dotyku ma 44 px, a widoczny znaczek jest niższy, jak przy ciężarze w Trybie treningu. */
  button {
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    display: flex;
    align-items: center;
    background: none;
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
  }

  button span {
    padding: var(--odstep-s) var(--odstep-m);
    border: 1px solid var(--kolor-ramka);
    border-radius: var(--rog-kolo);
    background: var(--kolor-karta);
  }

  .wybrana span {
    border-color: var(--kolor-akcent);
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
    font-weight: 700;
  }

  button:active {
    opacity: 0.75;
  }

  .podsumowanie {
    min-height: 44px;
    padding: 0 var(--odstep-xs);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
  }

  .wyczysc {
    color: var(--kolor-akcent);
    font-weight: 600;
  }
</style>
