<script lang="ts">
  import type { Snippet } from 'svelte';
  import { KOMENTARZE } from './komentarze';
  import Ludzik from './Ludzik.svelte';
  import Pytanie from './Pytanie.svelte';
  import type { Cwiczenie } from './treningi';

  type Props = {
    cwiczenie: Pick<Cwiczenie, 'id' | 'nazwa' | 'wskazowka'>;
    onwroc: () => void;
    /** Dodatki pod komentarzem. */
    children?: Snippet;
  };
  let { cwiczenie: c, onwroc, children }: Props = $props();

  // Własne ćwiczenie nie ma komentarza: zostaje przy nim wskazówka użytkownika.
  const komentarz = $derived(KOMENTARZE[c.id]);
</script>

<Pytanie tytul={c.nazwa} opis={c.wskazowka} doCzytania {onwroc}>
  <div class="kafelek scena">
    <Ludzik id={c.id} nazwa={c.nazwa} ruch opis="Animacja: {c.nazwa}" />
  </div>
  {#if komentarz}
    <h3 class="nadtytul">Jak zrobić</h3>
    <ol>
      {#each komentarz.jak as krok, i (i)}
        <li><span class="numer przygaszony" aria-hidden="true">{i + 1}.</span>{krok}</li>
      {/each}
    </ol>
    <h3 class="nadtytul">Najczęstszy błąd</h3>
    <p>{komentarz.blad}</p>
    <h3 class="nadtytul">Łatwiej</h3>
    <p>{komentarz.latwiej}</p>
    <h3 class="nadtytul">Trudniej</h3>
    <p>{komentarz.trudniej}</p>
  {/if}
  {@render children?.()}
  {#snippet dol()}
    <button class="przycisk przycisk-glowny" onclick={onwroc}>Zamknij</button>
  {/snippet}
</Pytanie>

<style>
  .scena {
    height: clamp(120px, 24dvh, 200px);
  }

  .nadtytul {
    margin: var(--odstep-s) 0 0;
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }

  li {
    display: flex;
    gap: var(--odstep-s);
  }

  li,
  p {
    font-size: 15px;
    line-height: 1.4;
  }

  .numer {
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
</style>
