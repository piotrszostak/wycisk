<script lang="ts">
  type Props = {
    czesci: readonly {
      nazwa: string;
      /** Jaka część jest zrobiona, 0–1. */
      wypelnienie: number;
      pominieta?: boolean;
      zamknieta?: boolean;
      /** Dopisek dla czytnika ekranu. */
      opis?: string;
    }[];
    /** Numer trwającej części, od zera; null, gdy żadna nie trwa. */
    numer: number | null;
    onprzejdz: (numer: number) => void;
  };
  let { czesci, numer, onprzejdz }: Props = $props();
</script>

<nav aria-label="Ćwiczenia">
  {#each czesci as c, i (i)}
    <button
      aria-label={i === numer
        ? `Teraz: ${c.nazwa}`
        : `Przejdź do: ${c.nazwa}${c.opis ? `, ${c.opis}` : ''}`}
      aria-current={i === numer ? 'step' : undefined}
      disabled={c.zamknieta}
      onclick={() => {
        if (i !== numer) onprzejdz(i);
      }}
    >
      <span
        class={['kreska', { trwa: i === numer, pominieta: c.pominieta }]}
        style:--wypelnienie="{c.wypelnienie * 100}%"
      ></span>
    </button>
  {/each}
</nav>

<style>
  /* Pole dotyku ma 24 px, a kreska 4 px: reszta to odstępy nad i pod paskiem. Nie wchodzi na kartę
     z ludzikiem, bo pomyłkowe stuknięcie przeskakiwało do innego ćwiczenia i gubiło serię. */
  nav {
    --nad: var(--odstep-s);
    --pod: var(--odstep-m);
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
    --reszta: var(--kolor-pusty);
    background: linear-gradient(
      to right,
      var(--kolor-akcent) var(--wypelnienie),
      var(--reszta) var(--wypelnienie)
    );
  }

  .trwa {
    --reszta: color-mix(in srgb, var(--kolor-akcent) 45%, transparent);
  }

  .pominieta {
    border: 1px solid var(--kolor-przygaszony);
    background: none;
  }

  button:active .kreska {
    opacity: 0.75;
  }
</style>
