<script lang="ts">
  import type { Snippet } from 'svelte';
  import Ikona from './Ikona.svelte';
  import { KOMENTARZE } from './komentarze';
  import Ludzik from './Ludzik.svelte';
  import Objasnienia from './Objasnienia.svelte';
  import type { Zrodla } from './przejscie';
  import type { Ruch } from './rozgrzewka';
  import { wyglad } from './sciezki';
  import type { Cwiczenie } from './treningi';

  /** Ludzik w ruchu, nazwa ćwiczenia, wskazówka i objaśnienia, które się z nich otwierają. */
  type Props = {
    cwiczenie: Cwiczenie | Ruch;
    onotworz: () => void;
    /** Gdy objaśnienia już zniknęły z ekranu. */
    onzamknij: () => void;
    /** Przyciski przed wskazówką. */
    children?: Snippet;
  };
  let { cwiczenie: c, onotworz, onzamknij, children }: Props = $props();

  const id = $derived(wyglad(c));
  // Własne ćwiczenie nie ma objaśnień, a jego wskazówkę widać w całości; rozgrzewka otwiera się zawsze.
  const otwierane = $derived('sekundy' in c || KOMENTARZE[id] !== undefined);
  /** Nowe ćwiczenie zaczyna ruch od początku. */
  const startRuchu = $derived.by(() => {
    void id;
    return performance.now();
  });

  let ludzik = $state.raw<HTMLElement>();
  let nazwa = $state.raw<HTMLElement>();
  let otwarte = $state.raw<Zrodla | null>(null);

  function otworz() {
    if (!ludzik || !nazwa) return;
    otwarte = { ludzik, nazwa };
    onotworz();
  }

  function zamknieto() {
    otwarte = null;
    onzamknij();
  }
</script>

{#if otwierane}
  <button
    class="karta scena"
    aria-label="Pokaż objaśnienia: {c.nazwa}"
    aria-haspopup="dialog"
    bind:this={ludzik}
    onclick={otworz}
  >
    <Ludzik {id} nazwa={c.nazwa} ruch {startRuchu} />
  </button>
{:else}
  <div class="karta scena">
    <Ludzik {id} nazwa={c.nazwa} ruch opis="Animacja: {c.nazwa}" />
  </div>
{/if}

<div>
  <h1 bind:this={nazwa}>{c.nazwa}</h1>
  <div class="pod-nazwa">
    {@render children?.()}
    {#if otwierane}
      <button
        class="wskazowka przygaszony"
        aria-label="Jak zrobić: {c.nazwa}"
        aria-haspopup="dialog"
        aria-describedby="wskazowka"
        onclick={otworz}
      >
        <span id="wskazowka">{c.wskazowka}</span>
        <Ikona nazwa="dalej" rozmiar={16} />
      </button>
    {:else}
      <p class="przygaszony">{c.wskazowka}</p>
    {/if}
  </div>
</div>

{#if otwarte}
  <Objasnienia cwiczenie={c} zrodla={otwarte} {startRuchu} onwroc={zamknieto} />
{/if}

<style>
  /* Najdłuższe nazwy mieszczą się w jednym wierszu także na ekranie 360 px. */
  h1 {
    font-size: clamp(22px, 7vw, 28px);
    font-weight: 700;
    line-height: 1.1;
  }

  .pod-nazwa {
    margin-top: var(--odstep-s);
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
    font-size: 14px;
  }

  .wskazowka {
    min-height: 44px;
    margin-block: calc(-1 * var(--odstep-m));
    padding: 0;
    display: flex;
    align-items: center;
    gap: var(--odstep-xs);
    background: none;
    text-align: left;
  }

  button:active {
    opacity: 0.75;
  }
</style>
