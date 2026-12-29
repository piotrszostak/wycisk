<script lang="ts">
  import Pytanie from './Pytanie.svelte';
  import { dzienTygodnia, opisSesji } from './teksty';
  import WynikiCwiczen from './WynikiCwiczen.svelte';
  import type { Sesja } from './zapis';

  type Props = {
    sesja: Sesja;
    blad: string | null;
    /** Zwraca false, gdy zapis się nie udał. */
    onusun: (sesja: Sesja) => boolean;
    onwroc: () => void;
  };
  let { sesja, blad, onusun, onwroc }: Props = $props();

  let usuwanie = $state(false);
  const kiedy = $derived(dzienTygodnia(new Date(sesja.poczatek)));
</script>

{#if usuwanie}
  <Pytanie
    tytul="Usunąć sesję?"
    opis="„{sesja.nazwa}”, {kiedy}. Sesji nie da się odzyskać. Zniknie też z wykresu, postępu ciężaru i planu tygodnia."
    {onwroc}
  >
    {#if blad}<p class="blad" role="alert">{blad}</p>{/if}
    <button class="przycisk przycisk-glowny" onclick={onwroc}>Zostaw</button>
    <button
      class="przycisk"
      onclick={() => {
        if (onusun(sesja)) onwroc();
      }}
    >
      Usuń sesję
    </button>
  </Pytanie>
{:else}
  <Pytanie nadtytul={kiedy} tytul={sesja.nazwa} opis={opisSesji(sesja)} doCzytania {onwroc}>
    <WynikiCwiczen cwiczenia={sesja.cwiczenia} />
    {#if sesja.notatka}<p class="notatka">{sesja.notatka}</p>{/if}
    {#snippet dol()}
      <button class="przycisk" onclick={() => (usuwanie = true)}>Usuń</button>
      <button class="przycisk przycisk-glowny" onclick={onwroc}>Zamknij</button>
    {/snippet}
  </Pytanie>
{/if}

<style>
  .notatka {
    font-size: 14px;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
</style>
