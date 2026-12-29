<script lang="ts">
  import { element } from './lista';
  import NaglowekTreningu from './NaglowekTreningu.svelte';
  import Nastepne from './Nastepne.svelte';
  import Odliczanie from './Odliczanie.svelte';
  import { zostalo } from './przebieg';
  import { nastepnyRuch, poCzasie, przelaczPauzeRuchu, RUCHY, type Rozgrzewka } from './rozgrzewka';
  import Scena from './Scena.svelte';
  import { wyglad } from './sciezki';
  import Sterowanie from './Sterowanie.svelte';
  import { nieGasEkranu, sygnal } from './telefon';
  import { czas, dawka } from './teksty';

  type Props = {
    rozgrzewka: Rozgrzewka;
    numer: number;
    dzwiek: boolean;
    /** Null po ostatnim ruchu: czas na trening. */
    onzmiana: (r: Rozgrzewka | null) => void;
    ondzwiek: () => void;
    onwyjdz: () => void;
  };
  let { rozgrzewka: r, numer, dzwiek, onzmiana, ondzwiek, onwyjdz }: Props = $props();

  let teraz = $state(Date.now());
  $effect(() => {
    const zegar = setInterval(() => {
      teraz = Date.now();
      const nowa = poCzasie(r, teraz);
      if (nowa === r) return;
      if (dzwiek) sygnal();
      onzmiana(nowa);
    }, 200);
    return () => clearInterval(zegar);
  });

  $effect(nieGasEkranu);

  const ruch = $derived(element(RUCHY, numer));
  const pauza = $derived(r.pauza !== null);
  const calosc = $derived(ruch.sekundy * 1000);
  const potem = $derived.by(() => {
    const nowy = RUCHY[numer + 1];
    if (nowy) return { ...nowy, podpis: 'Następne', opis: czas(nowy.sekundy * 1000) };
    const cwiczenie = element(r.trening.cwiczenia, 0);
    return {
      id: wyglad(cwiczenie),
      nazwa: cwiczenie.nazwa,
      podpis: 'Potem trening',
      opis: `${cwiczenie.serie} × ${dawka(cwiczenie)}`,
    };
  });

  function stuknieto(zmiana: typeof nastepnyRuch) {
    teraz = Date.now();
    onzmiana(zmiana(r, teraz));
  }
</script>

<NaglowekTreningu
  gdzie="Ruch {numer + 1} z {RUCHY.length}"
  nazwa="Rozgrzewka"
  ile={RUCHY.length}
  {numer}
  wyjscie="Przerwij rozgrzewkę"
  {dzwiek}
  {ondzwiek}
  {onwyjdz}
/>

<Scena id={ruch.id} nazwa={ruch.nazwa}>
  <p class="przygaszony">{ruch.wskazowka}</p>
</Scena>

<p class="tylko-czytnik" role="status">{pauza ? 'Zatrzymane. ' : ''}{ruch.nazwa}</p>

<div class="licznik">
  <Odliczanie reszta={zostalo(r, teraz)} {calosc} podpis={pauza ? 'pauza' : `z ${czas(calosc)}`} />
</div>

<Sterowanie
  ikona={pauza ? 'graj' : 'pauza'}
  etykieta="{pauza ? 'Wznów' : 'Zatrzymaj'} ruch"
  onclick={() => stuknieto(przelaczPauzeRuchu)}
  dalej={[
    { napis: 'Pomiń ruch', onclick: () => stuknieto(nastepnyRuch) },
    { napis: 'Pomiń rozgrzewkę', onclick: () => onzmiana(null) },
  ]}
/>

<Nastepne id={potem.id} podpis={potem.podpis} nazwa={potem.nazwa} opis={potem.opis} />

<style>
  .licznik {
    flex: 1;
    display: grid;
    place-items: center;
  }
</style>
