<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { RUCHY } from './rozgrzewka';
  import { czas } from './teksty';

  type Props = { onzacznij: () => void; onpomin: () => void; onwyjdz: () => void };
  let { onzacznij, onpomin, onwyjdz }: Props = $props();

  const minuty = RUCHY.reduce((suma, r) => suma + r.sekundy, 0) / 60;
</script>

<button class="przycisk-kolo" aria-label="Wróć do treningu" onclick={onwyjdz}>
  <Ikona nazwa="zamknij" />
</button>

<header>
  <div class="nadtytul">Przed treningiem · {minuty} min</div>
  <h1 class="naglowek">Rozgrzewka</h1>
</header>

<ul class="karta lista">
  {#each RUCHY as r (r.id)}
    <li>
      <span>{r.nazwa}</span>
      <span class="czas">{czas(r.sekundy * 1000)}</span>
    </li>
  {/each}
</ul>

<p class="zrodlo przygaszony">Przerwij przy bólu w klatce, zawrotach albo duszności.</p>
<p class="zrodlo przygaszony">Zestaw według NHS, brytyjskiej służby zdrowia.</p>

<div class="dol-przyklejony">
  <button class="przycisk przycisk-glowny przycisk-duzy" onclick={onzacznij}>
    <Ikona nazwa="graj" />Zacznij rozgrzewkę
  </button>
  <button class="przycisk" onclick={onpomin}>Pomiń</button>
</div>

<style>
  header,
  .zrodlo {
    padding: 0 var(--odstep-xs);
  }

  .naglowek {
    margin-top: var(--odstep-xs);
  }

  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }

  li {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-m);
    font-size: 15px;
    font-weight: 600;
  }

  .czas {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .zrodlo {
    font-size: 13px;
  }
</style>
