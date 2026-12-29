<script lang="ts">
  import { postepCiezaru } from './postepy';
  import type { Sesja } from './zapis';

  let { sesje }: { sesje: Sesja[] } = $props();
  const postepy = $derived(postepCiezaru(sesje));
</script>

{#if postepy.length > 0}
  <section class="karta">
    <h2>Ciężar hantla</h2>
    <p class="przygaszony">pierwszy → ostatni trening</p>
    <ul class="lista">
      {#each postepy as p (p.id)}
        <li>
          {p.nazwa}
          <span class="wynik">{p.od === p.do ? p.do : `${p.od} → ${p.do}`} kg</span>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  section {
    padding: var(--odstep-xl) var(--odstep-xl) var(--odstep-s);
  }

  h2 {
    font-size: 18px;
    font-weight: 600;
  }

  p {
    margin-top: var(--odstep-xs);
    font-size: 14px;
  }

  ul {
    margin-top: var(--odstep-xs);
  }

  li {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-m);
    font-size: 14px;
  }

  .wynik {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
