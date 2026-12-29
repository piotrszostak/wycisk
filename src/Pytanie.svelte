<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    tytul: string;
    opis?: string;
    /** Długa treść: fokus dostaje okno, bo pierwszy przycisk przewinąłby je w dół. */
    doCzytania?: boolean;
    onwroc: () => void;
    children: Snippet;
  };
  let { tytul, opis, doCzytania = false, onwroc, children }: Props = $props();

  let okno: HTMLDialogElement;
  $effect(() => {
    okno.showModal();
    if (!doCzytania) return;
    okno.focus();
    okno.scrollTop = 0;
  });
</script>

<dialog
  bind:this={okno}
  tabindex={doCzytania ? -1 : undefined}
  aria-labelledby="pytanie-tytul"
  aria-describedby={opis ? 'pytanie-opis' : undefined}
  onclose={onwroc}
>
  <h2 id="pytanie-tytul">{tytul}</h2>
  {#if opis}<p id="pytanie-opis" class="przygaszony">{opis}</p>{/if}
  <div class="przyciski">{@render children()}</div>
</dialog>

<style>
  dialog {
    width: calc(100% - 2 * var(--odstep-ekranu));
    max-width: 400px;
    border: 1px solid var(--kolor-ramka);
    border-radius: var(--rog-karta);
    padding: var(--odstep-xl);
    background: var(--kolor-pasek);
    color: var(--kolor-tekst);
  }

  dialog::backdrop {
    background: var(--kolor-zaslona);
  }

  h2 {
    font-size: 22px;
    font-weight: 700;
  }

  p {
    margin-top: var(--odstep-xs);
    font-size: 15px;
    line-height: 1.4;
  }

  .przyciski {
    margin-top: var(--odstep-xl);
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }
</style>
