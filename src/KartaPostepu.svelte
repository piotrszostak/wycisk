<script lang="ts">
  type Wiersz = {
    id: string;
    nazwa: string;
    podpis?: string | null;
    od: number;
    do: number;
    jednostka: string;
  };
  type Props = {
    tytul: string;
    opis: string;
    wiersze: readonly Wiersz[];
    /** Ile wierszy widać przed „Pokaż wszystkie”; brak: od razu całość. */
    naPoczatek?: number;
  };
  let { tytul, opis, wiersze, naPoczatek = Infinity }: Props = $props();

  let wszystkie = $state(false);
  const widoczne = $derived(wszystkie ? wiersze : wiersze.slice(0, naPoczatek));
</script>

{#if wiersze.length > 0}
  <section class="karta">
    <h2>{tytul}</h2>
    <p class="przygaszony">{opis}</p>
    <ul class="lista">
      {#each widoczne as w (w.id)}
        <li>
          <div>
            {w.nazwa}
            {#if w.podpis}<div class="podpis przygaszony">{w.podpis}</div>{/if}
          </div>
          <span class="wynik">{w.od === w.do ? w.do : `${w.od} → ${w.do}`}{w.jednostka}</span>
        </li>
      {/each}
    </ul>
    {#if widoczne.length < wiersze.length}
      <button class="przycisk" onclick={() => (wszystkie = true)}>
        Pokaż wszystkie ({wiersze.length})
      </button>
    {/if}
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

  .podpis {
    font-size: 13px;
  }

  .przycisk {
    width: 100%;
    margin-block: var(--odstep-s) var(--odstep-m);
  }

  .wynik {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
