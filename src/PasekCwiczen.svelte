<script lang="ts">
  type Props = {
    czesci: readonly { nazwa: string; zrobiona: boolean; zamknieta?: boolean }[];
    /** Numer trwającej części, od zera. */
    numer: number;
    onprzejdz: (numer: number) => void;
  };
  let { czesci, numer, onprzejdz }: Props = $props();
</script>

<nav aria-label="Ćwiczenia">
  {#each czesci as c, i (i)}
    <button
      aria-label={i === numer ? `Teraz: ${c.nazwa}` : `Przejdź do: ${c.nazwa}`}
      aria-current={i === numer ? 'step' : undefined}
      disabled={c.zamknieta}
      onclick={() => {
        if (i !== numer) onprzejdz(i);
      }}
    >
      <span class={['kreska', { zrobiona: c.zrobiona, trwa: i === numer }]}></span>
    </button>
  {/each}
</nav>

<style>
  /* Pole dotyku ma 44 px, a kreska 4 px: reszta wchodzi w odstęp nad paskiem i na kartę z ludzikiem. */
  nav {
    --nad: var(--odstep-s);
    --pod: calc(44px - 4px - var(--nad));
    position: relative;
    z-index: 1;
    margin-block: calc(-1 * var(--nad)) calc(-1 * var(--pod));
    margin-inline: calc(-0.5 * var(--odstep-xs));
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
  }

  button {
    padding: var(--nad) calc(0.5 * var(--odstep-xs)) var(--pod);
    background: none;
  }

  button:disabled {
    cursor: default;
  }

  button:focus-visible {
    outline: none;
  }

  button:focus-visible .kreska {
    outline: 2px solid var(--kolor-tekst);
    outline-offset: 3px;
  }

  .kreska {
    display: block;
    height: 4px;
    border-radius: var(--rog-kolo);
    background: var(--kolor-pusty);
  }

  .zrobiona,
  .trwa {
    background: var(--kolor-akcent);
  }

  .trwa {
    opacity: 0.45;
  }

  button:active .kreska {
    opacity: 0.75;
  }
</style>
