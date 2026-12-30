<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { wyglad } from './sciezki';
  import { dawka, opisReszty } from './teksty';
  import type { Cwiczenie } from './treningi';
  import WierszCwiczenia from './WierszCwiczenia.svelte';

  type Props = {
    /** Niedokończone ćwiczenia z numerem w treningu (od zera) i liczbą zrobionych serii. */
    cwiczenia: readonly { numer: number; cwiczenie: Cwiczenie; zrobione: number }[];
    onwybierz: (numer: number) => void;
    onwszystkie: () => void;
    onzakoncz: () => void;
  };
  let { cwiczenia, onwybierz, onwszystkie, onzakoncz }: Props = $props();
</script>

<h1 class="naglowek">Zostało do zrobienia</h1>

<ul class="karta lista">
  {#each cwiczenia as { numer, cwiczenie: c, zrobione } (numer)}
    <li>
      <button class="wiersz-cwiczenia" onclick={() => onwybierz(numer)}>
        <WierszCwiczenia id={wyglad(c)} nazwa={c.nazwa} podpis={opisReszty(zrobione, c.serie)} />
        <span class="dawka">{c.serie - zrobione}×{dawka(c)}</span>
        <span class="dalej przygaszony"><Ikona nazwa="dalej" rozmiar={16} /></span>
      </button>
    </li>
  {/each}
</ul>

<div class="dol-przyklejony">
  <button class="przycisk przycisk-glowny przycisk-duzy" onclick={onwszystkie}>
    {cwiczenia.length === 1 ? 'Zrób teraz' : 'Zrób wszystkie'}
  </button>
  <button class="przycisk" onclick={onzakoncz}>Pomiń i zakończ</button>
</div>

<style>
  .naglowek {
    padding: 0 var(--odstep-xs);
  }

  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }
</style>
