<script lang="ts">
  import { element } from './lista';
  import NaglowekTreningu from './NaglowekTreningu.svelte';
  import Nastepne from './Nastepne.svelte';
  import Odliczanie from './Odliczanie.svelte';
  import { rusz, zatrzymaj, zostalo } from './przebieg';
  import {
    nastepnyRuch,
    poCzasie,
    pominRozgrzewke,
    przejdzDoRuchu,
    przelaczPauzeRuchu,
    RUCHY,
    type Rozgrzewka,
  } from './rozgrzewka';
  import Scena from './Scena.svelte';
  import { wyglad } from './sciezki';
  import Sterowanie from './Sterowanie.svelte';
  import { nieGasEkranu, powiedz, sygnal, ucisz } from './telefon';
  import { czas, dawka } from './teksty';

  type Props = {
    rozgrzewka: Rozgrzewka;
    dzwiek: boolean;
    /** Null po ostatnim ruchu: czas na trening. */
    onzmiana: (r: Rozgrzewka | null) => void;
    ondzwiek: () => void;
    onwyjdz: () => void;
  };
  let { rozgrzewka: r, dzwiek, onzmiana, ondzwiek, onwyjdz }: Props = $props();

  let teraz = $state(Date.now());
  $effect(() => {
    const zegar = setInterval(() => {
      teraz = Date.now();
      const nowa = poCzasie(r, teraz);
      if (nowa === r) return;
      if (dzwiek) {
        sygnal();
        if (nowa) zapowiedz(nowa);
      }
      onzmiana(nowa);
    }, 200);
    return () => clearInterval(zegar);
  });

  $effect(nieGasEkranu);

  const numer = $derived(r.ruch);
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

  function zapowiedz(nowa: Rozgrzewka) {
    void powiedz([element(RUCHY, nowa.ruch).nazwa]);
  }

  function stuknieto(zmiana: typeof nastepnyRuch) {
    teraz = Date.now();
    const nowa = zmiana(r, teraz);
    if (nowa?.fazaOd !== r.fazaOd) ucisz();
    onzmiana(nowa);
  }

  /** Czy zegar stoi przez objaśnienia; zatrzymany ręcznie nie rusza po ich zamknięciu. */
  let stoiPrzezObjasnienia = false;

  function otwartoObjasnienia() {
    teraz = Date.now();
    const nowa = zatrzymaj(r, teraz);
    stoiPrzezObjasnienia = nowa !== r;
    onzmiana(nowa);
  }

  function zamknietoObjasnienia() {
    if (!stoiPrzezObjasnienia) return;
    teraz = Date.now();
    onzmiana(rusz(r, teraz));
  }
</script>

<NaglowekTreningu
  gdzie="Ruch {numer + 1} z {RUCHY.length}"
  nazwa="Rozgrzewka"
  czesci={RUCHY.map(({ nazwa }, i) => ({ nazwa, wypelnienie: i < numer ? 1 : 0 }))}
  {numer}
  onprzejdz={(i) => stuknieto((r, teraz) => przejdzDoRuchu(r, i, teraz))}
  wyjscie="Przerwij rozgrzewkę"
  {dzwiek}
  {ondzwiek}
  {onwyjdz}
/>

<Scena cwiczenie={ruch} onotworz={otwartoObjasnienia} onzamknij={zamknietoObjasnienia} />

<p class="tylko-czytnik" role="status">{pauza ? 'Zatrzymane. ' : ''}{ruch.nazwa}</p>

<div class="licznik">
  <Odliczanie
    reszta={zostalo(r, teraz)}
    {calosc}
    podpis="z {czas(calosc)}"
    {pauza}
    nazwa="ruch"
    onclick={() => stuknieto(przelaczPauzeRuchu)}
  />
</div>

<Sterowanie
  ikona="nastepny"
  napis="Pomiń ruch"
  onclick={() => stuknieto(nastepnyRuch)}
  lewy={{
    ikona: 'stop',
    napis: 'Pomiń rozgrzewkę',
    onclick: () => stuknieto(pominRozgrzewke),
  }}
/>

<p class="ostrzezenie przygaszony">Przerwij przy bólu w klatce, zawrotach albo duszności.</p>

<Nastepne id={potem.id} podpis={potem.podpis} nazwa={potem.nazwa} opis={potem.opis} />

<style>
  .licznik {
    flex: 1;
    display: grid;
    place-items: center;
  }

  .ostrzezenie {
    font-size: 13px;
    text-align: center;
    text-wrap: balance;
  }
</style>
