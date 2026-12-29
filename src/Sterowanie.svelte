<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import Ikona from './Ikona.svelte';

  type Props = {
    ikona: ComponentProps<typeof Ikona>['nazwa'];
    /** Nazwa środkowego przycisku dla czytnika ekranu, gdy nie ma napisu. */
    etykieta?: string;
    napis?: string;
    onclick: () => void;
    /** Przyciski z samym napisem pod środkowym. */
    dalej?: readonly { napis: string; onclick: () => void }[];
  };
  let { ikona, etykieta, napis, onclick, dalej = [] }: Props = $props();
</script>

<div class="sterowanie">
  <button class="srodkowy" aria-label={etykieta} {onclick}>
    <span class="tarcza"><Ikona nazwa={ikona} rozmiar={32} /></span>
    {#if napis}<span class="napis">{napis}</span>{/if}
  </button>
  {#if dalej.length > 0}
    <div class="dalej">
      {#each dalej as d (d.napis)}
        <button class="srodkowy napis" onclick={d.onclick}>{d.napis}</button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .sterowanie {
    display: flex;
    flex-direction: column;
    align-items: center;
    /* Pole dotyku napisu wchodzi w odstęp przed kafelkiem. */
    margin-bottom: calc(-1 * var(--odstep-m));
  }

  .dalej {
    display: flex;
    justify-content: center;
    gap: var(--odstep-xl);
  }

  .srodkowy {
    min-width: 132px;
    padding: 0;
    background: none;
    border-radius: var(--rog-karta);
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 13px;
    font-weight: 600;
  }

  .napis {
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .srodkowy.napis:active {
    opacity: 0.75;
  }

  .tarcza {
    width: clamp(64px, 16dvh - 38px, 76px);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: var(--rog-kolo);
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }

  .srodkowy:active .tarcza {
    opacity: 0.75;
  }
</style>
