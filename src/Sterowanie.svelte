<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import Ikona from './Ikona.svelte';

  type Nazwa = ComponentProps<typeof Ikona>['nazwa'];
  type Przycisk = { ikona: Nazwa; napis: string; onclick: () => void };
  /** `lewy` to mniejszy przycisk obok środkowego, jak w odtwarzaczu muzyki. */
  type Props = Przycisk & { lewy?: Przycisk };
  let { ikona, napis, onclick, lewy }: Props = $props();
</script>

<div class="sterowanie">
  {#if lewy}
    <button class="lewy" onclick={lewy.onclick}>
      <span class="miejsce"><Ikona nazwa={lewy.ikona} rozmiar={28} /></span>
      <span class="napis">{lewy.napis}</span>
    </button>
  {/if}
  <button class="srodkowy" {onclick}>
    <span class="miejsce tarcza"><Ikona nazwa={ikona} rozmiar={32} /></span>
    <span class="napis">{napis}</span>
  </button>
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

  .lewy:active,
  .srodkowy:active .tarcza {
    opacity: 0.75;
  }
</style>
