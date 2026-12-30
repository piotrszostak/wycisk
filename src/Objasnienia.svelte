<script lang="ts" module>
  const naWpisie = () => (history.state as { objasnienia?: true } | null)?.objasnienia === true;

  /** Przy starcie aplikacji: wpis przeżywa odświeżenie strony, a okno nie, więc „wstecz” nic by nie robiło. */
  export function zdejmijStaryWpis() {
    if (naWpisie()) history.back();
  }
</script>

<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import Ikona from './Ikona.svelte';
  import { KOMENTARZE } from './komentarze';
  import ListaStopni from './ListaStopni.svelte';
  import Ludzik from './Ludzik.svelte';
  import { czyZamknac, przejscie, type Zrodla } from './przejscie';
  import type { Ruch } from './rozgrzewka';
  import { SCIEZKI, wyglad } from './sciezki';
  import { pominDrugieStukniecie } from './telefon';
  import type { Cwiczenie } from './treningi';

  type Props = {
    cwiczenie: Cwiczenie | Ruch;
    /** Skąd wyjeżdżają nazwa i ludzik. */
    zrodla: Zrodla;
    /** Start ruchu ludzika pod spodem, żeby ten tutaj był w tej samej chwili. */
    startRuchu?: number;
    /** Gdy objaśnienia już zniknęły z ekranu. */
    onwroc: () => void;
    /** Dodatki pod komentarzem. */
    children?: Snippet;
  };
  let { cwiczenie: c, zrodla, startRuchu, onwroc, children }: Props = $props();

  // Własne ćwiczenie nie ma komentarza: zostaje przy nim wskazówka użytkownika.
  const sciezka = $derived(SCIEZKI[c.id]);
  const komentarz = $derived(KOMENTARZE[wyglad(c)]);

  /** Krok „Jak zrobić” albo błąd: część, która pokazuje swoje miejsca na ludziku. */
  type Czesc = 0 | 1 | 2 | 'blad';
  let wybrana = $state<Czesc | null>(null);
  let najechana = $state<Czesc | null>(null);
  const swieci = $derived(najechana ?? wybrana);
  const miejsca = $derived.by(() => {
    if (swieci === null) return undefined;
    return swieci === 'blad' ? komentarz?.miejsca.blad : komentarz?.miejsca.jak[swieci];
  });

  // Palec też wysyła te zdarzenia, a po stuknięciu zostawiłby część najechaną.
  function najedz(e: PointerEvent, czesc: Czesc | null) {
    if (e.pointerType === 'mouse') najechana = czesc;
  }

  let okno: HTMLDialogElement;
  let tlo: HTMLElement;
  let iks: HTMLElement;
  let nazwa: HTMLElement;
  let kreska: HTMLElement;
  let uchwyt: HTMLElement;
  let ludzik: HTMLElement;
  let pod: HTMLElement;

  let ruch: ReturnType<typeof przejscie>;
  let pokazZrodla: () => void;
  /** Czy w historii przeglądarki jest wpis tego ekranu. */
  let wpis = false;
  let zamykane = false;
  let zniknelo = false;
  /** Palec na nazwie: gdzie zaczął, gdzie był ostatnio i z jaką prędkością. */
  let palec: { odY: number; odMiejsca: number; y: number; kiedy: number; predkosc: number } | null =
    null;

  onMount(() => {
    // „Wstecz” w telefonie zdejmie ten wpis zamiast wyjść z ekranu pod spodem.
    history.pushState({ objasnienia: true }, '');
    wpis = true;
    okno.showModal();
    ruch = przejscie(zrodla, { nazwa, ludzik, tlo, pod, znaki: [iks, kreska] });
    const ukryte = [zrodla.nazwa, zrodla.ludzik];
    for (const el of ukryte) el.style.visibility = 'hidden';
    pokazZrodla = () => {
      for (const el of ukryte) el.style.visibility = '';
    };
    ruch.otworz();
    return () => {
      zniknelo = true;
      ruch.anuluj();
      pokazZrodla();
      zdejmijWpis();
    };
  });

  function zdejmijWpis() {
    if (!wpis) return;
    wpis = false;
    // Po przejściu do innego ekranu bieżący wpis jest już jego i cofnięcie by z niego wyszło.
    if (naWpisie()) history.back();
  }

  function zamknij() {
    if (zamykane) return;
    zamykane = true;
    palec = null;
    ruch.zamknij(zniknij);
  }

  function zniknij() {
    if (zniknelo) return;
    zniknelo = true;
    // Przed close(), bo fokus nie wróci na niewidoczny przycisk.
    pokazZrodla();
    okno.close();
    zdejmijWpis();
    onwroc();
  }

  function stuknietoZamknij() {
    pominDrugieStukniecie();
    zamknij();
  }

  function chwyc(e: PointerEvent) {
    if (zamykane || palec || !e.isPrimary || e.button !== 0) return;
    if (iks.contains(e.target as Node)) return;
    uchwyt.setPointerCapture(e.pointerId);
    const odMiejsca = ruch.postep();
    ruch.ustaw(odMiejsca);
    palec = { odY: e.clientY, odMiejsca, y: e.clientY, kiedy: e.timeStamp, predkosc: 0 };
  }

  function ciagnij(e: PointerEvent) {
    if (!palec || !e.isPrimary) return;
    const minelo = e.timeStamp - palec.kiedy;
    if (minelo > 0) palec.predkosc = (e.clientY - palec.y) / minelo;
    palec.y = e.clientY;
    palec.kiedy = e.timeStamp;
    const miejsce = palec.odMiejsca - (e.clientY - palec.odY) / ruch.dystans;
    ruch.ustaw(Math.min(1, Math.max(0, miejsce)));
  }

  function pusc(e: PointerEvent) {
    if (!palec || !e.isPrimary) return;
    const { odY, y, predkosc, kiedy } = palec;
    palec = null;
    const puszczenie = {
      droga: 1 - ruch.postep(),
      predkosc,
      postoj: e.timeStamp - kiedy,
      przesuniecie: y - odY,
    };
    if (czyZamknac(puszczenie)) zamknij();
    else ruch.otworz();
  }
</script>

<svelte:window
  onpopstate={() => {
    wpis = false;
    zamknij();
  }}
/>

{#snippet przycisk(czesc: Czesc, tekst: string)}
  <button
    type="button"
    class={['czesc', { swieci: swieci === czesc }]}
    aria-pressed={wybrana === czesc}
    onclick={() => (wybrana = wybrana === czesc ? null : czesc)}
    onpointerenter={(e) => najedz(e, czesc)}
    onpointerleave={(e) => najedz(e, null)}
  >
    {#if czesc !== 'blad'}
      <span class="numer przygaszony" aria-hidden="true">{czesc + 1}.</span>
    {/if}{tekst}
  </button>
{/snippet}

<!-- Zdarzenie close bez naszego zamknij(): przeglądarka zamknęła okno sama, np. gestem „wstecz”. -->
<dialog
  bind:this={okno}
  aria-labelledby="objasnienia-tytul"
  oncancel={(e) => {
    e.preventDefault();
    zamknij();
  }}
  onclose={zniknij}
>
  <div class="tlo" bind:this={tlo}></div>
  <div class="ekran uklad">
    <div
      class="uchwyt"
      role="presentation"
      bind:this={uchwyt}
      onpointerdown={chwyc}
      onpointermove={ciagnij}
      onpointerup={pusc}
      onpointercancel={pusc}
    >
      <header>
        <button
          class="przycisk-kolo"
          aria-label="Zamknij objaśnienia"
          bind:this={iks}
          onclick={stuknietoZamknij}
        >
          <Ikona nazwa="zamknij" />
        </button>
        <h2 id="objasnienia-tytul" bind:this={nazwa}>{c.nazwa}</h2>
      </header>
      <div class="kreska" bind:this={kreska}></div>
    </div>

    <div class="karta scena" bind:this={ludzik}>
      <Ludzik
        id={wyglad(c)}
        nazwa={c.nazwa}
        ruch
        {startRuchu}
        opis="Animacja: {c.nazwa}"
        {miejsca}
        blad={swieci === 'blad'}
      />
    </div>

    <div class="pod" bind:this={pod}>
      <div class="tresc">
        {#if c.wskazowka}<p class="przygaszony">{c.wskazowka}</p>{/if}
        {#if komentarz}
          <h3 class="nadtytul">Jak zrobić</h3>
          <ol>
            {#each [0, 1, 2] as const as i (i)}
              <li>{@render przycisk(i, komentarz.jak[i])}</li>
            {/each}
          </ol>
          <h3 class="nadtytul">Najczęstszy błąd</h3>
          {@render przycisk('blad', komentarz.blad)}
          <h3 class="nadtytul">Łatwiej</h3>
          <p>{komentarz.latwiej}</p>
          <h3 class="nadtytul">Trudniej</h3>
          <p>{komentarz.trudniej}</p>
        {/if}
        {#if sciezka && 'stopien' in c && c.stopien}
          <ListaStopni {sciezka} stopien={c.stopien} cwiczenie={c} />
        {/if}
        {@render children?.()}
      </div>
      <button class="przycisk przycisk-glowny" onclick={stuknietoZamknij}>Zamknij</button>
    </div>
  </div>
</dialog>

<style>
  dialog {
    width: 100%;
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    overscroll-behavior: contain;
    background: none;
    color: var(--kolor-tekst);
  }

  dialog::backdrop {
    background: none;
  }

  .tlo {
    position: absolute;
    inset: 0;
    background: var(--kolor-tlo);
  }

  .uklad {
    position: relative;
    height: 100%;
  }

  /* Rząd z X i kreska mają wysokość nagłówka i paska ćwiczeń z treningu, więc ludzik stoi w tym samym
     miejscu. W czasie przejścia nazwa przejeżdża nad ludzikiem. */
  .uchwyt {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: var(--odstep-m);
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  header {
    height: 44px;
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 44px;
    align-items: center;
    gap: var(--odstep-m);
  }

  h2 {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    font-size: 18px;
    font-weight: 700;
    line-height: 1.15;
    overflow-wrap: anywhere;
    text-align: center;
  }

  .kreska {
    width: 44px;
    height: 4px;
    margin-inline: auto;
    border-radius: var(--rog-kolo);
    background: var(--kolor-przygaszony);
  }

  .pod {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: var(--odstep-m);
  }

  .tresc {
    flex: 1;
    min-height: 0;
    margin-inline: calc(-1 * var(--odstep-ekranu));
    padding-inline: var(--odstep-ekranu);
    overflow-y: auto;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }

  .przycisk {
    flex-shrink: 0;
  }

  .nadtytul {
    margin: var(--odstep-s) 0 0;
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: var(--odstep-s);
  }

  li {
    display: flex;
    gap: var(--odstep-s);
  }

  li,
  p,
  .czesc {
    font-size: 15px;
    line-height: 1.4;
  }

  /* Tło wystaje na boki, a tekst zostaje w linii z resztą. Siatka, bo krótki tekst ma być w środku
     wysokości, a numer przy pierwszym wierszu. */
  .czesc {
    flex-shrink: 0;
    width: calc(100% + 2 * var(--odstep-s));
    min-height: 44px;
    margin-inline: calc(-1 * var(--odstep-s));
    padding: var(--odstep-s);
    display: grid;
    grid-auto-flow: column;
    align-content: center;
    justify-content: start;
    gap: var(--odstep-s);
    border-radius: var(--rog-pole);
    background: none;
    text-align: left;
  }

  .czesc.swieci {
    background: var(--kolor-karta);
  }

  .czesc:active {
    opacity: 0.75;
  }

  .numer {
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
</style>
