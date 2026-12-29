<script lang="ts">
  import OknoPoprawki from './OknoPoprawki.svelte';
  import Pytanie from './Pytanie.svelte';
  import { dzienTygodnia, opisSesji } from './teksty';
  import WynikiCwiczen from './WynikiCwiczen.svelte';
  import type { Seria, Sesja } from './zapis';

  type Props = {
    sesja: Sesja;
    blad: string | null;
    /** Zwraca false, gdy zapis się nie udał. */
    onusun: (sesja: Sesja) => boolean;
    onpopraw: (sesja: Sesja, cwiczenieId: string, serie: Seria[]) => boolean;
    onwroc: () => void;
  };
  let { sesja, blad, onusun, onpopraw, onwroc }: Props = $props();

  let usuwanie = $state(false);
  let poprawianeId = $state<string | null>(null);
  const poprawiane = $derived(sesja.cwiczenia.find((c) => c.cwiczenieId === poprawianeId));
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
{:else if poprawiane}
  <OknoPoprawki
    cwiczenie={poprawiane}
    {blad}
    onzapisz={(serie) => {
      if (onpopraw(sesja, poprawiane.cwiczenieId, serie)) poprawianeId = null;
    }}
    onwroc={() => (poprawianeId = null)}
  />
{:else}
  <Pytanie nadtytul={kiedy} tytul={sesja.nazwa} opis={opisSesji(sesja)} doCzytania {onwroc}>
    <WynikiCwiczen cwiczenia={sesja.cwiczenia} onpopraw={(id) => (poprawianeId = id)} />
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
