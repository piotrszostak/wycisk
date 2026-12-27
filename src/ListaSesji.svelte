<script lang="ts">
  import { liczbaSlowo, minutySesji, SERIE, serieSesji, skrotMiesiaca } from './teksty';
  import type { Sesja } from './zapis';

  let { sesje, notatki = false }: { sesje: Sesja[]; notatki?: boolean } = $props();
</script>

<ul class="karta lista">
  {#each sesje as s (s.poczatek)}
    {const data = $derived(new Date(s.poczatek))}
    <li>
      <div class="data">
        <div class="liczba">{data.getDate()}</div>
        <div class="miesiac przygaszony">{skrotMiesiaca(data)}</div>
      </div>
      <div class="opis">
        <div class="nazwa">{s.nazwa}</div>
        <div class="szczegoly przygaszony">
          {minutySesji(s)} min · {liczbaSlowo(serieSesji(s), SERIE)}{s.trudnosc === null
            ? ''
            : ` · trudność ${s.trudnosc}/10`}
        </div>
        {#if notatki && s.notatka}<div class="szczegoly notatka">{s.notatka}</div>{/if}
      </div>
    </li>
  {/each}
</ul>

<style>
  ul {
    padding-block: var(--odstep-xs);
  }

  li {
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
