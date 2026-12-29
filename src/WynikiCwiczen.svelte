<script lang="ts">
  import { ciezar, guma, wynikSerii } from './teksty';
  import type { Sesja } from './zapis';

  let { cwiczenia }: Pick<Sesja, 'cwiczenia'> = $props();
</script>

<ul class="lista">
  {#each cwiczenia as c (c.cwiczenieId)}
    <li>
      {const kilogramy = $derived(c.serie.flatMap((s) => s.kg ?? []))}
      {const opory = $derived(c.serie.flatMap((s) => s.opor ?? []))}
      <div>
        {c.nazwa}
        {#if kilogramy.length > 0}
          <div class="podpis przygaszony">{ciezar(c.hantle, kilogramy)}</div>
        {/if}
        {#if opory.length > 0}
          <div class="podpis przygaszony">{guma(opory)}</div>
        {/if}
      </div>
      {#if c.serie.length > 0}
        <span class="wynik">{wynikSerii(c)}</span>
      {:else}
        <span class="przygaszony">pominięte</span>
      {/if}
    </li>
  {/each}
</ul>

<style>
  li {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-m);
    font-size: 14px;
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
