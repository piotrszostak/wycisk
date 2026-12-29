<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import Ikona from './Ikona.svelte';

  type Nazwa = ComponentProps<typeof Ikona>['nazwa'];
  type Boczny = { ikona: Nazwa; napis: string; onclick: () => void };
  type Props = {
    ikona: Nazwa;
    /** Nazwa środkowego przycisku dla czytnika ekranu, gdy nie ma napisu. */
    etykieta?: string;
    napis?: string;
    onclick: () => void;
    /** Mniejsze przyciski obok środkowego, jak w odtwarzaczu muzyki. */
    lewy?: Boczny;
    prawy?: Boczny;
  };
  let { ikona, etykieta, napis, onclick, lewy, prawy }: Props = $props();
</script>

{#snippet boczny(b: Boczny, strona: string)}
  <button class={strona} onclick={b.onclick}>
    <span class="miejsce"><Ikona nazwa={b.ikona} rozmiar={28} /></span>
    <span class="napis">{b.napis}</span>
  </button>
{/snippet}

<div class="sterowanie">
  {#if lewy}{@render boczny(lewy, 'lewy')}{/if}
  <button class="srodkowy" aria-label={etykieta} {onclick}>
    <span class="miejsce tarcza"><Ikona nazwa={ikona} rozmiar={32} /></span>
    <!-- Puste miejsce trzyma środkowy przycisk na tej samej wysokości w serii i w przerwie. -->
    <span class="napis">{napis}</span>
  </button>
  {#if prawy}{@render boczny(prawy, 'prawy')}{/if}
</div>

<style>
  .sterowanie {
    --tarcza: clamp(64px, 16dvh - 38px, 76px);
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    gap: var(--odstep-xs);
    /* Pole dotyku napisu wchodzi w odstęp przed kafelkiem. */
    margin-bottom: calc(-1 * var(--odstep-m));
  }

  button {
    padding: 0;
    background: none;
    border-radius: var(--rog-karta);
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 13px;
    font-weight: 600;
  }

  .lewy {
    grid-column: 1;
  }

  .srodkowy {
    grid-column: 2;
  }

  .prawy {
    grid-column: 3;
  }

  .miejsce {
    height: var(--tarcza);
    display: grid;
    place-items: center;
  }

  .tarcza {
    width: var(--tarcza);
    border-radius: var(--rog-kolo);
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }

  .napis {
    min-height: 44px;
    display: flex;
    align-items: center;
    white-space: nowrap;
  }

  /* Bliżej swojej ikony, która jest mniejsza od środkowej tarczy. */
  .lewy .napis,
  .prawy .napis {
    align-items: flex-start;
  }

  .lewy:active,
  .prawy:active,
  .srodkowy:active .tarcza {
    opacity: 0.75;
  }
</style>
