<script lang="ts">
  import { dataDnia } from './plan';
  import { ostatnieTygodnie } from './postepy';
  import { liczbaSlowo, skrotMiesiaca, TRENINGI_ODMIANA, zakresDni } from './teksty';
  import type { Sesja } from './zapis';

  let { sesje, dzis }: { sesje: Sesja[]; dzis: Date } = $props();

  const ILE_TYGODNI = 8;
  const tygodnie = $derived(ostatnieTygodnie(sesje, dzis, ILE_TYGODNI));
  // Bez żadnego treningu w tych tygodniach nie ma przez co dzielić.
  const najwiecej = $derived(Math.max(1, ...tygodnie.map((t) => t.ile)));
</script>

<section class="karta">
  <h2>Ostatnie {ILE_TYGODNI} tygodni</h2>
  <p class="przygaszony">treningi, licząc od poniedziałku</p>
  <ol>
    {#each tygodnie as { poniedzialek, ile } (poniedzialek)}
      {const od = $derived(dataDnia(poniedzialek, 0))}
      <li>
        <span class="tylko-czytnik">
          {zakresDni(od, dataDnia(poniedzialek, 6))}: {liczbaSlowo(ile, TRENINGI_ODMIANA)}
        </span>
        <div class={['ile', { przygaszony: ile === 0 }]} aria-hidden="true">{ile}</div>
        <div class="slupek" style:--udzial={ile / najwiecej}></div>
        <div class="data" aria-hidden="true">
          <div class="liczba">{od.getDate()}</div>
          <div class="miesiac przygaszony">{skrotMiesiaca(od)}</div>
        </div>
      </li>
    {/each}
  </ol>
</section>

<style>
  section {
    padding: var(--odstep-xl);
  }

  h2 {
    font-size: 18px;
    font-weight: 600;
  }

  p {
    margin-top: var(--odstep-xs);
    font-size: 14px;
  }

  ol {
    margin-top: var(--odstep-l);
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    align-items: end;
    gap: var(--odstep-xs);
    text-align: center;
  }

  li {
    position: relative;
  }

  .ile {
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .slupek {
    width: 20px;
    height: calc(var(--udzial) * 96px);
    margin: var(--odstep-xs) auto 0;
    border-radius: var(--odstep-xs);
    background: var(--kolor-akcent);
  }

  .data {
    margin-top: var(--odstep-s);
  }

  .data .liczba {
    font-size: 14px;
  }

  .miesiac {
    margin-top: var(--odstep-xs);
    font-size: 11px;
    text-transform: uppercase;
  }
</style>
