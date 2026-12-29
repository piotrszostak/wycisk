<script lang="ts">
  import Ikona from './Ikona.svelte';
  import { KOMENTARZE } from './komentarze';
  import Ludzik from './Ludzik.svelte';
  import { element } from './lista';
  import OknoCwiczenia from './OknoCwiczenia.svelte';
  import {
    ostatnioWSerii,
    pomin,
    PRZYGOTOWANIE,
    przelaczPauze,
    trwanie,
    uplynelo,
    zakonczSerie,
    zmienCiezar,
    zmienGume,
    zmienPowtorzenia,
    zostalo,
    type Przebieg,
  } from './przebieg';
  import Pytanie from './Pytanie.svelte';
  import { nieGasEkranu, sygnal } from './telefon';
  import { ciezar, czas, dawka, guma, NAZWY_GUM } from './teksty';
  import { OPORY, type Cwiczenie } from './treningi';
  import type { Sesja } from './zapis';

  type Props = {
    przebieg: Przebieg;
    /** Wcześniejsze sesje od najnowszej. */
    sesje: readonly Sesja[];
    dzwiek: boolean;
    onzmiana: (p: Przebieg) => void;
    ondzwiek: () => void;
    onzakoncz: () => void;
  };
  let { przebieg: p, sesje, dzwiek, onzmiana, ondzwiek, onzakoncz }: Props = $props();

  const OBWOD = 2 * Math.PI * 78;

  let teraz = $state(Date.now());
  $effect(() => {
    const zegar = setInterval(() => {
      teraz = Date.now();
      const nowy = uplynelo(p, teraz);
      if (nowy === p) return;
      if (dzwiek) sygnal();
      onzmiana(nowy);
    }, 200);
    return () => clearInterval(zegar);
  });

  $effect(nieGasEkranu);

  const cwiczenia = $derived(p.trening.cwiczenia);
  const cwiczenie = $derived(element(cwiczenia, p.cwiczenie));
  const przerwa = $derived(p.faza === 'przerwa');
  const pauza = $derived(p.pauza !== null);
  const odliczanie = $derived(pauza || p.doKiedy !== null);
  const reszta = $derived(zostalo(p, teraz));
  const kg = $derived(element(p.ciezary, p.cwiczenie));
  const opor = $derived(element(p.gumy, p.cwiczenie));
  const okno = $derived(
    {
      przerwa: { calosc: p.trening.przerwa, podpis: 'przerwa', nazwa: 'przerwę' },
      przygotowanie: { calosc: PRZYGOTOWANIE / 1000, podpis: 'przygotuj się', nazwa: 'odliczanie' },
      seria: { calosc: p.ile, podpis: `z ${czas(p.ile * 1000)}`, nazwa: 'serię' },
      koniec: { calosc: 1, podpis: '', nazwa: '' },
    }[p.faza],
  );
  let zmianaCiezaru = $state(false);
  let zmianaGumy = $state(false);
  // Zapamiętane przy otwarciu: seria na czas może się pod oknem skończyć i przejść do następnego.
  let otwarte = $state.raw<Cwiczenie | null>(null);
  const napisSerii = $derived(
    `${przerwa ? 'Następna: seria' : 'Seria'} ${p.seria + 1} z ${cwiczenie.serie}`,
  );
  const ostatnio = $derived.by(() => {
    const ile = ostatnioWSerii(sesje, cwiczenie, p.seria);
    return ile === null ? null : `ostatnio ${dawka({ ...cwiczenie, ile })}`;
  });
  const potem = $derived.by(() => {
    if (p.seria + 1 < cwiczenie.serie) {
      return { ...cwiczenie, opis: `seria ${p.seria + 2} z ${cwiczenie.serie}` };
    }
    const nowe = cwiczenia[p.cwiczenie + 1];
    return nowe ? { ...nowe, opis: `${nowe.serie} × ${dawka(nowe)}` } : null;
  });

  function srodkowy() {
    teraz = Date.now();
    onzmiana(odliczanie ? przelaczPauze(p, teraz) : zakonczSerie(p, teraz));
  }

  function dalej() {
    teraz = Date.now();
    onzmiana(p.faza === 'seria' ? zakonczSerie(p, teraz) : pomin(p, teraz));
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
  <button
    class="przycisk-kolo"
    aria-label="Dźwięk i wibracja"
    aria-pressed={dzwiek}
    onclick={ondzwiek}
  >
    <Ikona nazwa={dzwiek ? 'dzwiek' : 'cisza'} />
  </button>
  <div class="minuty przygaszony" title="Czas treningu">
    {Math.floor(trwanie(p, teraz) / 60_000)}′
  </div>
</header>

<div class="postep" aria-hidden="true">
  {#each cwiczenia as c, i (c.id)}
    <div class={{ zrobione: i < p.cwiczenie, trwa: i === p.cwiczenie }}></div>
  {/each}
</div>

<div class="karta scena">
  <Ludzik id={cwiczenie.id} nazwa={cwiczenie.nazwa} ruch opis="Animacja: {cwiczenie.nazwa}" />
</div>

<div>
  <h1>{cwiczenie.nazwa}</h1>
  <div class="pod-nazwa">
    {#if kg !== null}
      <button
        class="ciezar"
        aria-label="Ciężar: {ciezar(cwiczenie.hantle, [kg])}, zmień"
        onclick={() => (zmianaCiezaru = true)}
      >
        <span>{ciezar(cwiczenie.hantle, [kg])}</span>
      </button>
    {/if}
    {#if opor !== null}
      <button class="ciezar" aria-label="{guma([opor])}, zmień" onclick={() => (zmianaGumy = true)}>
        <span>{guma([opor])}</span>
      </button>
    {/if}
    {#if KOMENTARZE[cwiczenie.id]}
      <button
        class="wskazowka przygaszony"
        aria-label="Jak zrobić: {cwiczenie.nazwa}"
        aria-haspopup="dialog"
        aria-describedby="wskazowka"
        onclick={() => (otwarte = cwiczenie)}
      >
        <span id="wskazowka">{cwiczenie.wskazowka}</span>
        <Ikona nazwa="dalej" rozmiar={16} />
      </button>
    {:else}
      <p class="wskazowka przygaszony">{cwiczenie.wskazowka}</p>
    {/if}
  </div>
</div>

<p class="tylko-czytnik" role="status">
  {pauza ? 'Zatrzymane. ' : ''}{przerwa
    ? 'Przerwa. '
    : p.faza === 'przygotowanie'
      ? 'Przygotuj się. '
      : ''}{napisSerii}{ostatnio === null ? '' : `, ${ostatnio}`}
</p>

<div class="seria" aria-hidden="true">
  <div class="numer">
    {napisSerii}
    {#if ostatnio !== null}<span class="ostatnio przygaszony">· {ostatnio}</span>{/if}
  </div>
  <div class="postep">
    {#each { length: cwiczenie.serie }, i (i)}
      <div
        class={{
          zrobione: i < p.seria,
          trwa: i === p.seria,
          pulsuje: i === p.seria && p.faza !== 'seria',
        }}
      ></div>
    {/each}
  </div>
</div>

<div class="licznik">
  {#if odliczanie}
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
          stroke-dashoffset={OBWOD * (1 - reszta / (okno.calosc * 1000))}
        />
      </svg>
      <div class="liczba" role="timer">{czas(Math.ceil(reszta / 1000) * 1000)}</div>
      <div class="podpis przygaszony">{pauza ? 'pauza' : okno.podpis}</div>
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
      <div class="liczba" aria-live="polite">{p.ile}</div>
      <div class="podpis przygaszony">z {cwiczenie.ile} powtórzeń</div>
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
    aria-label={odliczanie ? `${pauza ? 'Wznów' : 'Zatrzymaj'} ${okno.nazwa}` : undefined}
    onclick={srodkowy}
  >
    <span class="tarcza">
      <Ikona nazwa={odliczanie ? (pauza ? 'graj' : 'pauza') : 'zrobione'} rozmiar={32} />
    </span>
    {#if !odliczanie}<span class="napis">Zrobione</span>{/if}
  </button>
  {#if odliczanie}
    <button class="srodkowy napis" onclick={dalej}>
      {p.faza === 'seria' ? 'Zakończ' : 'Pomiń'}
      {okno.nazwa}
    </button>
  {/if}
</div>

<div class="kafelek nastepne">
  {#if potem}
    <div class="miniatura"><Ludzik id={potem.id} nazwa={potem.nazwa} /></div>
    <div class="opis-nastepnego">
      <div class="podpis przygaszony">
        {przerwa
          ? 'Po tej serii'
          : p.trening.przerwa === 0
            ? 'Następne, bez przerwy'
            : `Następne: przerwa ${czas(p.trening.przerwa * 1000)}, potem`}
      </div>
      <div class="nazwa potem"><span>{potem.nazwa}</span> · {potem.opis}</div>
    </div>
  {:else}
    <div>
      <div class="podpis przygaszony">Ostatnia seria</div>
      <div class="nazwa">Potem podsumowanie</div>
    </div>
  {/if}
</div>

{#if otwarte}
  <OknoCwiczenia cwiczenie={otwarte} onwroc={() => (otwarte = null)} />
{/if}

{#if zmianaCiezaru && kg !== null}
  <Pytanie
    tytul={cwiczenie.hantle === 2 ? 'Ciężar jednego hantla' : 'Ciężar hantla'}
    opis={cwiczenie.nazwa}
    onwroc={() => (zmianaCiezaru = false)}
  >
    <div class="kilogramy">
      <button
        class="przycisk-kolo zmiana"
        aria-label="Odejmij kilogram"
        onclick={() => onzmiana(zmienCiezar(p, -1))}
      >
        <Ikona nazwa="minus" rozmiar={24} />
      </button>
      <div class="liczba" aria-live="polite">{kg} <span class="przygaszony">kg</span></div>
      <button
        class="przycisk-kolo zmiana"
        aria-label="Dodaj kilogram"
        onclick={() => onzmiana(zmienCiezar(p, 1))}
      >
        <Ikona nazwa="plus" rozmiar={24} />
      </button>
    </div>
    <button class="przycisk przycisk-glowny" onclick={() => (zmianaCiezaru = false)}>Gotowe</button>
  </Pytanie>
{/if}

{#if zmianaGumy && opor !== null}
  <Pytanie tytul="Opór gumy" opis={cwiczenie.nazwa} onwroc={() => (zmianaGumy = false)}>
    {#each OPORY as o (o)}
      <button
        class={['przycisk', { 'przycisk-glowny': o === opor }]}
        aria-pressed={o === opor}
        onclick={() => {
          onzmiana(zmienGume(p, o));
          zmianaGumy = false;
        }}
      >
        {NAZWY_GUM[o]}
      </button>
    {/each}
  </Pytanie>
{/if}

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--odstep-m);
  }

  .postep-tekst {
    flex: 1;
    min-width: 0;
    text-align: center;
  }

  /* Długa nazwa własnego treningu w dwóch wierszach przewijałaby ekran 360 × 640. */
  .postep-tekst .nazwa {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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

  /* Najdłuższe nazwy mieszczą się w jednym wierszu także na ekranie 360 px. */
  h1 {
    font-size: clamp(22px, 7vw, 28px);
    font-weight: 700;
    line-height: 1.1;
  }

  .pod-nazwa {
    margin-top: var(--odstep-s);
    display: flex;
    align-items: center;
    gap: var(--odstep-s);
  }

  .wskazowka {
    font-size: 14px;
  }

  button.wskazowka {
    min-height: 44px;
    margin-block: calc(-1 * var(--odstep-m));
    padding: 0;
    display: flex;
    align-items: center;
    gap: var(--odstep-xs);
    background: none;
    text-align: left;
  }

  button.wskazowka:active {
    opacity: 0.75;
  }

  /* Pole dotyku ma 44 px, ale nie rozpycha ekranu: wystaje poza widoczny znaczek. */
  .ciezar {
    min-height: 44px;
    margin-block: calc(-1 * var(--odstep-m));
    padding: 0;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    background: none;
    font-size: 14px;
    font-weight: 600;
  }

  .ciezar span {
    padding: var(--odstep-xs) var(--odstep-m);
    border-radius: var(--rog-kolo);
    background: var(--kolor-pole);
  }

  .ciezar:active {
    opacity: 0.75;
  }

  .kilogramy {
    margin-bottom: var(--odstep-m);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .kilogramy .zmiana {
    background: var(--kolor-pole);
  }

  .kilogramy .liczba {
    font-size: 48px;
  }

  .kilogramy .liczba span {
    font-size: 18px;
  }

  .seria {
    text-align: center;
  }

  .seria .postep {
    width: 200px;
    margin-inline: auto;
  }

  .numer {
    margin-bottom: var(--odstep-s);
    font-size: 18px;
    font-weight: 600;
    white-space: nowrap;
  }

  .ostatnio {
    font-size: 14px;
    font-weight: 400;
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

  .opis-nastepnego {
    min-width: 0;
  }

  .potem {
    display: flex;
    gap: var(--odstep-xs);
    white-space: nowrap;
  }

  .potem span {
    overflow: hidden;
    text-overflow: ellipsis;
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
