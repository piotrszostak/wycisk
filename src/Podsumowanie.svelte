<script lang="ts">
  import { objetosc } from './postepy';
  import { sesjaZPrzebiegu, type Przebieg } from './przebieg';
  import { ciezar, czas, godzina, serieSesji, wynikSerii, guma } from './teksty';
  import { liczbaSerii } from './treningi';
  import type { Sesja } from './zapis';

  type Props = {
    przebieg: Przebieg;
    blad: string | null;
    onzapisz: (sesja: Sesja) => void;
    onodrzuc: () => void;
  };
  let { przebieg, blad, onzapisz, onodrzuc }: Props = $props();

  const SKALA = [
    'bardzo lekko',
    'lekko',
    'lekko',
    'umiarkowanie',
    'umiarkowanie',
    'wymagająco',
    'ciężko',
    'bardzo ciężko',
    'prawie maksimum',
    'maksimum',
  ];

  let trudnosc = $state<number | null>(null);
  let notatka = $state('');
  const sesja = $derived(sesjaZPrzebiegu(przebieg, trudnosc, notatka));
  const kilogramyRazem = $derived(objetosc(sesja));
</script>

<header>
  <div class="nadtytul">Trening zakończony · {godzina(new Date(sesja.koniec))}</div>
  <h1 class="naglowek">{sesja.nazwa}</h1>
</header>

<div class="para-kafelkow">
  <div class="kafelek">
    <div class="podpis przygaszony">Czas</div>
    <div class="liczba">{czas(sesja.sekundy * 1000)}</div>
  </div>
  <div class="kafelek">
    <div class="podpis przygaszony">Serie</div>
    <div class="liczba">
      {serieSesji(sesja)}<span class="przygaszony">/{liczbaSerii(przebieg.trening)}</span>
    </div>
  </div>
  {#if kilogramyRazem > 0}
    <div class="kafelek objetosc">
      <div>
        <div>Objętość</div>
        <div class="podpis przygaszony">ciężar × powtórzenia</div>
      </div>
      <div class="liczba">{kilogramyRazem}<span class="przygaszony">&nbsp;kg</span></div>
    </div>
  {/if}
</div>

<ul class="kafelek lista">
  {#each sesja.cwiczenia as c (c.cwiczenieId)}
    <li>
      {const kilogramy = $derived(c.serie.flatMap((s) => s.kg ?? []))}
      {const opory = $derived(c.serie.flatMap((s) => s.opor ?? []))}
      <div>
        {c.nazwa}
        {#if kilogramy.length > 0}
          <div class="podpis przygaszony">{ciezar(c.hantle, kilogramy)}</div>
        {/if}
        {#if opory.length > 0}
          <div class="podpis przygaszony">{guma(opory)}</div>
        {/if}
      </div>
      {#if c.serie.length > 0}
        <span class="wynik">{wynikSerii(c)}</span>
      {:else}
        <span class="przygaszony">pominięte</span>
      {/if}
    </li>
  {/each}
</ul>

<fieldset class="kafelek">
  <legend class="tylko-czytnik">Odczucie trudności od 1 do 10 (opcjonalnie)</legend>
  <div class="tytul-skali">
    <span aria-hidden="true">Odczucie trudności</span>
    <span class="podpis przygaszony" aria-live="polite">
      {trudnosc === null ? 'opcjonalnie' : `${trudnosc}/10 · ${SKALA[trudnosc - 1]}`}
    </span>
  </div>
  <div class="skala">
    {#each SKALA as opis, i (i)}
      {const n = $derived(i + 1)}
      <label class={{ nizsza: trudnosc !== null && n < trudnosc, wybrana: n === trudnosc }}>
        <input
          class="tylko-czytnik"
          type="radio"
          name="trudnosc"
          value={n}
          aria-label="{n}, {opis}"
          checked={n === trudnosc}
          onclick={() => (trudnosc = trudnosc === n ? null : n)}
        />{n}
      </label>
    {/each}
  </div>
  <div class="konce przygaszony" aria-hidden="true"><span>lekko</span><span>na maksa</span></div>
</fieldset>

<label class="kafelek notatka">
  <span class="tylko-czytnik">Notatka</span>
  <input placeholder="Notatka (opcjonalnie)" autocomplete="off" bind:value={notatka} />
</label>

{#if blad}<p class="kafelek blad" role="alert">{blad}</p>{/if}

<div class="przyciski">
  <button class="przycisk przycisk-duzy odrzuc" onclick={onodrzuc}>Odrzuć</button>
  <button class="przycisk przycisk-glowny przycisk-duzy zapisz" onclick={() => onzapisz(sesja)}>
    Zapisz sesję
  </button>
</div>

<style>
  header {
    padding: 0 var(--odstep-xs);
  }

  .naglowek {
    margin-top: var(--odstep-xs);
  }

  .objetosc {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--odstep-m);
    font-size: 15px;
    font-weight: 600;
  }

  .objetosc .podpis {
    font-weight: 400;
  }

  .objetosc .liczba {
    margin-top: 0;
    font-size: 30px;
  }

  .podpis {
    font-size: 13px;
  }

  .lista {
    padding-block: var(--odstep-xs);
  }

  li {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-m);
    font-size: 14px;
  }

  .wynik {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  fieldset {
    min-width: 0;
    margin: 0;
    border: 0;
  }

  .tytul-skali,
  .konce {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--odstep-s);
  }

  .tytul-skali {
    font-size: 15px;
    font-weight: 600;
  }

  .tytul-skali .podpis {
    font-weight: 400;
  }

  .skala {
    margin: var(--odstep-s) 0;
    display: grid;
    grid-template-columns: repeat(10, minmax(0, 1fr));
    gap: var(--odstep-xs);
  }

  .skala label {
    position: relative;
    height: 44px;
    display: grid;
    place-items: center;
    border-radius: var(--rog-pole);
    background: var(--kolor-pole);
    color: var(--kolor-przygaszony);
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
  }

  .skala .nizsza {
    background: var(--kolor-akcent-tlo);
    color: var(--kolor-tekst);
  }

  .skala .wybrana {
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }

  .skala label:has(:focus-visible),
  .notatka:has(:focus-visible) {
    outline: 2px solid var(--kolor-tekst);
    outline-offset: 2px;
  }

  .konce {
    font-size: 11px;
  }

  .notatka {
    position: relative;
    padding-block: 0;
  }

  .notatka input {
    width: 100%;
    height: 48px;
    padding: 0;
    border: 0;
    background: none;
    outline: none;
    font-size: 16px;
  }

  .notatka input::placeholder {
    color: var(--kolor-przygaszony);
  }

  .blad {
    color: var(--kolor-akcent);
    font-size: 14px;
  }

  .przyciski {
    margin-top: auto;
    display: flex;
    gap: var(--odstep-s);
  }

  .odrzuc {
    border: 1px solid var(--kolor-ramka);
    background: none;
    color: var(--kolor-przygaszony);
  }

  .zapisz {
    flex: 1;
  }
</style>
