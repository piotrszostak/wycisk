<script lang="ts">
  import Historia from './Historia.svelte';
  import Pasek from './Pasek.svelte';
  import Podsumowanie from './Podsumowanie.svelte';
  import { rozpocznij, zakoncz, zrobioneSerie, type Przebieg } from './przebieg';
  import Pytanie from './Pytanie.svelte';
  import Start from './Start.svelte';
  import Szczegoly from './Szczegoly.svelte';
  import { liczbaSlowo, SERIE } from './teksty';
  import { CALE_CIALO_15 } from './treningi';
  import TrybTreningu from './TrybTreningu.svelte';
  import { dopiszSesje, wczytajSesje, type Sesja } from './zapis';

  const trening = CALE_CIALO_15;
  const komunikat = (e: unknown) => (e instanceof Error ? e.message : String(e));

  let adres = $state(location.hash);
  let przebieg = $state.raw<Przebieg | null>(null);
  let pytanie = $state(false);
  let sesje = $state.raw<Sesja[]>([]);
  let bladOdczytu = $state<string | null>(null);
  let bladZapisu = $state<string | null>(null);

  try {
    sesje = wczytajSesje(localStorage);
  } catch (e) {
    bladOdczytu = komunikat(e);
  }

  // Trwający trening wygrywa z adresem, żeby przycisk „wstecz” w telefonie go nie zgubił.
  const ekran = $derived.by(() => {
    if (przebieg) return przebieg.faza === 'koniec' ? 'podsumowanie' : 'trening';
    if (adres === '#szczegoly') return 'szczegoly';
    if (adres === '#historia') return 'historia';
    return 'start';
  });

  const zPaskiem = $derived(ekran === 'start' || ekran === 'historia');

  $effect(() => {
    if (ekran) window.scrollTo(0, 0);
  });

  function zmianaAdresu() {
    if (przebieg && location.hash !== '#trening') {
      location.hash = 'trening';
      pytanie = true;
    }
    adres = location.hash;
  }

  function start() {
    przebieg = rozpocznij(trening, Date.now());
    location.hash = 'trening';
  }

  function opusc(dokad: '#start' | '#historia') {
    przebieg = null;
    pytanie = false;
    bladZapisu = null;
    location.replace(dokad);
  }

  function zapisz(sesja: Sesja) {
    try {
      sesje = dopiszSesje(localStorage, sesja);
    } catch (e) {
      bladZapisu = `Nie udało się zapisać sesji: ${komunikat(e)}`;
      return;
    }
    opusc('#historia');
  }
</script>

<svelte:window onhashchange={zmianaAdresu} />

<main class={['ekran', { 'ekran-z-paskiem': zPaskiem }]}>
  {#if bladOdczytu && zPaskiem}
    <p class="karta" role="alert">
      Nie udało się wczytać historii: {bladOdczytu}. Zapis na telefonie zostaje nietknięty.
    </p>
  {/if}
  {#if ekran === 'start'}
    <Start {trening} {sesje} />
  {:else if ekran === 'historia'}
    <Historia {sesje} blad={bladOdczytu !== null} />
  {:else if ekran === 'szczegoly'}
    <Szczegoly {trening} onstart={start} />
  {:else if przebieg && ekran === 'trening'}
    <TrybTreningu {przebieg} onzmiana={(p) => (przebieg = p)} onzakoncz={() => (pytanie = true)} />
  {:else if przebieg}
    <Podsumowanie
      {przebieg}
      blad={bladZapisu}
      onzapisz={zapisz}
      onodrzuc={() => (pytanie = true)}
    />
  {/if}
</main>

{#if ekran === 'start' || ekran === 'historia'}<Pasek {ekran} />{/if}

{#if pytanie && przebieg}
  {const zrobione = $derived(przebieg ? zrobioneSerie(przebieg) : 0)}
  {const trwa = $derived(przebieg?.faza !== 'koniec')}
  <Pytanie
    tytul={trwa ? 'Zakończyć trening?' : 'Odrzucić sesję?'}
    opis={zrobione === 0
      ? 'Nie ma jeszcze żadnej zrobionej serii.'
      : `Zrobione: ${liczbaSlowo(zrobione, SERIE)}. Odrzuconej sesji nie da się odzyskać.`}
    onwroc={() => (pytanie = false)}
  >
    <button class="przycisk przycisk-glowny" onclick={() => (pytanie = false)}>
      {trwa ? 'Wróć do treningu' : 'Wróć do podsumowania'}
    </button>
    {#if trwa && zrobione > 0}
      <button
        class="przycisk"
        onclick={() => {
          if (przebieg) przebieg = zakoncz(przebieg, Date.now());
          pytanie = false;
        }}
      >
        Zakończ i zapisz
      </button>
    {/if}
    <button class="przycisk" onclick={() => opusc('#start')}>Odrzuć</button>
  </Pytanie>
{/if}
