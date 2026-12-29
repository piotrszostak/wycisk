<script lang="ts">
  import { proponowany } from './biblioteka';
  import { pokazWszystkieTreningi } from './Biblioteka.svelte';
  import Ikona from './Ikona.svelte';
  import { element } from './lista';
  import ListaSesji from './ListaSesji.svelte';
  import Ludzik from './Ludzik.svelte';
  import { przypomniecOKopii } from './kopia';
  import { seriaTygodni, zPlanu } from './plan';
  import { tenTydzien } from './postepy';
  import { czekaNaZapis } from './przebieg';
  import { wyglad } from './sciezki';
  import {
    CWICZENIA,
    dzien,
    dzienTygodnia,
    liczbaSlowo,
    odmien,
    opisZPlanu,
    postep,
    TRENINGI_ODMIANA,
    TYGODNIE,
  } from './teksty';
  import { szacowaneMinuty, type Trening } from './treningi';
  import type { Zapis } from './zapis';

  type Props = {
    treningi: readonly Trening[];
    zapis: Zapis;
    onwroc: () => void;
    bladKopii: string | null;
    onzapisz: () => void;
    /** Brak, gdy przeglądarka nie umie wysyłać plików. */
    onwyslij: (() => void) | undefined;
    onpozniej: () => void;
  };
  let { treningi, zapis, bladKopii, onwroc, onzapisz, onwyslij, onpozniej }: Props = $props();
  const { sesje, wToku } = $derived(zapis);
  const pierwsze = $derived.by(() => {
    const pierwsze = element(trening.cwiczenia, 0);
    return { id: wyglad(pierwsze), nazwa: pierwsze.nazwa };
  });

  // Po nieudanym wysłaniu zostaje zapis do pliku.
  const wyslij = $derived(bladKopii ? undefined : onwyslij);

  let dzis = $state(new Date());
  const plan = $derived(zapis.plan ?? []);
  const planowany = $derived(zPlanu(plan, treningi, sesje, dzis));
  const seria = $derived(seriaTygodni(plan, sesje, dzis));
  const tydzien = $derived(tenTydzien(plan, sesje, dzis));
  const trening = $derived(planowany?.trening ?? proponowany(treningi, sesje));
</script>

<!-- Strona potrafi leżeć w tle do następnego dnia. -->
<svelte:document onvisibilitychange={() => (dzis = new Date())} />

<header>
  <div class="dzien przygaszony">{dzienTygodnia(dzis)}</div>
  <h1 class="naglowek">Cześć, ćwiczymy?</h1>
</header>

<div class="para-kafelkow">
  <div class="kafelek">
    <div class="podpis przygaszony">Seria</div>
    <div class="liczba">
      {seria}<span class="slowo przygaszony">
        &nbsp;{plan.length > 0 ? odmien(seria, TYGODNIE) : 'bez planu'}
      </span>
    </div>
  </div>
  <div class="kafelek">
    <div class="podpis przygaszony">Ten tydzień</div>
    <div class="liczba">
      {#if tydzien.zaplanowane > 0}
        {tydzien.zrobione}<span class="przygaszony">/{tydzien.zaplanowane}</span>
      {:else}
        {tydzien.zrobione}<span class="slowo przygaszony">
          &nbsp;{odmien(tydzien.zrobione, TRENINGI_ODMIANA)}
        </span>
      {/if}
    </div>
  </div>
</div>

{#if wToku}
  {const skonczony = $derived(wToku !== null && czekaNaZapis(wToku))}
  <section class="karta trening">
    <div>
      <div class="nadtytul">{skonczony ? 'Niezapisany trening' : 'Przerwany trening'}</div>
      <h2>{wToku.trening.nazwa}</h2>
      <div class="opis przygaszony">
        {postep(wToku)}
      </div>
    </div>
    <button class="przycisk przycisk-glowny" onclick={onwroc}>
      {#if skonczony}
        Wróć do podsumowania
      {:else}
        <Ikona nazwa="graj" rozmiar={16} />Wróć do treningu
      {/if}
    </button>
  </section>
{/if}

{#if przypomniecOKopii(zapis, dzis)}
  <section class="karta trening">
    <div>
      <div class="nadtytul">Kopia danych</div>
      <h2>{wyslij ? 'Wyślij kopię treningów' : 'Zapisz treningi w pliku'}</h2>
      <div class="opis przygaszony">
        {#if zapis.kopia}Ostatnia kopia: {dzien(new Date(zapis.kopia))}.{/if}
        {wyslij ? 'Wyślij ją' : 'Zapisany plik prześlij'} poza telefon, np. na komputer. Inaczej zginie
        razem z nim.
      </div>
    </div>
    {#if bladKopii}<p role="alert">{bladKopii}</p>{/if}
    <div class="przyciski">
      {#if wyslij}
        <button class="przycisk" onclick={wyslij}>Wyślij kopię</button>
      {:else}
        <button class="przycisk" onclick={onzapisz}>Zapisz kopię</button>
      {/if}
      <button class="przycisk" onclick={onpozniej}>Później</button>
    </div>
  </section>
{/if}

{#if !wToku}
  <section class="karta trening">
    <div class="gora">
      <div>
        {#if planowany}<div class="nadtytul">{opisZPlanu(planowany, dzis)}</div>{/if}
        <h2>{trening.nazwa}</h2>
        <div class="opis przygaszony">
          {liczbaSlowo(trening.cwiczenia.length, CWICZENIA)} · {trening.sprzet} · {trening.poziom}
        </div>
      </div>
      <div class="ludzik"><Ludzik {...pierwsze} /></div>
    </div>
    <div class="dol">
      <div>
        <span class="liczba">{szacowaneMinuty(trening)}</span> <span class="przygaszony">min</span>
      </div>
      <a class="przycisk przycisk-glowny" href="#szczegoly/{trening.id}">
        <Ikona nazwa="graj" rozmiar={16} />Start
      </a>
    </div>
  </section>
{/if}
<div class="linki">
  {#if tydzien.zaplanowane === 0}
    <a class="przygaszony" href="#plan">Zaplanuj tydzień</a>
  {/if}
  <a class="przygaszony" href="#biblioteka" onclick={pokazWszystkieTreningi}>Wszystkie treningi</a>
</div>

{#if sesje.length > 0}
  <div class="tytul-listy">
    <h2>Ostatnie sesje</h2>
    <a class="przygaszony" href="#historia">Historia</a>
  </div>
  <ListaSesji sesje={sesje.slice(0, 3)} />
{/if}

<style>
  header {
    padding: var(--odstep-xs);
  }

  .dzien {
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .naglowek {
    margin-top: var(--odstep-xs);
  }

  /* Mniejsze niż „/3”, żeby „10 tygodni” zmieściło się w jednej linii na wąskim telefonie. */
  .para-kafelkow .slowo {
    font-size: 14px;
  }

  .trening {
    padding: var(--odstep-xl);
    display: flex;
    flex-direction: column;
    gap: var(--odstep-m);
  }

  .gora,
  .dol,
  .tytul-listy {
    display: flex;
    justify-content: space-between;
    gap: var(--odstep-m);
  }

  .dol {
    align-items: flex-end;
  }

  .trening h2 {
    font-size: 22px;
    font-weight: 700;
  }

  .opis {
    margin-top: var(--odstep-xs);
    font-size: 14px;
  }

  .przyciski {
    display: flex;
    gap: var(--odstep-s);
  }

  .przyciski .przycisk {
    flex: 1;
  }

  .ludzik {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
  }

  .dol .liczba {
    font-size: 64px;
  }

  .tytul-listy {
    align-items: center;
    padding: 0 var(--odstep-xs);
  }

  .tytul-listy h2 {
    font-size: 18px;
    font-weight: 600;
  }

  .linki {
    display: flex;
    justify-content: center;
    gap: var(--odstep-s);
  }

  .linki a {
    padding: 0 var(--odstep-l);
  }

  .linki a,
  .tytul-listy a {
    min-height: 44px;
    display: flex;
    align-items: center;
    font-size: 14px;
  }
</style>
