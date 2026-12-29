<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    tytul: string;
    opis?: string;
    /** Mały napis nad tytułem. */
    nadtytul?: string;
    /** Długa treść: fokus dostaje okno, bo pierwszy przycisk przewinąłby je w dół. */
    doCzytania?: boolean;
    onwroc: () => void;
    children: Snippet;
    /** Przyciski, które przy długiej treści zostają na dole okna. */
    dol?: Snippet;
  };
  let { tytul, opis, nadtytul, doCzytania = false, onwroc, children, dol }: Props = $props();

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
  {#if nadtytul}<div class="nadtytul">{nadtytul}</div>{/if}
  <h2 id="pytanie-tytul">{tytul}</h2>
  {#if opis}<p id="pytanie-opis" class="przygaszony">{opis}</p>{/if}
  <div class="przyciski">
    {@render children()}
    {#if dol}<div class="dol">{@render dol()}</div>{/if}
  </div>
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

  .nadtytul {
    margin-bottom: var(--odstep-xs);
  }

  /* Treść bywa dłuższa niż ekran, a w trakcie treningu okno trzeba zamknąć od razu. */
  .dol {
    position: sticky;
    bottom: calc(-1 * var(--odstep-xl));
    margin: 0 calc(-1 * var(--odstep-xl)) calc(-1 * var(--odstep-xl));
    padding: var(--odstep-m) var(--odstep-xl) var(--odstep-xl);
    display: grid;
    grid-auto-flow: column;
    gap: var(--odstep-s);
    background: var(--kolor-pasek);
  }
</style>
