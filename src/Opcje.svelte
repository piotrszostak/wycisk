<script lang="ts">
  type Props = {
    nazwa: string;
    /** Pełniejsza nazwa dla czytnika, gdy takich rzędów jest na ekranie kilka. */
    etykieta?: string;
    opcje: readonly string[];
    wybrana: string | undefined;
    onwybor: (opcja: string) => void;
  };
  let { nazwa, etykieta = nazwa, opcje, wybrana, onwybor }: Props = $props();
</script>

<div class="rzad" role="group" aria-label={etykieta}>
  <div class="nazwa przygaszony" aria-hidden="true">{nazwa}</div>
  <div class="opcje">
    {#each opcje as o (o)}
      <button
        class={{ wybrana: o === wybrana }}
        aria-pressed={o === wybrana}
        onclick={() => onwybor(o)}
      >
        <span>{o}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .rzad {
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
</style>
