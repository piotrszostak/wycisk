<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { czas } from './teksty';

  type Props = {
    /** Czasy w milisekundach. */
    reszta: number;
    calosc: number;
    podpis: string;
    pauza: boolean;
    /** Co się odlicza, w bierniku, np. „przerwę”. */
    nazwa: string;
    /** W serii na powtórzenia to one są dużą liczbą, a szacowany czas stoi mały pod podpisem. */
    powtorzenia?: number | undefined;
    onclick: () => void;
  };
  let { reszta, calosc, podpis, pauza, nazwa, powtorzenia, onclick }: Props = $props();

  const OBWOD = 2 * Math.PI * 78;
  const naPowtorzenia = $derived(powtorzenia !== undefined);
  /** Szacowany czas minął, a seria trwa dalej: nie ma już czego zatrzymać. */
  const poCzasie = $derived(naPowtorzenia && reszta === 0);
  const zegar = $derived(czas(Math.ceil(reszta / 1000) * 1000));
</script>

<div class="kolo">
  <div class={['tarcza', { zatrzymana: pauza && !naPowtorzenia }]}>
    <svg
      class={['pierscien', { zatrzymana: pauza && naPowtorzenia }]}
      viewBox="0 0 176 176"
      aria-hidden="true"
    >
      <circle cx="88" cy="88" r="78" stroke="var(--kolor-pasek)" />
      <circle
        cx="88"
        cy="88"
        r="78"
        stroke="var(--kolor-akcent)"
        stroke-linecap="round"
        stroke-dasharray={OBWOD}
        stroke-dashoffset={OBWOD * (1 - reszta / calosc)}
      />
    </svg>
    {#if naPowtorzenia}
      <div class="liczba powtorzenia" aria-live="polite">{powtorzenia}</div>
      <div class="podpis przygaszony">{podpis}</div>
      <div class={['czas', 'przygaszony', { zatrzymana: pauza }]}>
        {#if !poCzasie}<Ikona nazwa={pauza ? 'graj' : 'pauza'} rozmiar={12} />{/if}
        <span role="timer">{zegar}</span>
      </div>
    {:else}
      <div class="liczba" role="timer">{zegar}</div>
      <div class="podpis przygaszony">{pauza ? 'pauza' : podpis}</div>
      <div class="znak przygaszony"><Ikona nazwa={pauza ? 'graj' : 'pauza'} rozmiar={14} /></div>
    {/if}
  </div>
  {#if !poCzasie}
    <!-- Obok zegara, a nie wokół niego: czytnik ekranu nie widzi, co jest wewnątrz przycisku. -->
    <button aria-label="{pauza ? 'Wznów' : 'Zatrzymaj'} {nazwa}" {onclick}></button>
  {/if}
</div>

<style>
  .kolo {
    position: relative;
    width: clamp(120px, 30dvh - 72px, 176px);
    aspect-ratio: 1;
  }

  .kolo:has(button:active) {
    opacity: 0.75;
  }

  .tarcza {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .zatrzymana {
    opacity: 0.5;
  }

  @media (prefers-reduced-motion: no-preference) {
    .zatrzymana {
      animation: mryganie 1s ease-in-out infinite alternate;
    }
  }

  @keyframes mryganie {
    from {
      opacity: 0.5;
    }

    to {
      opacity: 1;
    }
  }

  button {
    position: absolute;
    inset: 0;
    padding: 0;
    border-radius: var(--rog-kolo);
    background: none;
  }

  .pierscien {
    position: absolute;
    inset: 0;
    transform: rotate(-90deg);
  }

  circle {
    fill: none;
    stroke-width: 12;
  }

  .liczba {
    font-size: clamp(36px, 5.8dvh, 48px);
  }

  /* Rośnie razem z kołem: 40 px w kole 120 px, 64 px w kole 176 px. */
  .powtorzenia {
    font-size: clamp(40px, 12.8dvh - 42px, 64px);
    color: var(--kolor-akcent);
  }

  .czas {
    margin-top: var(--odstep-xs);
    display: flex;
    align-items: center;
    gap: var(--odstep-xs);
    font-size: clamp(13px, 2dvh, 16px);
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .podpis {
    margin-top: var(--odstep-xs);
    /* Maleje z kołem: „przygotuj się” na niskim ekranie dotykałoby pierścienia. */
    font-size: clamp(11px, 1.7dvh, 13px);
  }

  /* Nie zajmuje miejsca: czas przesunięty w górę dotykałby na niskim ekranie pierścienia. */
  .znak {
    height: 0;
    margin-block: var(--odstep-xs) calc(-1 * var(--odstep-xs));
    display: flex;
  }
</style>
