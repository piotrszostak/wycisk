<script lang="ts">
  import { czas } from './teksty';

  /** Czasy w milisekundach. */
  type Props = { reszta: number; calosc: number; podpis: string };
  let { reszta, calosc, podpis }: Props = $props();

  const OBWOD = 2 * Math.PI * 78;
</script>

<div class="kolo">
  <svg viewBox="0 0 176 176" aria-hidden="true">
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
  <div class="liczba" role="timer">{czas(Math.ceil(reszta / 1000) * 1000)}</div>
  <div class="podpis przygaszony">{podpis}</div>
</div>

<style>
  .kolo {
    position: relative;
    width: clamp(120px, 30dvh - 72px, 176px);
    aspect-ratio: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  svg {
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

  .podpis {
    margin-top: var(--odstep-xs);
    /* Maleje z kołem: „przygotuj się” na niskim ekranie dotykałoby pierścienia. */
    font-size: clamp(11px, 1.7dvh, 13px);
  }
</style>
