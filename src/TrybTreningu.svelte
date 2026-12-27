<script lang="ts">
  import Ikona from './Ikona.svelte';
  import Ludzik from './Ludzik.svelte';
  import { element } from './lista';
  import {
    minelaPrzerwa,
    pominPrzerwe,
    przelaczPauze,
    zakonczSerie,
    zmienPowtorzenia,
    zostaloPrzerwy,
    type Przebieg,
  } from './przebieg';
  import { czas } from './teksty';

  type Props = { przebieg: Przebieg; onzmiana: (p: Przebieg) => void; onzakoncz: () => void };
  let { przebieg: p, onzmiana, onzakoncz }: Props = $props();

  const OBWOD = 2 * Math.PI * 78;

  let teraz = $state(Date.now());
  $effect(() => {
    const zegar = setInterval(() => {
      teraz = Date.now();
      const nowy = minelaPrzerwa(p, teraz);
      if (nowy !== p) onzmiana(nowy);
    }, 200);
    return () => clearInterval(zegar);
  });

  const cwiczenia = $derived(p.trening.cwiczenia);
  const cwiczenie = $derived(element(cwiczenia, p.cwiczenie));
  const przerwa = $derived(p.faza === 'przerwa');
  const pauza = $derived(p.pauzaPrzerwy !== null);
  const zostalo = $derived(zostaloPrzerwy(p, teraz));
  const napisSerii = $derived(
    `${przerwa ? 'Następna: seria' : 'Seria'} ${p.seria + 1} z ${cwiczenie.serie}`,
  );
  const potem = $derived.by(() => {
    if (p.seria + 1 < cwiczenie.serie) {
      return { ...cwiczenie, opis: `seria ${p.seria + 2} z ${cwiczenie.serie}` };
    }
    const nowe = cwiczenia[p.cwiczenie + 1];
    return nowe ? { ...nowe, opis: `${nowe.serie} × ${nowe.powtorzenia}` } : null;
  });

  function srodkowy() {
    teraz = Date.now();
    onzmiana(przerwa ? przelaczPauze(p, teraz) : zakonczSerie(p, teraz));
  }

  function pomin() {
    teraz = Date.now();
    onzmiana(pominPrzerwe(p, teraz));
  }
</script>

<header>
  <button class="przycisk-kolo" aria-label="Zakończ trening" onclick={onzakoncz}>
    <Ikona nazwa="zamknij" />
  </button>
  <div class="postep-tekst">
    <div class="gdzie przygaszony">
      Ćwiczenie {p.cwiczenie + 1} z {cwiczenia.length}
    </div>
    <div class="nazwa">{p.trening.nazwa}</div>
  </div>
  <div class="minuty przygaszony" title="Czas treningu">
    {Math.max(0, Math.floor((teraz - p.poczatek) / 60_000))}′
  </div>
</header>

<div class="postep" aria-hidden="true">
  {#each cwiczenia as c, i (c.id)}
    <div class={{ zrobione: i < p.cwiczenie, trwa: i === p.cwiczenie }}></div>
  {/each}
</div>

<div class="karta scena">
  <Ludzik id={cwiczenie.id} ruch opis="Animacja: {cwiczenie.nazwa}" />
</div>

<div>
  <h1>{cwiczenie.nazwa}</h1>
  <p class="wskazowka przygaszony">{cwiczenie.wskazowka}</p>
</div>

<p class="tylko-czytnik" role="status">
  {przerwa ? `${pauza ? 'Przerwa zatrzymana' : 'Przerwa'}. ${napisSerii}` : napisSerii}
</p>

<div class="seria" aria-hidden="true">
  <div class="numer">{napisSerii}</div>
  <div class="postep">
    {#each { length: cwiczenie.serie }, i (i)}
      <div
        class={{ zrobione: i < p.seria, trwa: i === p.seria, pulsuje: i === p.seria && przerwa }}
      ></div>
    {/each}
  </div>
</div>

<div class="licznik">
  {#if przerwa}
    <div class="kolo">
      <svg viewBox="0 0 176 176" aria-hidden="true">
        <circle cx="88" cy="88" r="78" stroke="var(--kolor-pasek)" />
        <circle
          cx="88"
          cy="88"
          r="78"
          stroke="var(--kolor-akcent)"
          stroke-linecap="round"
          stroke-dasharray={OBWOD}
          stroke-dashoffset={OBWOD * (1 - zostalo / (p.trening.przerwa * 1000))}
        />
      </svg>
      <div class="liczba" role="timer">{czas(Math.ceil(zostalo / 1000) * 1000)}</div>
      <div class="podpis przygaszony">{pauza ? 'pauza' : 'przerwa'}</div>
    </div>
  {:else}
    <button
      class="przycisk-kolo zmiana"
      aria-label="Odejmij powtórzenie"
      onclick={() => onzmiana(zmienPowtorzenia(p, -1))}
    >
      <Ikona nazwa="minus" rozmiar={24} />
    </button>
    <div class="powtorzenia">
      <div class="liczba" aria-live="polite">{p.powtorzenia}</div>
      <div class="podpis przygaszony">z {cwiczenie.powtorzenia} powtórzeń</div>
    </div>
    <button
      class="przycisk-kolo zmiana"
      aria-label="Dodaj powtórzenie"
      onclick={() => onzmiana(zmienPowtorzenia(p, 1))}
    >
      <Ikona nazwa="plus" rozmiar={24} />
    </button>
  {/if}
</div>

<div class="sterowanie">
  <button
    class="srodkowy"
    aria-label={przerwa ? (pauza ? 'Wznów przerwę' : 'Zatrzymaj przerwę') : undefined}
    onclick={srodkowy}
  >
    <span class="tarcza">
      <Ikona nazwa={przerwa ? (pauza ? 'graj' : 'pauza') : 'zrobione'} rozmiar={32} />
    </span>
    {#if !przerwa}<span class="napis">Zrobione</span>{/if}
  </button>
  {#if przerwa}
    <button class="srodkowy napis" onclick={pomin}>Pomiń przerwę</button>
  {/if}
</div>

<div class="kafelek nastepne">
  {#if potem}
    <div class="miniatura"><Ludzik id={potem.id} /></div>
    <div>
      <div class="podpis przygaszony">
        {przerwa ? 'Po tej serii' : `Następne: przerwa ${czas(p.trening.przerwa * 1000)}, potem`}
      </div>
      <div class="nazwa">{potem.nazwa} · {potem.opis}</div>
    </div>
  {:else}
    <div>
      <div class="podpis przygaszony">Ostatnia seria</div>
      <div class="nazwa">Potem podsumowanie</div>
    </div>
  {/if}
</div>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--odstep-m);
  }

  .postep-tekst {
    text-align: center;
  }

  .gdzie {
    font-size: 12px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .nazwa {
    font-size: 15px;
    font-weight: 600;
  }

  .minuty {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: var(--rog-kolo);
    background: var(--kolor-karta);
    font-size: 13px;
    font-weight: 600;
  }

  .postep {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: var(--odstep-xs);
  }

  .postep div {
    height: 4px;
    border-radius: var(--rog-kolo);
    background: var(--kolor-pusty);
  }

  .postep .zrobione,
  .postep .trwa {
    background: var(--kolor-akcent);
  }

  .postep .trwa {
    opacity: 0.45;
  }

  @media (prefers-reduced-motion: no-preference) {
    .postep .pulsuje {
      animation: puls 0.8s ease-in-out infinite alternate;
    }
  }

  @keyframes puls {
    from {
      opacity: 0.2;
    }

    to {
      opacity: 1;
    }
  }

  .scena {
    height: clamp(91px, 54dvh - 255px, 220px);
    padding: var(--odstep-xs);
  }

  h1 {
    font-size: 28px;
    font-weight: 700;
    line-height: 1.1;
  }

  .wskazowka {
    margin-top: var(--odstep-xs);
    font-size: 14px;
  }

  .seria {
    align-self: center;
    width: 200px;
    text-align: center;
  }

  .numer {
    margin-bottom: var(--odstep-s);
    font-size: 18px;
    font-weight: 600;
    white-space: nowrap;
  }

  .licznik {
    flex: 1;
    min-height: 120px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--odstep-xl);
  }

  .kolo {
    position: relative;
    width: clamp(120px, 30dvh - 72px, 176px);
    aspect-ratio: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .kolo svg {
    position: absolute;
    inset: 0;
    transform: rotate(-90deg);
  }

  circle {
    fill: none;
    stroke-width: 12;
  }

  .kolo .liczba {
    font-size: clamp(36px, 5.8dvh, 48px);
  }

  .powtorzenia {
    min-width: 132px;
    text-align: center;
  }

  .powtorzenia .liczba {
    font-size: 88px;
    color: var(--kolor-akcent);
  }

  .zmiana {
    width: 56px;
    height: 56px;
  }

  .podpis {
    font-size: 13px;
  }

  .licznik .podpis {
    margin-top: var(--odstep-xs);
  }

  .sterowanie {
    display: flex;
    flex-direction: column;
    align-items: center;
    /* Pole dotyku napisu wchodzi w odstęp przed kafelkiem. */
    margin-bottom: calc(-1 * var(--odstep-m));
  }

  .srodkowy {
    min-width: 132px;
    padding: 0;
    background: none;
    border-radius: var(--rog-karta);
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 13px;
    font-weight: 600;
  }

  .napis {
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .srodkowy.napis:active {
    opacity: 0.75;
  }

  .tarcza {
    width: clamp(64px, 16dvh - 38px, 76px);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: var(--rog-kolo);
    background: var(--kolor-akcent);
    color: var(--kolor-tlo);
  }

  .srodkowy:active .tarcza {
    opacity: 0.75;
  }

  .nastepne {
    min-height: 68px;
    display: flex;
    align-items: center;
    gap: var(--odstep-m);
  }

  .miniatura {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    padding: var(--odstep-xs);
    border-radius: var(--rog-pole);
    background: var(--kolor-pole);
  }
</style>
