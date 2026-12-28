<script lang="ts" module>
  import type { Wybrane } from './biblioteka';

  // Poza ekranem, żeby filtry przetrwały przejście do Szczegółów i z powrotem.
  let wybrane = $state.raw<Wybrane>({});
</script>

<script lang="ts">
  import { FILTRY_TRENINGOW, przefiltruj } from './biblioteka';
  import Filtry from './Filtry.svelte';
  import { element } from './lista';
  import Ludzik from './Ludzik.svelte';
  import { liczbaSlowo, TRENINGI_ODMIANA } from './teksty';
  import { szacowaneMinuty, type Trening } from './treningi';

  let { treningi }: { treningi: readonly Trening[] } = $props();

  const pasujace = $derived(przefiltruj(treningi, FILTRY_TRENINGOW, wybrane));
</script>

<h1 class="naglowek">Biblioteka</h1>

<Filtry
  filtry={FILTRY_TRENINGOW}
  {wybrane}
  wynik={liczbaSlowo(pasujace.length, TRENINGI_ODMIANA)}
  onzmiana={(w) => (wybrane = w)}
/>

{#if pasujace.length > 0}
  <ul class="kafelki">
    {#each pasujace as t (t.id)}
      <li>
        <a class="karta" href="#szczegoly/{t.id}">
          <div class="gora">
            <div>
              <span class="liczba">{szacowaneMinuty(t)}</span>
              <span class="podpis przygaszony">min</span>
            </div>
            <div class="ludzik"><Ludzik id={element(t.cwiczenia, 0).id} /></div>
          </div>
          <div>
            <h2>{t.nazwa}</h2>
            <div class="podpis przygaszony">{t.sprzet} · {t.poziom}</div>
          </div>
        </a>
      </li>
    {/each}
  </ul>
{:else}
  <p class="pusto przygaszony">Brak treningów dla tych filtrów.</p>
{/if}

<style>
  .naglowek {
    padding: var(--odstep-xs);
  }

  .kafelki {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--odstep-m);
  }

  .karta {
    height: 100%;
    min-height: 132px;
    padding: var(--odstep-l);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--odstep-m);
  }

  .karta:active {
    opacity: 0.75;
  }

  .gora {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-xs);
    white-space: nowrap;
  }

  .liczba {
    font-size: 36px;
  }

  .ludzik {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  h2 {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.2;
  }

  .podpis {
    font-size: 12px;
  }

  h2 + .podpis {
    margin-top: var(--odstep-xs);
  }

  .pusto {
    text-align: center;
    font-size: 14px;
  }
</style>
