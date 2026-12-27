<script lang="ts">
  import ListaSesji from './ListaSesji.svelte';
  import type { Sesja } from './zapis';

  let { sesje, blad }: { sesje: Sesja[]; blad: boolean } = $props();
</script>

<header>
  <h1 class="naglowek">Historia</h1>
  <p class="przygaszony">tylko z wykonanych sesji</p>
</header>

{#if sesje.length > 0}
  <ListaSesji {sesje} notatki />
{:else if !blad}
  <div class="karta pusto">
    <p>Tu pojawi się Twój pierwszy trening.</p>
    <a class="przycisk przycisk-glowny" href="#szczegoly">Zobacz trening</a>
  </div>
{/if}

<style>
  header {
    padding: var(--odstep-xs);
  }

  header p {
    margin-top: var(--odstep-xs);
    font-size: 13px;
  }

  .pusto {
    padding: var(--odstep-xl);
    display: flex;
    flex-direction: column;
    gap: var(--odstep-l);
  }
</style>
