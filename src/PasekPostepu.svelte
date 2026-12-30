<script lang="ts">
  type Props = {
    /** Czy kolejne części są już zrobione. */
    zrobione: readonly boolean[];
    /** Numer trwającej części, od zera. */
    numer: number;
  };
  let { zrobione, numer }: Props = $props();
</script>

<div class="postep" aria-hidden="true">
  {#each zrobione as zrobiona, i (i)}
    <div class={{ zrobiona, trwa: i === numer }}></div>
  {/each}
</div>

<style>
  .postep {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: var(--odstep-xs);
  }

  .postep div {
    height: 4px;
    border-radius: var(--rog-kolo);
    background: var(--kolor-pusty);
  }

  .postep .zrobiona,
  .postep .trwa {
    background: var(--kolor-akcent);
  }

  .postep .trwa {
    opacity: 0.45;
  }
</style>
