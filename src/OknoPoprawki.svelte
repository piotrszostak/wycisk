<script lang="ts">
  import { untrack } from 'svelte';
  import { element } from './lista';
  import Licznik from './Licznik.svelte';
  import Opcje from './Opcje.svelte';
  import { ciezaryDoWyboru, zmienIle } from './poprawka';
  import Pytanie from './Pytanie.svelte';
  import { ciezar, dawka, NAZWY_GUM } from './teksty';
  import { OPORY } from './treningi';
  import type { Seria, Sesja } from './zapis';

  type Props = {
    cwiczenie: Sesja['cwiczenia'][number];
    blad?: string | null;
    onzapisz: (serie: Seria[]) => void;
    onwroc: () => void;
  };
  let { cwiczenie: c, blad = null, onzapisz, onwroc }: Props = $props();

  let serie = $state.raw(untrack(() => c.serie));
  // Z zapisanych serii, żeby dawny ciężar nie zniknął z wyboru po zmianie na inny.
  const ciezary = $derived(ciezaryDoWyboru(c.hantle, c.serie));
  const napisyCiezarow = $derived(ciezary.map((kg) => ciezar(c.hantle, [kg])));
  const zGuma = $derived(c.serie.some((s) => s.opor));

  function zmien(numer: number, zmiana: Partial<Seria>) {
    serie = serie.map((s, i) => (i === numer ? { ...s, ...zmiana } : s));
  }
</script>

<Pytanie tytul="Popraw wynik" opis={c.nazwa} doCzytania {onwroc}>
  <ul>
    {#each serie as s, i (i)}
      <li>
        <Licznik
          nazwa="Seria {i + 1}"
          wartosc={dawka({ rodzaj: c.rodzaj, ile: s.ile })}
          onzmiana={(k) => zmien(i, { ile: zmienIle(s.ile, k, c.rodzaj) })}
        />
        {#if ciezary.length > 0}
          <Opcje
            nazwa="Ciężar"
            etykieta="Seria {i + 1}, ciężar"
            opcje={napisyCiezarow}
            wybrana={s.kg === null ? undefined : ciezar(c.hantle, [s.kg])}
            onwybor={(o) => zmien(i, { kg: element(ciezary, napisyCiezarow.indexOf(o)) })}
          />
        {/if}
        {#if zGuma}
          <Opcje
            nazwa="Guma"
            etykieta="Seria {i + 1}, guma"
            opcje={OPORY.map((o) => NAZWY_GUM[o])}
            wybrana={s.opor && NAZWY_GUM[s.opor]}
            onwybor={(o) => zmien(i, { opor: OPORY.find((opor) => NAZWY_GUM[opor] === o) })}
          />
        {/if}
      </li>
    {/each}
  </ul>
  {#if blad}<p class="blad" role="alert">{blad}</p>{/if}
  {#snippet dol()}
    <button class="przycisk" onclick={onwroc}>Anuluj</button>
    <button class="przycisk przycisk-glowny" onclick={() => onzapisz(serie)}>Zapisz</button>
  {/snippet}
</Pytanie>

<style>
  ul {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-m);
  }

  li {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-xs);
  }
</style>
