<script lang="ts" module>
  import type { Wybrane } from './biblioteka';

  // Poza ekranem, żeby filtry i przełącznik przetrwały przejście do Szczegółów i z powrotem.
  let wybrane = $state.raw<Wybrane>({});
  let widok = $state<'treningi' | 'cwiczenia'>('treningi');

  /** Bez tego link „Wszystkie treningi” trafiałby na ostatnie filtry albo na listę ćwiczeń. */
  export function pokazWszystkieTreningi() {
    widok = 'treningi';
    wybrane = {};
  }

  const WIDOKI = [
    { id: 'treningi', nazwa: 'Treningi' },
    { id: 'cwiczenia', nazwa: 'Ćwiczenia' },
  ] as const;
</script>

<script lang="ts">
  import { FILTRY_TRENINGOW, przefiltruj } from './biblioteka';
  import Cwiczenia from './Cwiczenia.svelte';
  import Filtry from './Filtry.svelte';
  import FormularzCwiczenia from './FormularzCwiczenia.svelte';
  import Ikona from './Ikona.svelte';
  import { noweCwiczenie, noweId } from './kreator';
  import { element } from './lista';
  import Ludzik from './Ludzik.svelte';
  import { wyglad } from './sciezki';
  import { liczbaSlowo, TRENINGI_ODMIANA } from './teksty';
  import { szacowaneMinuty, type Trening, type WlasneCwiczenie } from './treningi';

  type Props = {
    treningi: readonly Trening[];
    /** Id gotowych treningów zmienionych w Kreatorze. */
    zmienione: readonly string[];
    wlasne: readonly WlasneCwiczenie[];
    blad: string | null;
    onnowy: () => void;
    /** Zwraca false, gdy zapis się nie udał. */
    oncwiczenie: (c: WlasneCwiczenie) => boolean;
    onusuncwiczenie: (id: string) => boolean;
  };
  let { treningi, zmienione, wlasne, blad, onnowy, oncwiczenie, onusuncwiczenie }: Props = $props();

  let edytowane = $state.raw<WlasneCwiczenie | null>(null);
  let listaCwiczen = $state.raw<Cwiczenia>();

  const pasujace = $derived(przefiltruj(treningi, FILTRY_TRENINGOW, wybrane));
</script>

<header>
  <h1 class="naglowek">Biblioteka</h1>
  <button
    class="przycisk-kolo"
    aria-label={widok === 'treningi' ? 'Nowy trening' : 'Nowe ćwiczenie'}
    onclick={() =>
      widok === 'treningi' ? onnowy() : (edytowane = noweCwiczenie(noweId('wlasne')))}
  >
    <Ikona nazwa="plus" />
  </button>
</header>

<div class="przelacznik" role="group" aria-label="Co pokazać">
  {#each WIDOKI as w (w.id)}
    {const wybrany = $derived(w.id === widok)}
    <button class={{ wybrany }} aria-pressed={wybrany} onclick={() => (widok = w.id)}>
      {w.nazwa}
    </button>
  {/each}
</div>

{#if widok === 'treningi'}
  <Filtry
    filtry={FILTRY_TRENINGOW}
    {wybrane}
    wynik={liczbaSlowo(pasujace.length, TRENINGI_ODMIANA)}
    onzmiana={(w) => (wybrane = w)}
  />

  {#if pasujace.length > 0}
    <ul class="kafelki">
      {#each pasujace as t (t.id)}
        {const pierwsze = $derived(element(t.cwiczenia, 0))}
        <li>
          <a class="karta" href="#szczegoly/{t.id}">
            <div class="gora">
              <div>
                <span class="liczba">{szacowaneMinuty(t)}</span>
                <span class="podpis przygaszony">min</span>
              </div>
              <div class="ludzik"><Ludzik id={wyglad(pierwsze)} nazwa={pierwsze.nazwa} /></div>
            </div>
            <div>
              <h2>{t.nazwa}</h2>
              <div class="podpis przygaszony">
                {t.sprzet} · {t.poziom}{zmienione.includes(t.id) ? ' · zmieniony' : ''}
              </div>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="pusto przygaszony">Brak treningów dla tych filtrów.</p>
  {/if}
{:else}
  <Cwiczenia
    bind:this={listaCwiczen}
    {treningi}
    {wlasne}
    {blad}
    onzmien={(c) => (edytowane = c)}
    onusun={onusuncwiczenie}
  />
{/if}

{#if edytowane}
  <FormularzCwiczenia
    cwiczenie={edytowane}
    {blad}
    onzapisz={(c) => {
      const nowe = !wlasne.some((w) => w.id === c.id);
      if (!oncwiczenie(c)) return;
      edytowane = null;
      if (nowe) void listaCwiczen?.pokazOstatnie();
    }}
    onwroc={() => (edytowane = null)}
  />
{/if}

<style>
  /* Wzór: dolny pasek aplikacji. */
  .przelacznik {
    padding: var(--odstep-xs);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--odstep-xs);
    border: 1px solid var(--kolor-ramka);
    border-radius: var(--rog-kolo);
    background: var(--kolor-pasek);
  }

  .przelacznik button {
    min-height: 44px;
    border-radius: var(--rog-kolo);
    background: none;
    color: var(--kolor-przygaszony);
    font-size: 14px;
    font-weight: 700;
  }

  .przelacznik .wybrany {
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .naglowek {
    padding: var(--odstep-xs);
  }

  .kafelki {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--odstep-m);
  }

  .karta {
    height: 100%;
    min-height: 132px;
    padding: var(--odstep-l);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--odstep-m);
  }

  .karta:active {
    opacity: 0.75;
  }

  .gora {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-xs);
    white-space: nowrap;
  }

  .liczba {
    font-size: 36px;
  }

  .ludzik {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  h2 {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.2;
  }

  .podpis {
    font-size: 12px;
  }

  h2 + .podpis {
    margin-top: var(--odstep-xs);
  }

  .pusto {
    text-align: center;
    font-size: 14px;
  }
</style>
