<script lang="ts">
  import Ikona from './Ikona.svelte';
  import {
    bladTreningu,
    NAJDLUZSZA_NAZWA,
    opisz,
    przesun,
    usun,
    zmienDawke,
    zmienPrzerwe,
  } from './kreator';
  import Licznik from './Licznik.svelte';
  import Opcje from './Opcje.svelte';
  import Pole from './Pole.svelte';
  import Pytanie from './Pytanie.svelte';
  import { SCIEZKI } from './sciezki';
  import { dawka, liczbaSlowo, SERIE, sprzetCwiczenia } from './teksty';
  import type { Cwiczenie, Trening, WlasneCwiczenie } from './treningi';
  import WierszCwiczenia from './WierszCwiczenia.svelte';

  type Props = {
    trening: Trening;
    /** Czas treningu z dzisiejszymi celami, taki jak w Szczegółach. */
    minuty: number;
    wlasne: readonly WlasneCwiczenie[];
    tytul: string;
    powrot: string;
    /** Napis przycisku, który usuwa trening albo przywraca oryginał; brak, gdy nie ma czego cofać. */
    cofniecie: string | null;
    blad: string | null;
    onzmiana: (t: Trening) => void;
    ondodaj: () => void;
    onzapisz: () => void;
    oncofnij: () => void;
  };
  let {
    trening,
    minuty,
    wlasne,
    tytul,
    powrot,
    cofniecie,
    blad,
    onzmiana,
    ondodaj,
    onzapisz,
    oncofnij,
  }: Props = $props();

  const POZIOMY = ['Łatwy', 'Średni', 'Trudny'];

  let sprawdzone = $state(false);
  let otwarteId = $state<string | null>(null);
  const brak = $derived(sprawdzone ? bladTreningu(trening)?.pole : undefined);
  const opis = $derived(opisz(trening, wlasne));
  const otwarte = $derived(trening.cwiczenia.find((c) => c.id === otwarteId));

  /** Przy ćwiczeniu ze ścieżką liczbę w serii wyznacza stopień, a nie trening. */
  const ustawione = (c: Cwiczenie) =>
    SCIEZKI[c.id] ? liczbaSlowo(c.serie, SERIE) : `${c.serie}×${dawka(c)}`;

  function zapisz() {
    sprawdzone = true;
    const problem = bladTreningu(trening);
    if (!problem) onzapisz();
    else if (problem.pole === 'nazwa') window.scrollTo(0, 0);
  }
</script>

<a class="przycisk-kolo" href={powrot} aria-label="Wróć"><Ikona nazwa="wroc" /></a>

<header>
  <div class="nadtytul">
    {#if trening.cwiczenia.length > 0}
      {opis.partia} · {opis.sprzet} · {minuty} min
    {:else}
      dodaj pierwsze ćwiczenie
    {/if}
  </div>
  <h1 class="naglowek">{tytul}</h1>
</header>

<Pole
  nazwa="Nazwa"
  wartosc={trening.nazwa}
  limit={NAJDLUZSZA_NAZWA}
  podpowiedz="np. Poranny"
  blad={brak === 'nazwa' ? 'Wpisz nazwę treningu.' : null}
  onzmiana={(nazwa) => onzmiana({ ...trening, nazwa })}
/>

<div class="kafelek ustawienia">
  <Opcje
    nazwa="Poziom"
    opcje={POZIOMY}
    wybrana={POZIOMY.find((p) => p.toLowerCase() === trening.poziom)}
    onwybor={(p) => onzmiana({ ...trening, poziom: p.toLowerCase() })}
  />
  <Licznik
    nazwa="Przerwa"
    wartosc="{trening.przerwa} s"
    onzmiana={(k) => onzmiana(zmienPrzerwe(trening, k))}
  />
</div>

{#if trening.cwiczenia.length > 0}
  <ul class="karta lista">
    {#each trening.cwiczenia as c, i (c.id)}
      <li>
        <button
          class="wiersz"
          aria-haspopup="dialog"
          aria-label="{c.nazwa}, {ustawione(c)}, zmień"
          onclick={() => (otwarteId = c.id)}
        >
          <WierszCwiczenia
            id={c.id}
            nazwa={c.nazwa}
            podpis="{ustawione(c)} · {sprzetCwiczenia(c)}"
          />
        </button>
        <button
          class="przycisk-kolo strzalka"
          aria-label="{c.nazwa}: wyżej"
          disabled={i === 0}
          onclick={() => onzmiana(przesun(trening, i, -1))}
        >
          <Ikona nazwa="wGore" />
        </button>
        <button
          class="przycisk-kolo strzalka"
          aria-label="{c.nazwa}: niżej"
          disabled={i === trening.cwiczenia.length - 1}
          onclick={() => onzmiana(przesun(trening, i, 1))}
        >
          <Ikona nazwa="wDol" />
        </button>
      </li>
    {/each}
  </ul>
{/if}

{#if brak === 'cwiczenia'}
  <p class="blad" role="alert">Dodaj co najmniej jedno ćwiczenie.</p>
{/if}

<button class="przycisk" onclick={ondodaj}><Ikona nazwa="plus" />Dodaj ćwiczenia</button>
{#if cofniecie}<button class="przycisk cofnij" onclick={oncofnij}>{cofniecie}</button>{/if}

<div class="dol-przyklejony">
  {#if blad}<p class="blad" role="alert">{blad}</p>{/if}
  <button class="przycisk przycisk-glowny przycisk-duzy" onclick={zapisz}>Zapisz</button>
</div>

{#if otwarte}
  <Pytanie tytul={otwarte.nazwa} opis={otwarte.wskazowka} onwroc={() => (otwarteId = null)}>
    <Licznik
      nazwa="Serie"
      wartosc={otwarte.serie}
      onzmiana={(k) => onzmiana(zmienDawke(trening, otwarte.id, 'serie', k))}
    />
    {const nazwaDawki = $derived(otwarte.rodzaj === 'czas' ? 'Czas' : 'Powtórzenia')}
    {#if SCIEZKI[otwarte.id]}
      <p class="podpowiedz przygaszony">{nazwaDawki} dobiera aplikacja według ostatnich wyników.</p>
    {:else}
      <Licznik
        nazwa={nazwaDawki}
        wartosc={dawka(otwarte)}
        onzmiana={(k) => onzmiana(zmienDawke(trening, otwarte.id, 'ile', k))}
      />
    {/if}
    <button class="przycisk przycisk-glowny gotowe" onclick={() => (otwarteId = null)}>
      Gotowe
    </button>
    <button
      class="przycisk"
      onclick={() => {
        onzmiana(usun(trening, otwarte.id));
        otwarteId = null;
      }}
    >
      Usuń z treningu
    </button>
  </Pytanie>
{/if}

<style>
  header {
    padding: 0 var(--odstep-xs);
  }

  .nadtytul::first-letter {
    text-transform: uppercase;
  }

  .naglowek {
    margin-top: var(--odstep-xs);
  }

  .ustawienia {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }

  .lista {
    padding: var(--odstep-xs) var(--odstep-l);
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--odstep-xs);
  }

  .wiersz {
    flex: 1;
    min-width: 0;
    padding: 0;
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
    background: none;
    text-align: left;
  }

  .wiersz:active {
    opacity: 0.75;
  }

  .strzalka {
    background: var(--kolor-pole);
  }

  .cofnij {
    border: 1px solid var(--kolor-ramka);
    background: none;
    color: var(--kolor-przygaszony);
  }

  .podpowiedz {
    font-size: 14px;
    line-height: 1.4;
  }

  .gotowe {
    margin-top: var(--odstep-m);
  }
</style>
