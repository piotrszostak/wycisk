<script lang="ts">
  import type { Snippet } from 'svelte';
  import Ludzik from './Ludzik.svelte';

  /** Ludzik w ruchu, nazwa ćwiczenia i to, co stoi pod nazwą. */
  type Props = { id: string; nazwa: string; children: Snippet };
  let { id, nazwa, children }: Props = $props();
</script>

<div class="karta scena">
  <Ludzik {id} {nazwa} ruch opis="Animacja: {nazwa}" />
</div>

<div>
  <h1>{nazwa}</h1>
  <div class="pod-nazwa">{@render children()}</div>
</div>

<style>
  .scena {
    height: clamp(91px, 54dvh - 255px, 220px);
    padding: var(--odstep-xs);
  }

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
</style>
