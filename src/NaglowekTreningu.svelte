<script lang="ts">
  import type { ComponentProps, Snippet } from 'svelte';
  import Ikona from './Ikona.svelte';
  import PasekCwiczen from './PasekCwiczen.svelte';

  type Props = ComponentProps<typeof PasekCwiczen> & {
    gdzie: string;
    nazwa: string;
    /** Nazwa przycisku X dla czytnika ekranu. */
    wyjscie: string;
    dzwiek: boolean;
    ondzwiek: () => void;
    onwyjdz: () => void;
    /** Dodatek po prawej stronie. */
    children?: Snippet;
  };
  let {
    gdzie,
    nazwa,
    czesci,
    numer,
    onprzejdz,
    wyjscie,
    dzwiek,
    ondzwiek,
    onwyjdz,
    children,
  }: Props = $props();
</script>

<header>
  <button class="przycisk-kolo" aria-label={wyjscie} onclick={onwyjdz}>
    <Ikona nazwa="zamknij" />
  </button>
  <div class="postep-tekst">
    <div class="gdzie przygaszony">{gdzie}</div>
    <div class="nazwa">{nazwa}</div>
  </div>
  <button
    class="przycisk-kolo"
    aria-label="Dźwięk i wibracja"
    aria-pressed={dzwiek}
    onclick={ondzwiek}
  >
    <Ikona nazwa={dzwiek ? 'dzwiek' : 'cisza'} />
  </button>
  {@render children?.()}
</header>

<PasekCwiczen {czesci} {numer} {onprzejdz} />

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--odstep-m);
  }

  .postep-tekst {
    flex: 1;
    min-width: 0;
    text-align: center;
  }

  /* Długa nazwa własnego treningu w dwóch wierszach przewijałaby ekran 360 × 640. */
  .nazwa {
    overflow: hidden;
    font-size: 15px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .gdzie {
    font-size: 12px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
</style>
