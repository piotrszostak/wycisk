<script lang="ts">
  import Ludzik from './Ludzik.svelte';

  /** Kafelek na dole treningu: co będzie potem. Bez `id` nie ma obrazka. */
  type Props = { id?: string; podpis: string; nazwa: string; opis?: string };
  let { id, podpis, nazwa, opis }: Props = $props();
</script>

<div class="kafelek nastepne">
  {#if id}<div class="miniatura"><Ludzik {id} {nazwa} /></div>{/if}
  <div class="tekst">
    <div class="podpis przygaszony">{podpis}</div>
    <div class="nazwa">
      <span>{nazwa}</span>
      {#if opis}· {opis}{/if}
    </div>
  </div>
</div>

<style>
  .nastepne {
    min-height: 68px;
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
  }

  .tekst {
    min-width: 0;
  }

  .podpis {
    font-size: 13px;
  }

  .nazwa {
    display: flex;
    gap: var(--odstep-xs);
    font-size: 15px;
    font-weight: 600;
    white-space: nowrap;
  }

  .nazwa span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .miniatura {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    padding: var(--odstep-xs);
    border-radius: var(--rog-pole);
    background: var(--kolor-pole);
  }
</style>
