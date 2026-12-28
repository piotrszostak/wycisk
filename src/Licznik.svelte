<script lang="ts">
  import Ikona from './Ikona.svelte';

  type Props = { nazwa: string; wartosc: string | number; onzmiana: (kierunek: 1 | -1) => void };
  let { nazwa, wartosc, onzmiana }: Props = $props();
</script>

<div class="licznik" role="group" aria-label={nazwa}>
  <span class="nazwa">{nazwa}</span>
  <button class="przycisk-kolo" aria-label="{nazwa}: mniej" onclick={() => onzmiana(-1)}>
    <Ikona nazwa="minus" />
  </button>
  <span class="liczba" aria-live="polite">{wartosc}</span>
  <button class="przycisk-kolo" aria-label="{nazwa}: więcej" onclick={() => onzmiana(1)}>
    <Ikona nazwa="plus" />
  </button>
</div>

<style>
  .licznik {
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
  }

  .nazwa {
    flex: 1;
    font-size: 15px;
    font-weight: 600;
  }

  .przycisk-kolo {
    background: var(--kolor-pole);
  }

  .liczba {
    min-width: 64px;
    text-align: center;
    font-size: 22px;
  }
</style>
