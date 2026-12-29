<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { opisSesji, skrotMiesiaca } from './teksty';
  import type { Sesja } from './zapis';

  type Props = {
    sesje: Sesja[];
    notatki?: boolean;
    /** Brak: wierszy nie da się stuknąć. */
    onwybierz?: (sesja: Sesja) => void;
  };
  let { sesje, notatki = false, onwybierz }: Props = $props();
</script>

{#snippet wiersz(s: Sesja)}
  {const data = $derived(new Date(s.poczatek))}
  <div class="data">
    <div class="liczba">{data.getDate()}</div>
    <div class="miesiac przygaszony">{skrotMiesiaca(data)}</div>
  </div>
  <div class="opis">
    <div class="nazwa">{s.nazwa}</div>
    <div class="szczegoly przygaszony">{opisSesji(s)}</div>
    {#if notatki && s.notatka}<div class="szczegoly notatka">{s.notatka}</div>{/if}
  </div>
{/snippet}

<ul class="karta lista">
  {#each sesje as s (s.poczatek)}
    <li>
      {#if onwybierz}
        <button class="wiersz-cwiczenia" aria-haspopup="dialog" onclick={() => onwybierz(s)}>
          {@render wiersz(s)}
          <span class="dalej przygaszony"><Ikona nazwa="dalej" rozmiar={16} /></span>
        </button>
      {:else}
        <div class="wiersz">{@render wiersz(s)}</div>
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    padding-block: var(--odstep-xs);
  }

  .wiersz {
    display: flex;
    gap: var(--odstep-m);
  }

  .data {
    width: 44px;
    flex-shrink: 0;
    text-align: center;
  }

  .data .liczba {
    font-size: 20px;
  }

  .miesiac {
    font-size: 11px;
    text-transform: uppercase;
  }

  .opis {
    flex: 1;
    min-width: 0;
  }

  .nazwa {
    font-size: 15px;
    font-weight: 600;
  }

  .szczegoly {
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  .notatka {
    margin-top: var(--odstep-xs);
  }
</style>
