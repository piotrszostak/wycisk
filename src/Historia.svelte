<script lang="ts">
  import { pokazWszystkieTreningi } from './Biblioteka.svelte';
  import ListaSesji from './ListaSesji.svelte';
  import OknoSesji from './OknoSesji.svelte';
  import PostepCiezaru from './PostepCiezaru.svelte';
  import { dzien } from './teksty';
  import WykresTygodni from './WykresTygodni.svelte';
  import type { Sesja } from './zapis';

  type Props = {
    sesje: Sesja[];
    kopia: string | undefined;
    blad: boolean;
    bladKopii: string | null;
    bladZapisu: string | null;
    onzapisz: () => void;
    onwczytaj: (plik: File) => void;
    /** Zwraca false, gdy zapis się nie udał. */
    onusun: (sesja: Sesja) => boolean;
  };
  let { sesje, kopia, blad, bladKopii, bladZapisu, onzapisz, onwczytaj, onusun }: Props = $props();

  let wybor: HTMLInputElement;
  let dzis = $state(new Date());
  let otwarta = $state.raw<Sesja | null>(null);

  function wybrano() {
    const plik = wybor.files?.[0];
    // Bez tego ponowny wybór tego samego pliku niczego nie zgłosi.
    wybor.value = '';
    if (plik) onwczytaj(plik);
  }
</script>

<!-- Strona potrafi leżeć w tle do następnego tygodnia. -->
<svelte:document onvisibilitychange={() => (dzis = new Date())} />

<header>
  <h1 class="naglowek">Historia</h1>
  <p class="przygaszony">tylko z wykonanych sesji</p>
</header>

{#if sesje.length > 0}
  <WykresTygodni {sesje} {dzis} />
  <PostepCiezaru {sesje} />
  <ListaSesji {sesje} notatki onwybierz={(s) => (otwarta = s)} />
{:else if !blad}
  <div class="karta pusto">
    <p>Tu pojawi się Twój pierwszy trening.</p>
    <a class="przycisk przycisk-glowny" href="#biblioteka" onclick={pokazWszystkieTreningi}>
      Wybierz trening
    </a>
  </div>
{/if}

<section class="karta kopia">
  <div>
    <h2>Kopia danych</h2>
    <p class="przygaszony">
      {kopia ? `Ostatnia: ${dzien(new Date(kopia))}` : 'Jeszcze nie zapisano żadnej kopii.'}
    </p>
    {#if kopia}
      <p class="przygaszony">
        Prześlij plik poza telefon, np. na komputer. W pobranych zginie razem z telefonem.
      </p>
    {/if}
  </div>
  {#if bladKopii}<p role="alert">{bladKopii}</p>{/if}
  <div class="przyciski">
    {#if !blad}<button class="przycisk" onclick={onzapisz}>Zapisz kopię</button>{/if}
    <button class="przycisk" onclick={() => wybor.click()}>Wczytaj kopię</button>
  </div>
  <input bind:this={wybor} type="file" accept=".json,application/json" hidden onchange={wybrano} />
</section>

<p class="wersja przygaszony">Wersja z {dzien(new Date(__ZBUDOWANO__))}</p>

{#if otwarta}
  <OknoSesji sesja={otwarta} blad={bladZapisu} {onusun} onwroc={() => (otwarta = null)} />
{/if}

<style>
  header {
    padding: var(--odstep-xs);
  }

  header p {
    margin-top: var(--odstep-xs);
    font-size: 13px;
  }

  .pusto,
  .kopia {
    padding: var(--odstep-xl);
    display: flex;
    flex-direction: column;
    gap: var(--odstep-l);
  }

  .kopia h2 {
    font-size: 18px;
    font-weight: 600;
  }

  .kopia p {
    margin-top: var(--odstep-xs);
    font-size: 14px;
  }

  .wersja {
    padding: var(--odstep-xs);
    font-size: 13px;
    text-align: center;
  }

  .przyciski {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }
</style>
