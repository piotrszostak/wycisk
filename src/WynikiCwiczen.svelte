<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { ciezar, guma, wynikSerii } from './teksty';
  import type { Sesja } from './zapis';

  type Wynik = Sesja['cwiczenia'][number];
  type Props = { cwiczenia: readonly Wynik[]; onpopraw: (cwiczenieId: string) => void };
  let { cwiczenia, onpopraw }: Props = $props();

  function sprzet({ hantle, serie }: Wynik): string[] {
    const kilogramy = serie.flatMap((s) => s.kg ?? []);
    const opory = serie.flatMap((s) => s.opor ?? []);
    return [
      ...(kilogramy.length > 0 ? [ciezar(hantle, kilogramy)] : []),
      ...(opory.length > 0 ? [guma(opory)] : []),
    ];
  }
</script>

{#snippet nazwa(c: Wynik)}
  <div class="nazwa">
    {c.nazwa}
    {#each sprzet(c) as s (s)}<div class="podpis przygaszony">{s}</div>{/each}
  </div>
{/snippet}

<ul class="lista">
  {#each cwiczenia as c (c.cwiczenieId)}
    <li>
      {#if c.serie.length > 0}
        <button
          class="wiersz-cwiczenia"
          aria-haspopup="dialog"
          aria-label="{[c.nazwa, ...sprzet(c), wynikSerii(c)].join(', ')}, popraw"
          onclick={() => onpopraw(c.cwiczenieId)}
        >
          {@render nazwa(c)}
          <span class="wynik">{wynikSerii(c)}</span>
          <span class="dalej przygaszony"><Ikona nazwa="dalej" rozmiar={16} /></span>
        </button>
      {:else}
        <div class="pominiete">
          {@render nazwa(c)}
          <span class="przygaszony">pominięte</span>
        </div>
      {/if}
    </li>
  {/each}
</ul>

<style>
  li {
    font-size: 14px;
  }

  .wiersz-cwiczenia {
    min-height: 44px;
  }

  .pominiete {
    display: flex;
    gap: var(--odstep-m);
  }

  .nazwa {
    flex: 1;
    min-width: 0;
  }

  .podpis {
    font-size: 13px;
  }

  .wynik {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    /* Z Kreatora bywa 10 serii: łamią się, zamiast zgnieść nazwę. */
    flex-shrink: 0;
    max-width: 55%;
    text-align: right;
  }
</style>
